import { useRef, useEffect } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Plus,
  Minus,
  LockKeyhole,
  LockKeyholeOpen,
  Layers3,
  Cpu,
  ArrowRight,
  FolderGit2,
  Network,
  Award,
  BookOpen,
  AudioLines,
  Braces,
  Database,
  Code2,
  Cable,
  BrainCircuit,
  Wrench,
  Mail,
  Hotel,
  Truck,
  Phone,
  Route,
  Layers,
  ClipboardCheck,
} from "lucide-react";
import { photos, trophies } from "./data";
import {
  archiveTitles,
  bankSize,
  categories,
  connections,
  projectsByName,
  projectFor,
  skillGroup,
  usage,
} from "./skills";
import type { View } from "./engine";

const icons: Record<string, typeof Cpu> = {
  DevSnap: Layers,
  LegalSetu: BookOpen,
  "Email agent": Mail,
  "Property platform": Hotel,
  HunarSetu: AudioLines,
  Raahi: Truck,
  SmartDialer: Phone,
  TarkSkript: Braces,
  PatchWitness: ClipboardCheck,
  StayWild: Route,
  Languages: Code2,
  "Data & storage": Database,
  "Frameworks & libraries": Layers3,
  "AI & retrieval": BrainCircuit,
  "APIs & integration": Cable,
  "Engineering & tools": Wrench,
};
export function Chip({
  name,
  index,
  select,
}: {
  name: string;
  index: number;
  select: () => void;
}) {
  const type = skillGroup(name);
  const Icon = icons[type ?? name] ?? Cpu;
  return (
    <button
      className={"chip-face" + (index ? "" : " hub")}
      data-kind={type ? "skill" : "project"}
      data-pin={index}
      data-long={name.length > 11}
      aria-label={index ? "Focus on " + name : undefined}
      title={index ? "Focus on " + name : "Center " + name}
      onClick={select}
    >
      <Icon aria-hidden="true" strokeWidth={1.6} />
      <strong>{name}</strong>
      {!index && <span>{type ? "Skill" : "Project"}</span>}
    </button>
  );
}
export function AwardPanel({
  v,
  show,
  setPhase,
  openGraph,
}: {
  v: View;
  show: (i: number) => void;
  setPhase: (p: number) => void;
  openGraph: (term: string) => void;
}) {
  const i = v.choice,
    t = trophies[i],
    pic = photos[i],
    [short, project, result] = archiveTitles[i];
  const labels = [
    "Adobe",
    "IIT Delhi",
    "Ideathon",
    "CodeClash",
    "AlgoVerse",
    "DSA",
  ];
  const change = (delta: number) =>
    show((i + delta + trophies.length) % trophies.length);
  return (
    <section className="medals">
      <small>
        Collection &nbsp; / &nbsp; 0{i + 1} of 0{trophies.length}
      </small>
      <div className="medal-index" role="group" aria-label="Choose achievement">
        {labels.map((s, j) => (
          <button key={s} aria-pressed={i === j} onClick={() => show(j)}>
            <span aria-hidden="true" data-digit={"0" + (j + 1)} />
            {s}
          </button>
        ))}
      </div>
      <div className="medal-controls">
        <button onClick={() => change(-1)} aria-label="Previous achievement">
          <ChevronLeft />
        </button>
        <button className="flip" onClick={() => setPhase(+!v.phase)}>
          {v.phase ? <LockKeyholeOpen /> : <LockKeyhole />}
          {v.phase ? "Close vault" : "Open vault"}
        </button>
        <button onClick={() => change(1)} aria-label="Next achievement">
          <ChevronRight />
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="medal-info" key={i}>
          <small>
            {t.year} &nbsp; / &nbsp;{" "}
            {project || (i === 4 ? "Competition" : "Algorithms")}
          </small>
          <h2>{short}</h2>
          <h3>
            <Award size={19} />
            {result}
          </h3>
          <p>
            {i === 0
              ? "Our four-person team won Most Valuable for Developers at the Adobe Express Add-ons for Enterprise Hackathon. We built DevSnap in 24 hours at NSUT."
              : i === 2
                ? "At the Government of NCT of Delhi’s Industrial Ideathon, our team placed third among 174 teams in our track. We built Raahi to help small businesses share truck space."
                : t.desc}
          </p>
          <div className="evidence">
            {pic && (
              <a className="photo" href={"/events/" + pic + ".jpg"}>
                <img
                  alt={
                    pic === "ceremony"
                      ? "Ideathon ceremony"
                      : "Summer hackathon team"
                  }
                  src={"/events/" + pic + ".jpg"}
                />
              </a>
            )}
            <a href={t.url}>
              {i === 0 ? "Adobe recap" : i === 5 ? "Résumé" : "LinkedIn post"}
              <ArrowUpRight />
            </a>
            {project && (
              <button onClick={() => openGraph(project)}>
                {project} stack
                <ArrowRight />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

type MapsProps = {
  v: View;
  guided: boolean;
  center: (s: string) => void;
  setPage: (i: number) => void;
  change: (o: Partial<Pick<View, "turn" | "tilt" | "zoom">>) => void;
};
export function SkillsPanel({ v, center, change, guided, setPage }: MapsProps) {
  const name = v.filter,
    project = projectFor(name),
    list = connections(name),
    pages = Math.ceil(list.length / bankSize);
  const recent = useRef({ project: "DevSnap", skill: "Redis" });
  useEffect(() => {
    recent.current[project ? "project" : "skill"] = name;
  }, [name, project]);
  const focus = center;
  function pivot() {
    const prior = recent.current[project ? "skill" : "project"];
    focus(list.includes(prior) ? prior : list[0]);
  }
  return (
    <section className="skill-map">
      <small>
        {guided ? "05 / Tools behind the work" : "Explore connections"}
      </small>
      <div className="map-modes" role="group" aria-label="Browse the graph">
        <button aria-pressed={!!project} onClick={() => !project && pivot()}>
          <FolderGit2 /> By project
        </button>
        <button aria-pressed={!project} onClick={() => project && pivot()}>
          <Cpu /> By skill
        </button>
      </div>
      <label htmlFor="map-filter">
        {project ? "Project or system" : "Skill or technology"}
      </label>
      <select
        id="map-filter"
        value={name}
        onChange={(e) => focus(e.target.value)}
      >
        {project
          ? projectsByName.map((p) => (
              <option value={p.name} key={p.name}>
                {p.name}
                {p.name === "Email agent" || p.name === "Property platform"
                  ? " · GydeXP"
                  : ""}
              </option>
            ))
          : Object.entries(categories).map(([key, items]) => (
              <optgroup key={key} label={key}>
                {items.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </optgroup>
            ))}
      </select>
      <div className="map-results" key={name} aria-live="polite">
        {project ? (
          <p>
            {guided && name === "DevSnap"
              ? "Follow TypeScript from the Adobe Express add-on to the hotel backend."
              : guided && name === "LegalSetu"
                ? "Trace Redis from LegalSetu’s consultation service back to the hotel email agent."
                : project.overview}
          </p>
        ) : (
          <p>{skillGroup(name)} · Select a project to see its full stack.</p>
        )}
        <div className="result-head">
          <small>
            {project ? "Skills & tech" : "Projects"} &nbsp; / &nbsp;{" "}
            {list.length}
          </small>
          {pages > 1 && (
            <div>
              <button
                aria-label="Previous connections"
                onClick={() => setPage((v.page + pages - 1) % pages)}
              >
                <ChevronLeft />
              </button>
              {v.page + 1} / {pages}
              <button
                aria-label="Next connections"
                onClick={() => setPage((v.page + 1) % pages)}
              >
                <ChevronRight />
              </button>
            </div>
          )}
        </div>
        <div className={project ? "skill-links-grid" : "project-links"}>
          {list.slice(v.page * bankSize, (v.page + 1) * bankSize).map((s) => {
            const Icon = icons[skillGroup(s) ?? s] ?? Network;
            return (
              <button
                onClick={() => focus(s)}
                key={s}
                title={project ? skillGroup(s) : s}
              >
                <Icon />
                <span>
                  {s}
                  {!project && <em>{usage(s, name)}</em>}
                </span>
                <ChevronRight />
              </button>
            );
          })}
        </div>
        {project && (
          <a href={project.url} className="source">
            Project source <ArrowUpRight />
          </a>
        )}
      </div>
      <div className="orbit">
        <button
          aria-label="Rotate left"
          onClick={() => change({ turn: v.turn - 0.22 })}
        >
          <ChevronLeft />
        </button>
        <button
          aria-label="Rotate right"
          onClick={() => change({ turn: v.turn + 0.22 })}
        >
          <ChevronRight />
        </button>
        <button
          aria-label="Zoom in"
          onClick={() => change({ zoom: Math.max(0.78, v.zoom - 0.1) })}
        >
          <Plus />
        </button>
        <button
          aria-label="Zoom out"
          onClick={() => change({ zoom: Math.min(1.45, v.zoom + 0.1) })}
        >
          <Minus />
        </button>
        <button aria-label="Reset graph" onClick={() => center(name)}>
          <RotateCcw />
        </button>
      </div>
    </section>
  );
}
