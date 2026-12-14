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
  BookOpen,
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
import { terms, projectNames } from "./data";
import { AwardPanel, SkillsPanel, Chip } from "./Collections";
import { bank, graphFocus } from "./skills";
import { Tabs, KnowledgePanel, ProjectPanel, EndPanel } from "./Panels";
import type { Mode, View, install } from "./engine";
import {
  chapters,
  modes,
  nextMode,
  layers,
  parseLocation,
  locationFor,
  awardForProject,
  contextForAward,
} from "./chapters";
import {
  JourneyBar,
  StoryToggle,
  MailStory,
  DesignStory,
  VaultStory,
} from "./Story";
export function System() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof install> | null>(null);
  const [mode, setMode] = useState<Mode>("core"),
    [split, setSplit] = useState(false),
    [menu, setMenu] = useState(false);
  const [guided, guide] = useState(false);
  const [tourAward, setTourAward] = useState(0);
  const pending = useRef<number | undefined>(undefined);
  const inspector = useRef<HTMLElement>(null);
  const indexButton = useRef<HTMLButtonElement>(null);
  const [failed, fail] = useState(false),
    [loaded, load] = useState(false),
    [reduce, setReduce] = useState(false);
  const [text, setText] = useState(samples[0]),
    [memory, remember] = useState(false);
  const [clock, setClock] = useState({ i: 0, running: false }),
    [focus, inspect] = useState(-1);
  const [stamp, start] = useState(0);
  const [held, hold] = useState(0);
  const [session, setSession] = useState(0),
    [request, setRequest] = useState(0),
    [staff, role] = useState(false),
    [remind, operation] = useState(false);
  const [choice, select] = useState(0),
    [phase, setPhase] = useState(0),
    [variant, setVariant] = useState(0),
    [size, setSize] = useState(72);
  const [page, setPage] = useState(0),
    [reset, resetGraph] = useState(0);
  const [filter, setFilter] = useState("Redis"),
    [orbit, setOrbit] = useState({ zoom: 1, turn: 0, tilt: 0 });
  const property = mode === "property",
    lab = mode === "mail" || property,
    graph = mode === "graph" || mode === "query";
  const trace = property
      ? propertyTrace(session, request, staff, remind)
      : mailTrace(text, memory),
    names = graph ? bank(filter, page) : property ? portals : mailNodes;
  const n = trace.path.length,
    idx = modes.indexOf(mode),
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
    held,
    ...orbit,
    choice,
    phase,
    filter,
    page,
    reset,
    variant,
    size,
  };
  const callbacks = useRef({ view, pick });
  function cancelCue() {
    if (pending.current !== undefined) window.clearTimeout(pending.current);
    pending.current = undefined;
  }
  function cue(callback: () => void, delay = 1190) {
    cancelCue();
    pending.current = window.setTimeout(() => {
      pending.current = undefined;
      callback();
    }, delay);
  }
  function act(event: Parameters<typeof advance>[1]) {
    cancelCue();
    const now = performance.now();
    hold(
      event === "pause" && clock.running
        ? Math.max(0, Math.min(1850, now - stamp))
        : 0,
    );
    start(event === "play" ? now - held : now);
    inspect(-1);
    setClock((c) => advance(c, event, n));
  }
  function choose(id: number) {
    select(id);
    setPhase(0);
    setVariant(0);
  }
  function center(term: string) {
    setFilter(graphFocus(term));
    setPage(0);
    resetGraph((count) => count + 1);
    setOrbit({ zoom: 1, turn: 0, tilt: 0 });
  }
  function playSample() {
    hold(0);
    start(performance.now());
    setClock({ i: 0, running: !reduce });
    inspect(-1);
  }
  function go(dest: Mode, story = false, push = true) {
    const reading = story && dest !== "core";
    const hash = locationFor(dest, reading);
    if (push && location.hash !== hash) history.pushState(null, "", hash);
    setMenu(false);
    setMode(dest);
    setSplit(false);
    guide(reading);
    act("reset");
    choose(0);
    if (dest === "vault" && !reading) setPhase(1);
    if (dest === "graph")
      center(
        reading
          ? contextForAward(mode === "vault" ? choice : tourAward)
          : "DevSnap",
      );
    if (dest === "query")
      center(reading && mode === "graph" ? filter : "Redis");
    if (reading) {
      if (dest === "mail") {
        setText(samples[1]);
        remember(true);
      }
      if (dest === "property") {
        setSession(0);
        setRequest(0);
        role(false);
        operation(false);
      }
      if (dest === "mail" || dest === "property") {
        if (!reduce) cue(playSample, 1510);
      }
      if (dest === "projects" && !reduce) cue(() => setPhase(1), 1650);
      if (dest === "vault") {
        const id = mode === "projects" ? awardForProject(choice) : tourAward;
        setTourAward(id);
        choose(id);
        if (!reduce) cue(() => setPhase(1), 1690);
      }
    }
    if (dest === "core" && mode === "end") setTourAward(0);
  }
  function toggleLab() {
    if (!guided) {
      go(mode, true);
      return;
    }
    act("pause");
    guide(false);
    if (mode === "vault") setPhase(1);
    history.pushState(null, "", locationFor(mode, false));
  }
  function step(direction: number) {
    const next = nextMode(mode, direction);
    go(next, home || guided);
    if (!guided && next === "graph" && mode === "vault" && choice < 4)
      center(contextForAward(choice));
    if (!guided && next === "query" && mode === "graph") center(filter);
  }
  function switchExample() {
    cancelCue();
    if (property) setRequest(request === 0 ? 1 : 0);
    else remember(!memory);
    playSample();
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
      else go(layers[i].id);
      return;
    }
    if (graph) {
      if (!names[i]) return;
      if (mode === "query") go("graph");
      if (i === 0 && mode === "graph") {
        resetGraph((count) => count + 1);
        setOrbit({ turn: 0, tilt: 0, zoom: 1 });
        return;
      }
      center(names[i]);
      return;
    }
    cancelCue();
    if (mode === "projects") {
      setPhase(choice === 1 ? [0, 1, 3][i] : i);
      return;
    }
    if (mode === "vault") {
      if (!guided && i < 6) {
        select(i);
        setPhase(1);
      } else if (!guided && phase) select((choice + 1) % 6);
      else setPhase(phase ? 0 : 1);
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
    function restore() {
      const dest = parseLocation(location.hash);
      go(dest.mode, dest.guided, false);
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  });
  const initialized = useRef(false);
  useEffect(() => {
    if (!loaded || initialized.current) return;
    initialized.current = true;
    if (location.hash) {
      const dest = parseLocation(location.hash);
      go(dest.mode, dest.guided, false);
    }
  }, [loaded]);
  useEffect(() => () => cancelCue(), []);
  useEffect(() => {
    if (menu || reduce) {
      cancelCue();
      setClock((c) => (c.running ? { ...c, running: false } : c));
    }
  }, [menu, reduce]);
  useEffect(() => {
    if (inspector.current) inspector.current.scrollTop = 0;
  }, [mode, guided, choice, filter]);
  useEffect(() => {
    if (!clock.running) return;
    const timer = setTimeout(
      () => {
        start(performance.now());
        setClock((c) => advance(c, "tick", n));
      },
      Math.max(1, 1850 - (performance.now() - stamp)),
    );
    return () => clearTimeout(timer);
  }, [clock, n, stamp]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (menu) {
          setMenu(false);
          indexButton.current?.focus();
        } else go("core");
        return;
      }
      if ((e.target as HTMLElement)?.matches("input,textarea,select") || menu)
        return;
      if (
        e.key === "Enter" &&
        home &&
        !(e.target as HTMLElement).closest("button,a")
      )
        setSplit((v) => !v);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft" && !home) step(-1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const chapter = chapters[idx];
  const custom = guided && (lab || mode === "projects" || mode === "vault");
  return (
    <main
      className="system"
      data-view={mode}
      data-guided={guided}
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
            ref={indexButton}
            aria-label={menu ? "Close index" : "Open index"}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <div inert={menu} className="story-body">
        {home && (
          <>
            <div className="axis" />
            <div className="ticks" />
            {!split && loaded && (
              <>
                <button
                  className="pointer-label left hook"
                  onClick={() => go("mail", true)}
                >
                  <span>From a hotel guest</span>“Can we keep it <br />
                  until Friday?”
                </button>
                <button
                  className="pointer-label right explore"
                  onClick={() => setSplit(true)}
                >
                  <span>Explore freely</span>Six layers <Layers />
                </button>
              </>
            )}
            {split &&
              layers
                .map((part, i) => (
                  <button
                    key={part.id}
                    className={"part-label " + (i % 2 ? "right" : "left")}
                    data-pin={i}
                    data-section={part.id}
                    onClick={() => pick(i)}
                  >
                    <span>0{6 - i}</span>
                    {part.short}
                    <ArrowUpRight />
                  </button>
                ))
                .reverse()}
            <div className="launch-actions">
              {!split && (
                <button className="begin" onClick={() => go("mail", true)}>
                  Start the story <ArrowRight />
                </button>
              )}
              <button className="explode" onClick={() => setSplit(!split)}>
                <Layers />
                {split ? "Reassemble" : "Explode core"}
              </button>
            </div>
          </>
        )}
        {!home && (
          <>
            {graph &&
              names.map((name, i) => (
                <Chip key={name} index={i} name={name} select={() => pick(i)} />
              ))}
            {lab &&
              names.map((name, i) => (
                <button
                  className={
                    "node-label " +
                    ((focus < 0 ? trace.path[clock.i] : focus) === i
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
            <aside
              className="inspector"
              ref={inspector}
              key={mode + String(guided)}
              aria-label={chapter.title}
            >
              {(lab || mode === "projects" || mode === "vault") && (
                <StoryToggle guided={guided} toggle={toggleLab} />
              )}
              {custom && lab && (
                <MailStory
                  {...{ trace, v: view, act, memory, change: switchExample }}
                />
              )}
              {custom && mode === "projects" && (
                <DesignStory
                  v={view}
                  setPhase={(i) => {
                    cancelCue();
                    setPhase(i);
                  }}
                  setVariant={setVariant}
                />
              )}
              {custom && mode === "vault" && (
                <VaultStory
                  v={view}
                  open={() => {
                    cancelCue();
                    setPhase(1);
                  }}
                />
              )}
              {!custom && lab && (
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
              {!custom && mode === "projects" && (
                <ProjectPanel
                  {...{ v: view, choose, setPhase, setVariant, setSize }}
                />
              )}
              {!custom && mode === "vault" && (
                <AwardPanel
                  v={view}
                  show={(i) => {
                    select(i);
                    setPhase(1);
                  }}
                  setPhase={setPhase}
                  openGraph={(term) => {
                    go("graph");
                    center(term);
                  }}
                />
              )}
              {mode === "graph" && (
                <SkillsPanel
                  v={view}
                  guided={guided}
                  center={center}
                  setPage={setPage}
                  change={(o) => setOrbit({ ...orbit, ...o })}
                />
              )}
              {mode === "query" && (
                <KnowledgePanel
                  v={view}
                  guided={guided}
                  center={center}
                  jump={jump}
                />
              )}
              {mode === "end" && <EndPanel guided={guided} />}
            </aside>
          </>
        )}
        <div className="chapter" key={mode} aria-live="polite">
          <small>
            {home
              ? split
                ? "Select a layer"
                : "Prologue"
              : (guided ? "Story" : "Explore") + "  /  0" + idx + " of 07"}
          </small>
          <h2>{chapter.title}</h2>
        </div>
        {home ? (
          <div className="stepper">
            <span>
              <Move3d />
              Drag to rotate
            </span>
            {split ? (
              <button
                aria-label="Start the story"
                onClick={() => go("mail", true)}
              >
                <BookOpen />
              </button>
            ) : (
              <button aria-label="Open chapters" onClick={() => setMenu(true)}>
                <ArrowRight />
              </button>
            )}
          </div>
        ) : (
          <JourneyBar {...{ mode, go, guided, step }} />
        )}
      </div>
      {menu && (
        <div className="index-menu">
          <div className="index-heading">
            <small>System index</small>
            <button onClick={() => go("mail", true)}>
              <BookOpen />
              Start the story
            </button>
          </div>
          <div className="scene-list">
            {chapters.map((v, i) => (
              <button
                data-chapter={v.id}
                className={mode === v.id ? "here" : ""}
                key={v.id}
                onClick={() => go(v.id)}
              >
                <span>0{i}</span>
                <strong>{v.title}</strong>
                <em>{v.line}</em>
                <ArrowUpRight />
              </button>
            ))}
          </div>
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
