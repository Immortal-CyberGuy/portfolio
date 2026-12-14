export const profile = {
  name: "Shubham Garg",
  github: "https://github.com/Immortal-CyberGuy",
  linkedin: "https://www.linkedin.com/in/real-shubham-garg/",
  leetcode: "https://leetcode.com/u/gargshubham2411/",
  intro:
    "I build developer tools, AI workflows for hospitality, and multilingual web applications.",
  role: "SDE Intern",
  company: "GydeXP",
  dates: "Aug 2025 — Mar 2026",
  education: "B.Tech, Netaji Subhas University of Technology",
  period: "2023 — 2027 (expected)",
};
export type Project = {
  id: string;
  path: string;
  name: string;
  kind: string;
  title: string;
  summary: string;
  contribution: string;
  problem: string;
  decision: string;
  outcome: string;
  steps: [string, string, string];
  detail: [string, string, string];
  skills: string[];
  links: [string, string][];
  year: string;
};
export const work: Project[] = [
  {
    id: "devsnap",
    path: "/work/devsnap",
    name: "DevSnap",
    kind: "Developer tooling",
    year: "2026",
    title: "From a design to reusable styles",
    summary:
      "An Adobe Express add-on that turns a design into color values, type specifications and downloadable assets.",
    contribution:
      "I worked on automated design handoff as part of a four-person team. We built the add-on during a 24-hour hackathon at NSUT.",
    problem:
      "A screenshot tells a developer how the layout looks. It leaves them guessing whether two almost identical colors are the same, or which font size the designer used.",
    decision:
      "We separated the React panel from document access. The sandbox reads the design tree and sends structured properties back to the panel. Grouping repeated values makes the export easier to reuse, but adds work before the first preview. Batch exports also have to leave the panel responsive.",
    outcome:
      "Our team won Most Valuable for Developers at the Adobe Express Add-ons for Enterprise Hackathon in January 2026.",
    steps: ["Design layers", "Document sandbox", "Style export"],
    detail: [
      "Select an element to examine its type, bounds and fill.",
      "Read design nodes through the Adobe Express Document API. Group matching properties across layers.",
      "Turn shared values into CSS variables or a Tailwind configuration. Package resized assets for download.",
    ],
    skills: ["React", "TypeScript", "Adobe Express SDK", "Canvas", "JSZip"],
    links: [
      ["Team submission", "https://devpost.com/software/devsnap"],
      [
        "Adobe award recap",
        "https://blog.developer.adobe.com/en/publish/2026/02/inside-the-24-hour-adobe-express-add-ons-for-enterprise-hackathon",
      ],
    ],
  },
  {
    id: "legalsetu",
    path: "/work/legalsetu",
    name: "LegalSetu",
    kind: "Multilingual platform",
    year: "2025–26",
    title: "Reading a document in your language",
    summary:
      "A multilingual legal assistance platform for understanding documents, filling forms and connecting with advocates.",
    contribution:
      "I worked on voice input and playback, localized interfaces, document analysis and PDF form filling. My work also included real-time consultations and map-based discovery.",
    problem:
      "Reading an unfamiliar form and working out which field needs an answer are separate problems. People should be able to ask about the document in a language they use.",
    decision:
      "The system separates interpreting text from placing a value in a PDF. Model-assisted extraction helps explain clauses. A PDF library handles the actual field. Each step needs its own checks, especially for Indic fonts and speech support.",
    outcome:
      "The July 2025 project covered documents and forms. A later edition in November 2026 includes AdvoTalk consultation rooms, voice calls and a local sample workflow.",
    steps: ["Document", "Explanation", "Form field"],
    detail: [
      "Read a sample clause and identify the relevant term.",
      "Localize the label. Speech and document language options depend on the feature.",
      "Show the extracted value beside its destination for review before filling the PDF.",
    ],
    skills: [
      "React",
      "TypeScript",
      "Express",
      "Gemini",
      "pdf-lib",
      "Socket.IO",
      "MySQL",
    ],
    links: [
      ["Original source", "https://github.com/Immortal-CyberGuy/legalsetu"],
      ["Later edition", "https://github.com/Immortal-CyberGuy/LEGALETU"],
      [
        "AdvoTalk source",
        "https://github.com/Immortal-CyberGuy/LEGALETU/blob/35cec8625859e437950ab8c5760626533e33f1d9/server/src/services/advoTalkSocket.js",
      ],
    ],
  },
  {
    id: "gydexp",
    path: "/experience/gydexp",
    name: "GydeXP",
    kind: "Hospitality systems",
    year: "2025–26",
    title: "Handling a guest request across systems",
    summary:
      "An AI email agent and a multi-tenant property management system for hotel operations.",
    contribution:
      "As an SDE intern I built email workflows for reservations, lead qualification and follow-ups. I also designed backend services for guests, staff, hotels and chains.",
    problem:
      "A returning guest may ask to change a reservation without repeating the original details. The team needs both the past conversation and current property information to respond.",
    decision:
      "Redis-backed conversation memory preserves context across replies. Retrieval supplies relevant property knowledge, while PMS and CRM integrations supply operational details. Confidence-based escalation gives staff a way to handle uncertainty.",
    outcome:
      "The work covered draft generation, follow-up orchestration and human escalation. On the property platform I built role-aware reservation, payment and communication workflows with real-time updates.",
    steps: ["Guest email", "Context and retrieval", "Draft or review"],
    detail: [
      "A guest replies to an existing conversation about a stay.",
      "Combine information from the thread with relevant knowledge and reservation records.",
      "Prepare a response when details are clear. Route uncertain cases to hotel staff.",
    ],
    skills: [
      "Node.js",
      "TypeScript",
      "Express",
      "PostgreSQL",
      "Redis",
      "RAG",
      "Socket.IO",
      "Sequelize",
      "Azure",
    ],
    links: [["Internship summary", "/resume#experience"]],
  },
];
export const awards = [
  {
    year: "2026",
    name: "Adobe Express Add-ons for Enterprise Hackathon",
    place: "Winner · Most Valuable for Developers",
    desc: "Our four-person team built DevSnap to automate design handoff.",
    url: work[0].links[1][1],
  },
  {
    year: "2025",
    name: "Hack-A-Tone · IIT Delhi",
    place: "First place",
    desc: "Our team built a multilingual legal assistance platform.",
    url: "",
  },
  {
    year: "2025",
    name: "Industrial Ideathon · Government of NCT of Delhi",
    place: "Second runner-up · Problem Statement 1",
    desc: "Team BharatVeer proposed shipment pooling and route optimization for small businesses.",
    url: "https://www.linkedin.com/posts/real-shubham-garg_industrialideathon2025-innovation-winners-activity-7364955560972120064-2CI9",
  },
];
export const pages = [
  "/",
  "/recruiter",
  "/resume",
  ...work.map((p) => p.path),
  "/404",
];
export function cleanPath(path: string) {
  return path.replace(/\/+$/, "") || "/";
}
export function lookup(question: string) {
  const words = question.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const matches = [
    {
      title: "Awards",
      text: awards.map((a) => a.name + " · " + a.place).join(". "),
      url: "/recruiter#awards",
      keys: "award awards hackathons hackathon won winner recognition victories",
    },
    {
      title: "Technical skills",
      text: "I use TypeScript across these projects, from React tools to Node.js services with PostgreSQL and Redis.",
      url: "/recruiter#skills",
      keys: "technologies skill skills stack technical strongest languages",
    },
    {
      title: "Education",
      text: profile.education + " · " + profile.period,
      url: "/recruiter#education",
      keys: "college education degree graduation university nsut",
    },
    ...work.map((p, i) => ({
      title: p.name,
      text: i === 2 ? p.decision : p.summary + " " + p.contribution,
      url: p.path,
      keys: [
        [
          "adobe design devsnap handoff",
          "legalsetu legal documents voice",
          "email ai agent internship intern backend property hotel redis gydexp",
        ][i],
        ...p.skills,
      ]
        .join(" ")
        .toLowerCase(),
    })),
    {
      title: "Selected work",
      text: work.map((p) => p.name + " — " + p.summary).join(" "),
      url: "/recruiter#work",
      keys: "projects work portfolio built",
    },
  ];
  return matches
    .map((m) => ({
      ...m,
      count: words.filter((w) => m.keys.split(/[^a-z0-9]+/).includes(w)).length,
    }))
    .filter((m) => m.count)
    .sort((a, b) => b.count - a.count)[0];
}
