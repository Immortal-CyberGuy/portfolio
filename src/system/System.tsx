import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Layers,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Pause,
  Play,
  RotateCcw,
  Move3d,
  Activity,
} from "lucide-react";
import {
  mailTrace,
  samples,
  advance,
  mailNodes,
  propertyTrace,
  portals,
  properties,
} from "./trace";
import { neighborhood, terms, projectNames } from "./data";
import {
  Tabs,
  KnowledgePanel,
  ProjectPanel,
  VaultPanel,
  EndPanel,
} from "./Panels";
import type { Mode, View, install } from "./engine";
const modes: Mode[] = [
  "core",
  "mail",
  "projects",
  "graph",
  "vault",
  "query",
  "end",
];
const titles = [
  "Intelligence Core",
  "System Architect",
  "Project Engine",
  "Knowledge Graph",
  "Achievement Vault",
  "Intelligence Interface",
  "Final Transmission",
];
const parts = [
  "Knowledge",
  "Experience",
  "Backend",
  "AI email agent",
  "Achievements",
  "Projects",
];
const destinations: Mode[] = [
  "graph",
  "query",
  "property",
  "mail",
  "vault",
  "projects",
];
export function System() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof install> | null>(null);
  const [mode, setMode] = useState<Mode>("core"),
    [split, setSplit] = useState(false),
    [menu, setMenu] = useState(false);
  const [failed, fail] = useState(false),
    [loaded, load] = useState(false),
    [reduce, setReduce] = useState(false);
  const [text, setText] = useState(samples[0]),
    [memory, remember] = useState(false);
  const [clock, setClock] = useState({ i: 0, running: false }),
    [focus, inspect] = useState(-1);
  const [stamp, start] = useState(0);
  const [session, setSession] = useState(0),
    [request, setRequest] = useState(0),
    [staff, role] = useState(false),
    [remind, operation] = useState(false);
  const [choice, select] = useState(0),
    [phase, setPhase] = useState(0),
    [variant, setVariant] = useState(0),
    [size, setSize] = useState(72);
  const [filter, setFilter] = useState("Redis"),
    [orbit, setOrbit] = useState({ zoom: 1, turn: 0, tilt: 0 });
  const property = mode === "property",
    lab = mode === "mail" || property,
    graph = mode === "graph" || mode === "query";
  const trace = property
      ? propertyTrace(session, request, staff, remind)
      : mailTrace(text, memory),
    names = graph ? neighborhood(filter) : property ? portals : mailNodes;
  const n = trace.path.length,
    idx = property ? 1 : modes.indexOf(mode),
    home = mode === "core";
  const current = trace.stages[clock.i] || trace.stages[0];
  const view: View = {
    mode,
    split,
    reduce,
    path: trace.path,
    i: clock.i,
    running: clock.running,
    blocked: trace.blocked,
    focus,
    stamp,
    ...orbit,
    choice,
    phase,
    filter,
    variant,
    size,
  };
  const callbacks = useRef({ view, pick });
  function act(event: Parameters<typeof advance>[1]) {
    start(performance.now());
    inspect(-1);
    setClock((c) => advance(c, event, n));
  }
  function choose(id: number) {
    select(id);
    setPhase(0);
    setVariant(0);
  }
  function center(term: string) {
    setFilter(term);
    setOrbit({ zoom: 1, turn: 0, tilt: 0 });
  }
  function go(dest: Mode) {
    setMenu(false);
    setMode(dest);
    setSplit(false);
    act("reset");
    choose(0);
    if (dest === "query") center("Redis");
    if (dest === "graph") center("Redis");
  }
  function jump(s: string) {
    if (s === "Redis" || /email|agent/i.test(s)) {
      go("mail");
      setClock({ i: 2, running: false });
      return;
    }
    if (/property|postgres|jwt/i.test(s)) {
      go("property");
      return;
    }
    if (projectNames.includes(s)) {
      go("projects");
      choose(projectNames.indexOf(s));
      return;
    }
    if (/award|hack|ideathon|dsa|codeclash|algo/i.test(s)) {
      go("vault");
      choose(
        /dsa/i.test(s)
          ? 5
          : /ideathon/i.test(s)
            ? 2
            : /codeclash/i.test(s)
              ? 3
              : /algo/i.test(s)
                ? 4
                : /hack/i.test(s)
                  ? 1
                  : 0,
      );
      setPhase(1);
      return;
    }
    if (/contact|shubham/i.test(s)) {
      go("end");
      return;
    }
    go("graph");
    center(terms.includes(s) ? s : "GydeXP");
  }
  function pick(i: number) {
    if (home) {
      if (!split) setSplit(true);
      else go(destinations[i]);
      return;
    }
    if (graph) {
      if (mode === "query") go("graph");
      center(names[i]);
      return;
    }
    if (mode === "projects") {
      setPhase(choice === 1 ? [0, 1, 3][i] : i);
      return;
    }
    if (mode === "vault") {
      setPhase(phase ? 0 : 1);
      return;
    }
    if (mode === "end") {
      go("core");
      return;
    }
    const j = trace.path.indexOf(i);
    if (j >= 0) act(j);
    else {
      act("pause");
      inspect(i);
    }
  }
  useEffect(() => {
    callbacks.current = { view, pick };
    engine.current?.refresh(view);
  });
  useEffect(() => {
    let live = true;
    setReduce(matchMedia("(prefers-reduced-motion:reduce)").matches);
    import("./engine")
      .then(({ install }) => {
        if (!live || !canvas.current) return;
        engine.current = install(
          canvas.current,
          callbacks.current.view,
          (i) => callbacks.current.pick(i),
          () => fail(true),
        );
        load(true);
      })
      .catch(() => {
        if (live) fail(true);
      });
    return () => {
      live = false;
      engine.current?.dispose();
    };
  }, []);
  useEffect(() => {
    if (!clock.running) return;
    const timer = setTimeout(() => {
      start(performance.now());
      setClock((c) => advance(c, "tick", n));
    }, 1850);
    return () => clearTimeout(timer);
  }, [clock, n]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (menu) setMenu(false);
        else go("core");
        return;
      }
      if (
        (e.target as HTMLElement)?.matches("input,textarea,button,select,a") ||
        menu
      )
        return;
      if (e.key === "Enter" && home) setSplit((v) => !v);
      if (e.key === "ArrowRight") go(modes[(idx + 1) % modes.length]);
      if (e.key === "ArrowLeft")
        go(modes[(idx + modes.length - 1) % modes.length]);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const label = split ? "Reassemble" : "Explode core";
  return (
    <main
      className="system"
      data-view={mode}
      data-split={split}
      data-reduce={reduce}
      onWheel={(e) => {
        if (home && !menu && Math.abs(e.deltaY) > 10) setSplit(e.deltaY > 0);
      }}
    >
      <canvas ref={canvas} className="instrument" aria-hidden="true" />
      <div className="grain" />
      <div className="topline">
        <button
          className="identity"
          onClick={() => go("core")}
          title="Return to the Intelligence Core"
        >
          <svg
            viewBox="0 0 48 40"
            width="43"
            height="38"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M11 2H43L38 9H15L11 15H28L23 22H0L11 2ZM5 38L10 31H32L36 25H26L31 18H48L37 38Z" />
          </svg>
          <span>
            Shubham Garg<small>Software engineer</small>
          </span>
        </button>
        <h1>The Immortal System</h1>
        <div className="top-actions">
          <a href="/recruiter">
            Recruiter view <ArrowUpRight />
          </a>
          <button
            aria-label={menu ? "Close index" : "Open index"}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {home && (
        <>
          <div className="axis" />
          <div className="ticks" />
          {!split && loaded && (
            <>
              <button className="pointer-label left" onClick={() => go("mail")}>
                <span>01 / AI</span>Email agent <ArrowUpRight />
              </button>
              <button
                className="pointer-label right"
                onClick={() => setSplit(true)}
              >
                <span>06 layers</span>Disassemble <Layers />
              </button>
            </>
          )}
          {split &&
            parts.map((part, i) => (
              <button
                key={i}
                className={"part-label " + (i % 2 ? "right" : "left")}
                data-pin={i}
                onClick={() => pick(i)}
              >
                <span>0{6 - i}</span>
                {part}
                <ArrowUpRight />
              </button>
            ))}
          <button className="explode" onClick={() => setSplit(!split)}>
            <Layers size={18} />
            {label}
          </button>
        </>
      )}
      {!home && (
        <>
          {(lab || graph) &&
            names.map((name, i) => (
              <button
                className={
                  "node-label " +
                  ((graph ? 0 : focus < 0 ? trace.path[clock.i] : focus) === i
                    ? "active"
                    : "")
                }
                key={i}
                data-pin={i}
                onClick={() => pick(i)}
              >
                {name}
              </button>
            ))}
          <aside className="inspector">
            {lab && (
              <>
                <small>GydeXP / Local simulation</small>
                <h2>{property ? "Property platform" : "AI email agent"}</h2>
                <Tabs
                  items={["Email agent", "Tenant isolation"]}
                  selected={+property}
                  pick={(i) => go(i ? "property" : "mail")}
                />
                {property ? (
                  <div className="tenant-form">
                    <label>
                      Signed in at
                      <select
                        value={session}
                        onChange={(e) => {
                          setSession(+e.target.value);
                          act("reset");
                        }}
                      >
                        {properties.map((s, i) => (
                          <option key={s} value={i}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Request for
                      <select
                        value={request}
                        onChange={(e) => {
                          setRequest(+e.target.value);
                          act("reset");
                        }}
                      >
                        {properties.map((s, i) => (
                          <option key={s} value={i}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>
                    <Tabs
                      items={["Guest", "Staff"]}
                      selected={+staff}
                      pick={(i) => {
                        role(!!i);
                        act("reset");
                      }}
                    />
                    <Tabs
                      items={["Read booking", "Send reminder"]}
                      selected={+remind}
                      pick={(i) => {
                        operation(!!i);
                        act("reset");
                      }}
                    />
                  </div>
                ) : (
                  <>
                    <div className="choices">
                      {["Booking", "Follow-up", "Unclear", "Service"].map(
                        (s, i) => (
                          <button
                            key={i}
                            aria-pressed={samples[i] === text}
                            onClick={() => {
                              setText(samples[i]);
                              remember(i === 1);
                              act("reset");
                            }}
                          >
                            {s}
                          </button>
                        ),
                      )}
                    </div>
                    <textarea
                      aria-label="Sample guest email"
                      rows={2}
                      maxLength={260}
                      value={text}
                      onChange={(e) => {
                        setText(e.target.value);
                        act("reset");
                      }}
                    />
                    <label>
                      <input
                        type="checkbox"
                        checked={memory}
                        onChange={() => {
                          remember(!memory);
                          act("reset");
                        }}
                      />{" "}
                      Load earlier stay from Redis
                    </label>
                  </>
                )}
                <div className="readout" aria-live="polite">
                  <small>
                    {focus >= 0
                      ? "Skipped"
                      : clock.i + 1 + " / " + n + "    " + current.signal}
                  </small>
                  <h3>{focus >= 0 ? names[focus] : current.name}</h3>
                  <p>
                    {focus >= 0
                      ? "This request bypasses this module. Select another sample to compare routes."
                      : current.detail}
                  </p>
                </div>
                <div className="transport">
                  <button
                    className="run"
                    disabled={!property && !text.trim()}
                    onClick={() => act(clock.running ? "pause" : "play")}
                  >
                    {clock.running ? (
                      <Pause />
                    ) : clock.i === n - 1 ? (
                      <RotateCcw />
                    ) : (
                      <Play />
                    )}
                    {clock.running
                      ? "Pause"
                      : clock.i === n - 1
                        ? "Replay"
                        : clock.i
                          ? "Resume"
                          : "Run trace"}
                  </button>
                  <button
                    aria-label="Previous step"
                    disabled={!clock.i}
                    onClick={() => act(clock.i - 1)}
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    aria-label="Next step"
                    disabled={clock.i === n - 1}
                    onClick={() => act(clock.i + 1)}
                  >
                    <ChevronRight />
                  </button>
                </div>
                <p className="note">
                  {property
                    ? "Fictional records · Local role checks. No messages are sent."
                    : "Fictional records · Rules simulate the AI. No email is sent."}
                </p>
              </>
            )}
            {mode === "projects" && (
              <ProjectPanel
                {...{ v: view, choose, setPhase, setVariant, setSize }}
              />
            )}
            {mode === "vault" && (
              <VaultPanel {...{ v: view, choose, setPhase }} />
            )}
            {graph && (
              <KnowledgePanel
                v={view}
                center={center}
                change={(o) => setOrbit({ ...orbit, ...o })}
                go={go}
                jump={jump}
              />
            )}
            {mode === "end" && <EndPanel />}
          </aside>
        </>
      )}
      <div className="chapter">
        <small>
          0{idx + 1}{" "}
          <i
            style={{
              background:
                "linear-gradient(to right,var(--ice) " +
                ((idx + 1) * 100) / 7 +
                "%,var(--hair) 0)",
            }}
          />{" "}
          07
        </small>
        <h2>{titles[idx]}</h2>
      </div>
      <div className="stepper">
        {home ? (
          <span>
            <Move3d /> Drag to rotate
          </span>
        ) : (
          <button onClick={() => go("core")}>
            <ChevronLeft /> Core
          </button>
        )}
        <button
          aria-label="Next scene"
          onClick={() => go(modes[(idx + 1) % modes.length])}
        >
          <ArrowRight />
        </button>
      </div>
      {menu && (
        <div className="index-menu">
          <small>System index</small>
          {modes.map((v, i) => (
            <button key={v} onClick={() => go(v)}>
              <span>0{i + 1}</span>
              {titles[i]}
              <ArrowUpRight />
            </button>
          ))}
          <button onClick={() => setReduce(!reduce)} aria-pressed={reduce}>
            <Activity /> Motion {reduce ? "reduced" : "on"}
          </button>
        </div>
      )}
      {(!loaded || failed) && (
        <div className="boot">
          <strong>{failed ? "3D unavailable" : "Initializing core"}</strong>
          <a href="/recruiter">
            Explore projects and experience <ArrowUpRight />
          </a>
        </div>
      )}
    </main>
  );
}
