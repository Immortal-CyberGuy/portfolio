import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  X,
  Compass,
  Pause,
  Play,
} from "lucide-react";
import { profile } from "../content";
import { RealmSound } from "./sound";
import { atlas, cycle, numeral, type Entry } from "./atlas";
import { Oracle } from "./Oracle";
import type { Driver } from "./world";

export function Crest() {
  return (
    <svg
      width="48"
      height="52"
      viewBox="0 0 52 60"
      fill="none"
      aria-hidden="true"
      className="crest"
    >
      <g stroke="currentColor" strokeWidth="1.25">
        <path d="M26 1 39 30 26 59 13 30Z M26 12 33 30 26 48 19 30Z M4 13 13 30 4 47 26 30 48 47 39 30 48 13 26 30Z" />
        <path d="M1 30H12M40 30H51" />
        <circle cx="26" cy="30" r="16" strokeWidth=".7" />
      </g>
      <path fill="currentColor" d="m26 17 3 13-3 13-3-13z" />
    </svg>
  );
}
function Chronicle({ item, ch }: { item: Entry; ch: number }) {
  const [step, turn] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const pages = item.facts ?? [];
  return (
    <>
      {ch === 2 && (
        <div className="position-detail">GydeXP · Aug 2025 – Mar 2026</div>
      )}
      {item.labels && (
        <div className="leaves series">
          {["All", ...item.labels].map((name, i) => (
            <button
              key={name}
              aria-pressed={i === step}
              onClick={() => turn(i)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <div className="story" aria-live="polite">
        <h3>{step ? pages[step - 1].split(" — ")[0] : item.heading}</h3>
        {step ? (
          <p>{pages[step - 1].split(" — ")[1]}</p>
        ) : (
          <>
            <p>{item.description}</p>
            {item.more && <p>{item.more}</p>}
          </>
        )}
      </div>
      {item.photo && (
        <>
          <button
            className="event-shot"
            aria-label="Enlarge event photograph"
            onClick={() => viewer.current?.showModal()}
          >
            <img src={item.photo[0]} alt={item.photo[1]} />
            <span>
              View photo <ArrowUpRight size={14} />
            </span>
          </button>
          <dialog
            ref={viewer}
            className="event-viewer"
            aria-label="Event photograph"
            onKeyDown={(e) => e.stopPropagation()}
            onClick={() => viewer.current?.close()}
          >
            <button className="dismiss">
              <X size={16} /> Close
            </button>
            <img src={item.photo[0]} alt={item.photo[1]} />
          </dialog>
        </>
      )}
      {!!pages.length && !item.labels && (
        <div className="leaves">
          {["Overview", ...pages.map((_, i) => "0" + (i + 1))].map((s, i) => (
            <button key={s} aria-pressed={i === step} onClick={() => turn(i)}>
              {s}
            </button>
          ))}
        </div>
      )}
      <div className="citations">
        {item.route && (
          <a className="trace" href={item.route}>
            {item.routeLabel ?? (ch === 3 ? "View work" : "Case study")}{" "}
            <ArrowUpRight size={15} />
          </a>
        )}
        {item.source && (
          <a
            className="trace"
            href={item.source}
            target={ch === 2 ? undefined : "_blank"}
            rel="noreferrer"
          >
            {ch === 2
              ? "Try the demo"
              : item.photo
                ? "LinkedIn post"
                : "Source"}{" "}
            <ArrowUpRight size={15} />
          </a>
        )}
        {!item.route && !item.source && (
          <a className="trace" href="/resume">
            Résumé <ArrowUpRight size={15} />
          </a>
        )}
      </div>
    </>
  );
}
const short = ["Forge", "Conquests", "Nexus", "Codex", "Oracle", "Horizon"];
export function Realm() {
  const canvas = useRef<HTMLCanvasElement>(null),
    audio = useRef<RealmSound | null>(null),
    driver = useRef<Driver | null>(null);
  const map = useRef<HTMLDialogElement>(null),
    close = useRef<HTMLButtonElement>(null),
    heading = useRef<HTMLHeadingElement>(null);
  const [muted, sound] = useState(true),
    [pause, setPause] = useState(false),
    [phase, setPhase] = useState("start"),
    [failure, fail] = useState(false);
  const [ch, setCh] = useState(0),
    [index, select] = useState(0),
    [focus, setFocus] = useState(false);
  const [ready, loaded] = useState(false);
  const room = atlas[ch],
    count = room.items.length,
    item = room.items[index];
  const inside = phase === "inside";
  function go(dest: number, side = 1) {
    if (!driver.current || (!inside && phase !== "start")) return;
    map.current?.close();
    audio.current?.enter();
    setPhase(inside ? "voyage" : "enter");
    driver.current.go(cycle(dest, atlas.length), side);
  }
  function choose(i: number, open = false) {
    if (!inside || !count) return;
    audio.current?.select();
    select(cycle(i, count));
    setFocus(open);
  }
  const step = (n: number) => {
    if (count > 1) choose(index + n);
  };
  const portal = (s: number) => go(ch + s, s);
  const read = (i: number) => choose(i, ch >= 2 || index === i);
  const events = useEffectEvent(() => ({ go, portal, read, step }));
  useEffect(() => {
    let live = true;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    setPause(reduced.matches);
    audio.current = new RealmSound();
    const unable = () => {
      if (!live) return;
      map.current?.close();
      driver.current?.dispose();
      driver.current = null;
      audio.current?.dispose();
      fail(true);
      setPhase("start");
    };
    import("./world")
      .then(({ world }) => {
        if (live && canvas.current) {
          driver.current = world(canvas.current, {
            enter: () => events().go(0),
            lost: unable,
            step: (n) => events().step(n),
            pick: (i) => events().read(i),
            portal: (s) => events().portal(s),
            arrived(dest) {
              setCh(dest);
              select(0);
              setFocus(false);
              setPhase("inside");
            },
          });
          loaded(true);
        }
      })
      .catch((e) => {
        console.error(e);
        unable();
      });
    return () => {
      live = false;
      driver.current?.dispose();
      audio.current?.dispose();
    };
  }, []);
  useEffect(() => {
    driver.current?.freeze(pause);
  }, [pause, ready]);
  useEffect(() => {
    if (!inside) return;
    driver.current?.select(index, focus);
    if (focus) close.current?.focus({ preventScroll: true });
    else if (document.activeElement === document.body)
      heading.current?.focus({ preventScroll: true });
  }, [inside, index, focus, ch]);
  useEffect(() => {
    if (!inside) return;
    function key(e: KeyboardEvent) {
      if (map.current?.open || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "Escape" && focus) {
        choose(index);
        return;
      }
      if (focus || e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowLeft" || e.key === "a") step(-1);
      else if (e.key === "ArrowRight" || e.key === "d") step(1);
      else if (e.key === "PageDown" || e.key === "w") portal(1);
      else if (e.key === "PageUp" || e.key === "s") portal(-1);
      else if (e.key === "m") map.current?.showModal();
      else if (
        e.key === "Enter" &&
        !(
          e.target instanceof HTMLButtonElement ||
          e.target instanceof HTMLAnchorElement
        )
      )
        choose(index, true);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <main
      className={
        "realm " +
        phase +
        (focus && inside ? " reading" : "") +
        (pause ? " quiet" : "")
      }
      id="main"
      data-room={inside ? room.id : undefined}
    >
      {!failure && (
        <canvas ref={canvas} className="realm-canvas" aria-hidden="true" />
      )}
      <div className="shade" />
      <div className="mast">
        <a className="identity" href="/" aria-label="The Immortal Realm home">
          <Crest />
          <span>The Immortal Realm</span>
        </a>
        <a href="/recruiter" className="recruit">
          Recruiter view <ArrowUpRight size={15} />
        </a>
      </div>
      {phase === "start" && (
        <section className="prologue">
          <div className="ornament">
            <i />
            <b />
            <i />
          </div>
          <h1>Shubham Garg</h1>
          {failure ? (
            <a href="/recruiter" className="enter">
              <span>Explore without 3D</span>
            </a>
          ) : (
            <button
              disabled={!ready}
              className="enter interactive"
              onClick={() => go(0)}
            >
              <span>Enter the Realm</span>
            </button>
          )}
          <noscript>
            <a className="enter" href="/recruiter">
              <span>Explore without 3D</span>
            </a>
          </noscript>
        </section>
      )}
      {inside && (
        <>
          <div className="hall-title">
            <div className="micro">
              {numeral[ch]} <i /> {room.aspect}
            </div>
            <h1 ref={heading} tabIndex={-1}>
              {room.title}
            </h1>
          </div>
          {!focus && (
            <>
              {[-1, 1].map((s) => {
                const target = cycle(ch + s, atlas.length);
                return (
                  <button
                    key={s}
                    className={"passage " + (s < 0 ? "west" : "east")}
                    aria-label={"Travel to " + atlas[target].title}
                    onClick={() => portal(s)}
                  >
                    {s < 0 && <ArrowLeft size={16} />}
                    {short[target]}
                    {s > 0 && <ArrowRight size={16} />}
                  </button>
                );
              })}
              {(ch === 2 || ch === 3) &&
                room.items.map((e, i) => (
                  <button
                    key={e.name}
                    data-node={i}
                    aria-pressed={index === i}
                    className="star-label"
                    onClick={() => read(i)}
                  >
                    {e.name}
                  </button>
                ))}
              {item ? (
                <div className="selection">
                  {count > 1 && (
                    <button
                      aria-label="Previous item"
                      className="previous-item"
                      onClick={() => step(-1)}
                    >
                      <ArrowLeft />
                    </button>
                  )}
                  <button
                    className="inspect"
                    onClick={() => choose(index, true)}
                  >
                    {item.name && <span aria-live="polite">{item.name}</span>}
                    <span className="invoke">{room.action}</span>
                  </button>
                  {count > 1 && (
                    <button
                      aria-label="Next item"
                      className="next-item"
                      onClick={() => step(1)}
                    >
                      <ArrowRight />
                    </button>
                  )}
                </div>
              ) : (
                <div className="farewell">
                  <h2>Shubham Garg</h2>
                  <div>
                    {[
                      ["GitHub", profile.github],
                      ["LinkedIn", profile.linkedin],
                      ["Résumé", "/resume"],
                    ].map(([label, url]) => (
                      <a key={url} className="trace" href={url}>
                        {label}
                        <ArrowUpRight size={14} />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
          {focus && item && (
            <section
              className="inscription"
              aria-label={item.name || room.title}
            >
              <button
                ref={close}
                className="dismiss"
                onClick={() => choose(index)}
              >
                <X size={15} /> Return
              </button>
              <h2>{item.name || room.title}</h2>
              {ch === 4 ? (
                <Oracle chime={() => audio.current?.select()} />
              ) : (
                <Chronicle item={item} ch={ch} />
              )}
            </section>
          )}
          <dialog
            ref={map}
            aria-label="Realm map"
            className="atlas"
            onClick={(e) => {
              if (e.target === e.currentTarget) map.current?.close();
            }}
          >
            <div>
              <button className="dismiss" onClick={() => map.current?.close()}>
                <X size={15} /> Close map
              </button>
              <a href="/">
                I <span>Prologue</span>
              </a>
              {atlas.map((a, i) => (
                <button
                  key={a.id}
                  aria-current={ch === i ? "location" : undefined}
                  data-destination={a.id}
                  onClick={() => {
                    if (i === ch) map.current?.close();
                    else go(i, i < ch ? -1 : 1);
                  }}
                >
                  {numeral[i]} <span>{a.title}</span>
                  <small>{a.aspect}</small>
                </button>
              ))}
              <p>
                ← → &nbsp; Select &nbsp; · &nbsp; W S &nbsp; Travel &nbsp; ·
                &nbsp; M &nbsp; Map
              </p>
            </div>
          </dialog>
        </>
      )}
      <div className="foot">
        {inside ? (
          <button
            className="chapter open-map"
            onClick={() => map.current?.showModal()}
          >
            <Compass size={20} /> Realm map
          </button>
        ) : (
          <span className="chapter">
            {phase === "start" && (
              <>
                I <i /> Prologue
              </>
            )}
          </span>
        )}
        {!failure && (
          <div className="options interactive">
            <button
              className="motion"
              aria-label={pause ? "Resume motion" : "Pause motion"}
              onClick={() => setPause(!pause)}
            >
              {pause ? <Play size={15} /> : <Pause size={15} />}
            </button>
            <button
              onClick={async () => sound(!(await audio.current?.toggle()))}
              className="audio"
              aria-pressed={!muted}
            >
              <span className="sound-bars">
                {[4, 11, 18, 9, 14, 6, 3].map((h, i) => (
                  <i
                    key={i}
                    style={{ height: h, animationDelay: i * 0.12 + "s" }}
                  />
                ))}
              </span>
              Sound {muted ? "off" : "on"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
