import { network } from "./data";

// A project is one piece of work. An employer or an award can be evidence
// for that work, but neither belongs in its technical stack.
export const categories = {
  Languages: ["TypeScript", "JavaScript", "Python"],
  "Frameworks & libraries": [
    "React",
    "Express",
    "Node.js",
    "FastAPI",
    "Sequelize",
    "pdf-lib",
    "JSZip",
    "Nodemailer",
  ],
  "Data & storage": [
    "Redis",
    "MySQL",
    "MongoDB",
    "IndexedDB",
    "PostgreSQL",
    "Azure Blob Storage",
  ],
  "AI & retrieval": ["RAG", "LLM", "Gemini", "Escalation"],
  "APIs & integration": [
    "PMS / CRM",
    "Adobe Express SDK",
    "Canvas",
    "Twilio WhatsApp",
    "Razorpay",
    "Socket.IO",
    "WebSockets",
  ],
  "Engineering & tools": ["JWT", "Harbor", "Shipment pooling"],
};
export const skillNames = Object.values(categories).flat();
export const skillGroup = (s: string) =>
  Object.entries(categories).find(([, a]) => a.includes(s))?.[0];
const descriptions: Record<string, string> = {
  DevSnap: "Inspect an Adobe Express design and export its styles and assets.",
  LegalSetu: "Read legal documents, fill forms and connect with an advocate.",
  "Property platform":
    "Separate each hotel’s bookings, staff access and payments.",
  "Email agent":
    "Resolve guest requests using conversation history and hotel records.",
  Raahi: "Match shipments by route, weight and volume to share truck space.",
  PatchWitness:
    "Reproduce and verify a coding agent’s patch on a clean checkout.",
  HunarSetu: "Turn a workshop demonstration into a voice-guided lesson.",
  StayWild: "Plan group trips and manage reservations and availability.",
  SmartDialer: "Compare dialing strategies with simulated call providers.",
  TarkSkript:
    "Write algorithms with Sanskrit keywords and translate them to JavaScript.",
};
export const projectsByName = network
  .filter((n) => n.name !== "GydeXP")
  .map((n) => ({
    ...n,
    overview: descriptions[n.name] || n.summary,
    stack: n.skills.filter((s) => skillNames.includes(s)),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));
export const projectFor = (s: string) =>
  projectsByName.find((n) => n.name === s);
export const connections = (s: string) =>
  projectFor(s)?.stack ??
  projectsByName.filter((n) => n.stack.includes(s)).map((n) => n.name);
export const graphFocus = (term: string) =>
  term === "GydeXP"
    ? "Email agent"
    : projectFor(term) || skillNames.includes(term)
      ? term
      : "DevSnap";
export const bankSize = 6;
export function bank(term: string, page: number) {
  const name = graphFocus(term),
    all = connections(name);
  const start = page * bankSize;
  return [name, ...all.slice(start, start + bankSize)];
}
export function usage(project: string, skill: string) {
  if (skill === "Redis")
    return project === "LegalSetu"
      ? "Shared state across AdvoTalk instances"
      : "Guest email thread memory";
  if (skill === "TypeScript")
    return project === "Property platform"
      ? "Multi-tenant hotel backend"
      : project === "DevSnap"
        ? "Design inspection add-on"
        : "Legal assistance platform";
  if (skill === "React")
    return project === "DevSnap"
      ? "Developer inspection panel"
      : "Document and form interface";
  if (skill === "Socket.IO")
    return project === "LegalSetu"
      ? "Consultation rooms"
      : "Hotel communications";
  if (skill === "Express")
    return project === "LegalSetu"
      ? "Legal services API"
      : "Hotel services API";
  return projectFor(project)?.overview;
}
export const archiveTitles = [
  ["Adobe Express", "DevSnap", "Developer category winner"],
  ["Hack-A-Tone", "LegalSetu", "First place"],
  ["Industrial Ideathon", "Raahi", "Second runner-up"],
  ["CodeClash 2.0", "LegalSetu", "Special jury award"],
  ["AlgoVerse", "", "Fifth place"],
  ["Problem solving", "", "1,200+ DSA problems"],
];
