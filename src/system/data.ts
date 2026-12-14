import { awards, builds, profile, work, lookup, internship } from "../content";
export const trophies = [
  ...awards,
  {
    name: "1,200+ DSA problems",
    year: "Practice",
    place: "Across four platforms",
    desc: "My résumé records more than 1,200 algorithm and data structure problems solved across Codeforces, LeetCode, Coding Ninjas and GeeksforGeeks. This is a combined, self-reported total.",
    url: "/Shubham-Garg-Resume.pdf",
  },
];
export const photos = [
  "",
  "summer-team",
  "ceremony",
  "summer-team",
  "summer-team",
  "",
];
export const projectNames = ["DevSnap", "LegalSetu", "HunarSetu"];
export const sources = [
  work[0].links[0][1],
  work[1].links[1][1],
  builds[1].url,
];
export const accents = ["#6BDCEE", "#F5A654", "#B5A6FF"];
export const specs = (accent: string, size: number) =>
  ".signal {\n  --accent: " +
  accent +
  ";\n  font: 600 " +
  size +
  "px Inter;\n  width: 640px;\n  background: #0B1724;\n}";
export const clauses = ["30 days", "14 days"];
export const steps = [
  ["Design", "Colors", "Typography", "Bounds", "Assets", "CSS"],
  [
    "Read clause",
    "Extract notice",
    "Translate",
    "Review field",
    "Share question",
  ],
  ["Centre crease", "Left corner", "Right corner"],
];
export const network = [
  {
    name: "GydeXP",
    skills: ["Email agent", "Property platform"],
    summary: internship,
    url: work[2].path,
  },
  {
    name: "Email agent",
    skills: ["Redis", "RAG", "LLM", "PMS / CRM", "Escalation"],
    summary: work[2].decision,
    url: work[2].path + "#email",
  },
  {
    name: "Property platform",
    skills: [
      "Node.js",
      "Express",
      "TypeScript",
      "PostgreSQL",
      "Sequelize",
      "JWT",
      "Socket.IO",
      "Azure Blob Storage",
      "Razorpay",
      "Twilio WhatsApp",
      "Nodemailer",
    ],
    summary: work[2].outcome,
    url: work[2].path + "#property",
  },
  {
    name: "DevSnap",
    skills: [...work[0].skills, "Adobe Hackathon"],
    summary: work[0].decision,
    url: sources[0],
  },
  {
    name: "LegalSetu",
    skills: [...work[1].skills, "Redis", "Hack-A-Tone", "CodeClash"],
    summary:
      "The later AdvoTalk service uses Redis to coordinate hosted instances. " +
      work[1].decision,
    url: sources[1],
  },
  ...builds.map((b) => ({
    name: b.name,
    skills: b.skills,
    summary: b.summary,
    url: b.url,
  })),
  {
    name: "Raahi",
    skills: ["Industrial Ideathon", "Shipment pooling"],
    summary: awards[2].desc,
    url: awards[2].url,
  },
];
export const terms = [
  ...new Set([
    ...network.map((n) => n.name),
    ...network.flatMap((n) => n.skills),
  ]),
];
export function neighborhood(term: string) {
  const outgoing = network.find((n) => n.name === term)?.skills ?? [];
  const incoming = network
    .filter((n) => n.skills.includes(term))
    .map((n) => n.name);
  return [term, ...new Set([...incoming, ...outgoing])];
}
export const topics = [
  "Redis",
  "DevSnap",
  "LegalSetu",
  "Internship",
  "Hackathons",
  "GitHub",
  "1,200 DSA",
];
export function answer(query: string) {
  const q = query
    .toLowerCase()
    .replace(/dev snap/g, "devsnap")
    .replace(/legal setu/g, "legalsetu");
  const exact = [...terms]
    .sort((a, b) => b.length - a.length)
    .find((t) => q.includes(t.toLowerCase()));
  const node = network.find((n) => n.name === exact);
  if (/dsa|1,?200|leet.?code/.test(q))
    return {
      title: trophies[5].name,
      text: trophies[5].desc,
      url: trophies[5].url,
    };
  if (/redis/.test(q))
    return {
      title: "Redis",
      text: "At GydeXP I kept the context of a hotel email thread in Redis. In the later LegalSetu repository, the hosted AdvoTalk service uses Redis across instances.",
      url:
        sources[1] +
        "/blob/35cec8625859e437950ab8c5760626533e33f1d9/server/src/services/advoTalkRedis.js",
    };
  if (node && !/award|winner|hackathon/.test(q))
    return { title: node.name, text: node.summary, url: node.url };
  if (exact && !node)
    return {
      title: exact,
      text:
        exact +
        " connects to " +
        neighborhood(exact).slice(1).join(", ") +
        ". " +
        network.find((n) => n.skills.includes(exact))!.summary,
      url: network.find((n) => n.skills.includes(exact))!.url,
    };
  if (/contact|linkedin/.test(q))
    return {
      title: profile.name,
      text: "Connect with me on LinkedIn or explore the repositories on GitHub.",
      url: profile.linkedin,
    };
  return (
    lookup(q) || {
      title: "No matching source",
      text: "Try a project, a technology, or one of the indexed topics.",
      url: "/recruiter",
    }
  );
}
