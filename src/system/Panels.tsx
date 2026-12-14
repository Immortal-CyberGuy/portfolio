import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Search,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { profile, builds } from "../content";
import {
  projectNames,
  sources,
  accents,
  specs,
  clauses,
  steps,
  trophies,
  photos,
  network,
  terms,
  neighborhood,
  answer,
  topics,
} from "./data";
import type { Mode, View } from "./engine";

export function Tabs({
  items,
  selected,
  pick,
}: {
  items: string[];
  selected: number;
  pick: (i: number) => void;
}) {
  return (
    <div className="choices">
      {items.map((item, i) => (
        <button
          key={item}
          aria-pressed={selected === i}
          onClick={() => pick(i)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
type Tools = {
  v: View;
  choose: (i: number) => void;
  setPhase: (i: number) => void;
  setSize: (i: number) => void;
  setVariant: (i: number) => void;
};
export function ProjectPanel({
  v,
  choose,
  setPhase,
  setVariant,
  setSize,
}: Tools) {
  const { choice: id, variant, phase, size } = v,
    accent = accents[variant];
  const [done, mark] = useState<number[]>([]);
  const term = clauses[variant % 2];
  const details = [
    [
      "Select a layer to separate the composition into reusable design properties.",
      "Three fills, grouped by value. Choose a new accent to update the preview and CSS.",
      "The title uses Inter at weight 600. Adjust its size to regenerate the specification.",
      "The canvas is 640 × 440 px. The Play control is 182 × 50 px at (415, 346).",
      "The waveform is an independent vector asset. Download its paths as SVG.",
      "Computed from the current sample. DevSnap’s add-on reads the design tree in the Adobe document sandbox.",
    ],
    [
      "Start with a fictional rental clause. Choose a notice period to update the document.",
      "Match the written notice field to the phrase “" + term + " in advance.”",
      "A bilingual label makes the extracted value easier to check. This example uses a local translation.",
      "Compare the source and preview before filling the field. The repository writes form text with pdf-lib.",
      "A sample review question is ready for AdvoTalk. In the later project, Socket.IO handles messaging and WebRTC carries voice.",
    ],
    [
      "Fold a sheet lengthwise, then unfold. The vertical crease is your guide.",
      "Fold the top left corner in to meet the central crease.",
      "Bring the right corner to the same line. Check both edges before marking this step complete.",
    ],
  ];
  const art = Array.from({ length: 54 }, (_, j) => {
    const amp =
      (0.45 + 0.55 * Math.cos(j * 0.315)) * Math.sin(j * 0.058) * 91 + 6;
    return '<path d="M' + 5.5 * j + " " + (100 - amp) + " v" + 2 * amp + '"/>';
  }).join("");
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 0 300 200" stroke="' +
    accent +
    '" stroke-width="3">' +
    art +
    "</svg>";
  return (
    <>
      <small>Project deconstruction</small>
      <h2>{projectNames[id]}</h2>
      <Tabs items={projectNames} selected={id} pick={choose} />
      <div className="stage-list">
        <Tabs items={steps[id]} selected={phase} pick={setPhase} />
      </div>
      {id === 0 && (
        <>
          <div className="swatches">
            {accents.map((a, i) => (
              <button
                key={a}
                aria-label={"Use " + a}
                aria-pressed={i === variant}
                style={{ backgroundColor: a }}
                onClick={() => setVariant(i)}
              />
            ))}
            <code>{accent}</code>
          </div>
          <label>
            Title {size}px
            <input
              type="range"
              min={48}
              max={82}
              value={size}
              onChange={(e) => setSize(+e.target.value)}
            />
          </label>
        </>
      )}
      {id === 1 && (
        <Tabs items={clauses} selected={variant} pick={setVariant} />
      )}
      <h3>{steps[id][phase]}</h3>
      <p>{details[id][phase]}</p>
      {id === 0 && phase === 5 && <pre>{specs(accent, size)}</pre>}
      {id === 0 && phase >= 4 && (
        <a
          className="source"
          download={phase === 4 ? "waveform.svg" : "signal.css"}
          href={
            "data:text/plain;charset=utf-8," +
            encodeURIComponent(phase === 4 ? svg : specs(accent, size))
          }
        >
          Download {phase === 4 ? "SVG" : "CSS"} <ArrowUpRight />
        </a>
      )}
      {id === 2 && (
        <>
          <p className="note">
            Viewing step {phase + 1} · {done.length} of 3 confirmed
          </p>
          <div className="choices">
            <button
              disabled={done.includes(phase)}
              onClick={() => {
                mark([...done, phase]);
                setPhase(Math.min(phase + 1, 2));
              }}
            >
              {done.includes(phase) ? "Confirmed" : "Mark complete"}
            </button>
            <button
              onClick={() =>
                setPhase([0, 1, 2].find((i) => !done.includes(i)) ?? 2)
              }
            >
              Resume unfinished
            </button>
            <button
              onClick={() => {
                mark([]);
                setPhase(0);
              }}
            >
              Reset
            </button>
          </div>
        </>
      )}
      <div className="transport">
        <button
          aria-label="Previous layer"
          onClick={() => setPhase(Math.max(0, phase - 1))}
          disabled={phase === 0}
        >
          <ChevronLeft />
        </button>
        <button
          className="run"
          onClick={() => setPhase((phase + 1) % steps[id].length)}
        >
          {phase === steps[id].length - 1 ? "Start over" : "Next step"}{" "}
          <ChevronRight />
        </button>
      </div>
      <p className="note">
        Local illustration ·{" "}
        {id === 1
          ? "No legal advice or live calls."
          : id === 2
            ? "Progress stays in this session."
            : "Original sample composition."}
      </p>
      <a className="source" href={sources[id]}>
        {id ? "Repository" : "Team submission"} <ArrowUpRight />
      </a>
    </>
  );
}
export function VaultPanel({
  v,
  choose,
  setPhase,
}: Pick<Tools, "v" | "choose" | "setPhase">) {
  const award = trophies[v.choice],
    pic = photos[v.choice];
  return (
    <>
      <small>Evidence / 0{v.choice + 1} of 06</small>
      <h2>{award.name.split(" · ")[0]}</h2>
      <Tabs
        items={[
          "Adobe",
          "IIT Delhi",
          "Ideathon",
          "CodeClash",
          "AlgoVerse",
          "DSA",
        ]}
        selected={v.choice}
        pick={choose}
      />
      <button className="run" onClick={() => setPhase(v.phase ? 0 : 1)}>
        {v.phase ? "Close vault" : "Open vault"} <ChevronRight />
      </button>
      {v.phase > 0 && (
        <>
          <h3>{award.place}</h3>
          <p>{award.desc}</p>
          {pic && (
            <a className="event-link" href={"/events/" + pic + ".jpg"}>
              <img
                src={"/events/" + pic + ".jpg"}
                alt={
                  pic === "ceremony"
                    ? "Team BharatVeer at the Ideathon award ceremony"
                    : "Team photo from the summer hackathon recap"
                }
              />
            </a>
          )}
          <a className="source" href={award.url}>
            {v.choice === 5
              ? "Résumé"
              : v.choice === 0
                ? "Adobe recap"
                : "LinkedIn post"}{" "}
            <ArrowUpRight />
          </a>
        </>
      )}
    </>
  );
}
type GraphProps = {
  v: View;
  guided: boolean;
  center: (s: string) => void;
  change: (s: Partial<Pick<View, "zoom" | "turn" | "tilt">>) => void;
  go: (mode: Mode) => void;
  jump: (s: string) => void;
};
export function KnowledgePanel({
  v,
  center,
  change,
  go,
  jump,
  guided,
}: GraphProps) {
  const [group, setGroup] = useState(0);
  const [q, ask] = useState("How have you used " + v.filter + "?");
  const [key, submit] = useState(v.filter);
  const a = answer(key),
    isQuery = v.mode === "query";
  const record = network.find((n) => n.name === v.filter);
  const visible = terms.filter(
    (x) => !group || (group === 1) === network.some((n) => n.name === x),
  );
  const detail = neighborhood(v.filter).slice(1).join(", ");
  const run = (s: string) => {
    submit(s);
    ask(s);
    const res = answer(s);
    const name =
      terms.find((t) => t === res.title) ||
      terms.find((t) => s.toLowerCase().includes(t.toLowerCase())) ||
      "GydeXP";
    center(name);
  };
  return isQuery ? (
    <>
      <small>
        {guided ? "06   /   Local search" : "Profile index / Local search"}
      </small>
      <h2>Ask about my work</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(q);
        }}
      >
        <input
          aria-label="Search professional profile"
          type="text"
          maxLength={140}
          value={q}
          onChange={(e) => ask(e.target.value)}
        />
        <button aria-label="Search" disabled={!q.trim()}>
          <Search />
        </button>
      </form>
      <Tabs
        items={topics}
        selected={topics.indexOf(key)}
        pick={(i) => run(topics[i])}
      />
      <div aria-live="polite">
        <h3>{a.title}</h3>
        <p>{a.text}</p>
      </div>
      <a className="source" href={a.url}>
        Source <ArrowUpRight />
      </a>
      {a.title !== "No matching source" && (
        <button className="run" onClick={() => jump(a.title)}>
          Open related scene <ChevronRight />
        </button>
      )}
      <p className="note">
        Deterministic search across the résumé, public posts and project
        sources.
      </p>
    </>
  ) : (
    <>
      <small>
        {guided
          ? "05    /    Tools behind the work"
          : "Knowledge graph / Topic focus"}
      </small>
      <h2>{v.filter}</h2>
      {guided && (
        <p className="story-copy">
          {v.filter === "DevSnap"
            ? "The panel shows the design. A separate Adobe sandbox reads it. Follow TypeScript to see where I used the same language on the hotel backend."
            : v.filter === "LegalSetu"
              ? "LegalSetu also had to connect two people. Follow Redis from its consultation service back to the hotel email agent."
              : record?.summary ||
                "Each connection leads to a project or system where I used this tool. Choose a node to follow it."}
        </p>
      )}
      <Tabs
        items={["All", "Work", "Technologies & events"]}
        selected={group}
        pick={(i) => {
          setGroup(i);
          if (i === 1 && !record) center("GydeXP");
          if (i === 2 && record) center("Redis");
        }}
      />
      <select
        aria-label="Focus on a topic"
        value={v.filter}
        onChange={(e) => center(e.target.value)}
      >
        {[...new Set([v.filter, ...visible])].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <div className="orbit">
        <button
          aria-label="Rotate left"
          onClick={() => change({ turn: v.turn - 0.38 })}
        >
          <ChevronLeft />
        </button>
        <button
          aria-label="Rotate right"
          onClick={() => change({ turn: v.turn + 0.38 })}
        >
          <ChevronRight />
        </button>
        <button
          aria-label="Zoom in"
          onClick={() => change({ zoom: Math.max(0.6, v.zoom - 0.12) })}
        >
          <Plus />
        </button>
        <button
          aria-label="Zoom out"
          onClick={() => change({ zoom: Math.min(1.7, v.zoom + 0.12) })}
        >
          <Minus />
        </button>
        <button aria-label="Reset graph" onClick={() => center("Redis")}>
          <RotateCcw />
        </button>
      </div>
      <h3>Connections</h3>
      <p className="note" title={detail}>
        The small blue nodes show the next set of connections. Drag to orbit or
        scroll to zoom.
      </p>
      <div className="choices">
        {neighborhood(v.filter)
          .slice(1)
          .map((s) => (
            <button key={s} onClick={() => center(s)}>
              {s}
            </button>
          ))}
      </div>
      {record && (
        <>
          {!guided && <p>{record.summary}</p>}
          <a className="source" href={record.url}>
            Evidence <ArrowUpRight />
          </a>
        </>
      )}
      {!guided && (
        <button className="run" onClick={() => go("query")}>
          Search profile <ChevronRight />
        </button>
      )}
    </>
  );
}
export function EndPanel({ guided }: { guided: boolean }) {
  return (
    <>
      <small>{guided ? "07    /    Get in touch" : "Final transmission"}</small>
      <h2>{profile.name}</h2>
      <p>Software engineer · NSUT</p>
      {guided && (
        <p className="story-copy ending">
          A room number in a conversation. A color in a design. I build tools
          that keep those details intact when work changes hands.
        </p>
      )}
      {[
        [profile.github, "GitHub"],
        [profile.linkedin, "Connect on LinkedIn"],
        ["/Shubham-Garg-Resume.pdf", "Résumé PDF"],
        ["/recruiter", "Recruiter view"],
        [builds[0].url, "Latest work · PatchWitness"],
      ].map(([url, name]) => (
        <a className="transmit" href={url} key={name}>
          {name}
          <ArrowUpRight />
        </a>
      ))}
    </>
  );
}
