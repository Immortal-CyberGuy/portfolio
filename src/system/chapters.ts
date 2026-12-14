import type { Mode } from "./engine";
import { projectNames } from "./data";

export const chapters = [
  {
    id: "core",
    title: "Intelligence Core",
    cue: "Start the story",
    short: "The core",
    line: "Start with a guest’s six-word email.",
  },
  {
    id: "mail",
    title: "AI Email Agent",
    cue: "Read the email",
    short: "Email agent",
    line: "Find the missing context in a hotel conversation.",
  },
  {
    id: "property",
    title: "Property Platform",
    cue: "Check access",
    short: "Access control",
    line: "Test whether the guest can see another hotel’s data.",
  },
  {
    id: "projects",
    title: "Project Engine",
    cue: "Explore DevSnap",
    short: "Projects",
    line: "Carry the details of a design into code.",
  },
  {
    id: "vault",
    title: "Achievement Vault",
    cue: "Reveal the result",
    short: "Awards",
    line: "Meet the teams and see the work they shipped.",
  },
  {
    id: "graph",
    title: "Knowledge Graph",
    cue: "Trace the tools",
    short: "Skills graph",
    line: "See which projects share the same technology.",
  },
  {
    id: "query",
    title: "Intelligence Interface",
    cue: "Ask a question",
    short: "Ask a question",
    line: "Follow a technical decision back to its source.",
  },
  {
    id: "end",
    title: "Final Transmission",
    cue: "Get in touch",
    short: "Contact",
    line: "Find my résumé, code and professional profiles.",
  },
] as const satisfies readonly {
  id: Mode;
  title: string;
  cue: string;
  short: string;
  line: string;
}[];
export const modes: Mode[] = chapters.map((c) => c.id);
// Mesh indices run back to front. Read the open stack from top to bottom.
export const layers = chapters.slice(1, -1).reverse();
export const number = (i: number) => String(i + 1).padStart(2, "0");
export const nextMode = (mode: Mode, delta = 1) =>
  modes[(modes.indexOf(mode) + delta + modes.length) % modes.length];
export const awardTopics = [
  "DevSnap",
  "LegalSetu",
  "Raahi",
  "LegalSetu",
  "TypeScript",
  "Python",
];
export const awardForProject = (id: number) => (id === 1 ? 1 : 0);
export const contextForAward = (id: number) =>
  awardTopics[id] ?? projectNames[0];
export function locationFor(mode: Mode, guided: boolean) {
  return mode === "core"
    ? "#core"
    : "#" + (guided ? "story/" : "explore/") + mode;
}
export function parseLocation(hash: string) {
  const [route, id] = hash.slice(1).split("/");
  const mode = modes.find((m) => m === id);
  return {
    mode:
      mode && (route === "story" || route === "explore")
        ? mode
        : ("core" as Mode),
    guided: route === "story",
  };
}
