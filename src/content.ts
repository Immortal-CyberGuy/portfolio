export const profile = {
  name: "Shubham Garg",
  github: "https://github.com/Immortal-CyberGuy",
  linkedin: "https://www.linkedin.com/in/real-shubham-garg/",
  leetcode: "https://leetcode.com/u/gargshubham2411/",
  intro:
    "I build backend services and AI tools. At GydeXP, I worked on how hotels handle guest emails, reservations and payments.",
  role: "SDE Intern",
  company: "GydeXP",
  dates: "Aug 2025 — Mar 2026",
  education:
    "B.Tech in Computer Science and Engineering (IoT), Netaji Subhas University of Technology",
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
      "I built voice input and playback, localized the interface with Indic fonts, and used Gemini Vision to extract and summarize clauses. I also worked on PDF form filling and advocate consultations.",
    problem:
      "Reading an unfamiliar form and working out which field needs an answer are separate problems. People should be able to ask about the document in a language they use.",
    decision:
      "Gemini Vision interprets the clause. The app can show the proposed value alongside the text so a reader can check it before pdf-lib writes to the form. I also integrated Google Maps to help people find advocates, courts and legal aid nearby.",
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
    title: "From a guest’s email to a reservation",
    summary:
      "I built a hotel email agent and designed the backend for a property management system serving guests, staff, hotels and chains.",
    contribution:
      "I built an AI email agent that kept track of guest conversations, qualified booking leads, drafted replies and scheduled follow-ups. When confidence was low, it handed the thread to hotel staff.",
    problem:
      "“Can we keep it until Friday?” makes sense to the guest who wrote it. To answer, the hotel needs the room from the earlier thread, its rules for extending a stay and the actual reservation.",
    decision:
      "I kept conversation history in Redis and used retrieval-augmented generation (RAG) to find relevant hotel policies. I connected the agent to the property management system (PMS) and customer relationship management (CRM) APIs for reservation and guest records.",
    outcome:
      "I also designed multi-tenant services for reservations, payments and guest communications in Node.js, Express and TypeScript. I used Sequelize with PostgreSQL and scoped access by property and role using JWTs.",
    steps: ["Read the thread", "Check the booking", "Draft or escalate"],
    detail: [
      "Use the earlier messages in Redis to resolve which room the guest means by “it.”",
      "Retrieve the hotel’s extension policy and check the guest and reservation records for the current stay.",
      "Draft a reply with the available rate. If the new checkout date is unclear, send the case to staff for review.",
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
      "Azure Blob Storage",
      "Razorpay",
      "JWT",
      "Twilio WhatsApp",
      "Nodemailer",
    ],
    links: [
      ["Internship summary", "/resume#experience"],
      ["LinkedIn profile", profile.linkedin],
    ],
  },
];
export const summerLink =
  "https://www.linkedin.com/feed/update/urn:li:activity:7360349860316803072/";
export const summer = [
  {
    name: "CodeClash 2.0",
    date: "28 June 2025",
    place: "Special jury award",
    desc: "After online qualifying rounds, we presented LegalSetu at Google’s Gurugram office. The judges created a special category for our team, and judge Nikhil Jha mentored us during the event.",
  },
  {
    name: "AlgoVerse",
    date: "1–19 July 2025",
    place: "Fifth place",
    desc: "We started a new project for HackWithIndia–IGDTUW’s hybrid competition. The final round took place at Microsoft’s campus and lasted eight hours.",
  },
  {
    name: "Hack-A-Tone",
    date: "July 2025",
    place: "First place",
    desc: "In a 72-hour online sprint run by GydeXP and ARIES at IIT Delhi, our team CodeBlooded built a voice-first legal assistant for people who need help in their own language.",
  },
];
export const awards = [
  {
    year: "2026",
    name: "Adobe Express Add-ons for Enterprise Hackathon",
    place: "Winner · Most Valuable for Developers",
    desc: "At NSUT’s 24-hour finale, our four-person team built DevSnap. Developers could inspect an Adobe Express design and export shared styles and assets instead of matching them by eye.",
    url: work[0].links[1][1],
  },
  {
    year: "2025",
    name: "Hack-A-Tone · IIT Delhi",
    place: "First place",
    desc: summer[2].desc,
    url: summerLink,
  },
  {
    year: "2025",
    name: "Industrial Ideathon · Government of NCT of Delhi",
    place: "Second runner-up · Problem Statement 1",
    desc: "Our team, BharatVeer, built Raahi to help small businesses share truck space. We matched shipments by route, weight and volume. We placed third among 174 teams in our track. The event had 652 registered teams.",
    url: "https://www.linkedin.com/posts/real-shubham-garg_industrialideathon2025-innovation-winners-activity-7364955560972120064-2CI9",
  },
  ...summer.slice(0, 2).map((event) => ({
    name: event.name,
    year: "2025",
    place: event.place,
    desc: event.desc,
    url: summerLink,
  })),
];
export const builds = [
  {
    name: "PatchWitness",
    tag: "Innodata AI Hackathon · Team Maggi",
    summary:
      "When an AI coding agent’s patch fails, how can a reviewer reproduce it? PatchWitness turns a clean checkout of Click into five coding tasks, each with a specification, a reference patch and a verifier. Reviewers can replay the failing input.",
    repo: "patchwitness-coding-task-factory",
    skills: ["Python", "Harbor"],
    keys: "patchwitness innodata verifier maggi agent evaluation coding click",
  },
  {
    name: "HunarSetu",
    tag: "Voice-first training",
    summary:
      "Workshop owners turn a demonstration into a lesson. A worker can ask for a step in Hindi or Indian English. IndexedDB records the last instruction heard separately from the last task completed, so a customer interruption doesn’t erase progress.",
    repo: "HunarSetu",
    skills: ["FastAPI", "WebSockets", "IndexedDB"],
    keys: "hunarsetu workshop training hindi voice lessons fastapi indexeddb",
  },
  {
    name: "StayWild",
    tag: "Travel and accommodation",
    summary:
      "A group can plan a trip and reserve a stay in rupees. The guest can return to an unpaid booking, while the host manages availability and upcoming arrivals for each property.",
    repo: "StayWild",
    skills: ["JavaScript", "MongoDB"],
    keys: "staywild travel group trip accommodation",
  },
  {
    name: "SmartDialer",
    tag: "Telecom simulation",
    summary:
      "A Python prototype compares progressive and predictive dialing against two simulated providers. Separate state machines track agents and calls, with a safety controller governing when another call can start.",
    repo: "tech_todo",
    skills: ["Python"],
    keys: "smartdialer dialer telecom pacing simulation",
  },
  {
    name: "TarkSkript",
    tag: "Programming in Sanskrit",
    summary:
      "An editor for writing algorithms with Sanskrit keywords. It offers a terminal-style result, debugging feedback and translation in both directions between TarkSkript and JavaScript.",
    repo: "TarkSkript",
    skills: ["JavaScript"],
    keys: "tarkskript sanskrit algorithms translation",
  },
].map((p) => ({ ...p, url: profile.github + "/" + p.repo }));
export const background =
  "I’m a fourth-year computer science student at NSUT in Delhi, specializing in the Internet of Things. I use Java for algorithms and TypeScript and Python to build software.";
export const internship =
  "I was an SDE intern at GydeXP from August 2025 to March 2026. I built a hotel email agent with Redis, retrieval and human escalation, and designed a multi-tenant backend for reservations, payments and guest communication.";
export const summerSummary =
  "Ansh Sharma, Srishti Ahuja and I took on three hackathons in summer 2025. We earned a special jury award at CodeClash 2.0, finished fifth at AlgoVerse and won Hack-A-Tone as Team CodeBlooded.";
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
  const normalized = question
    .toLowerCase()
    .replace(/gyde\s*xp/g, "gydexp")
    .replace(/hack[ -]?a[ -]?tone/g, "hackatone")
    .replace(/code clash/g, "codeclash")
    .replace(/algo verse/g, "algoverse");
  const words: string[] = normalized.match(/[a-z0-9]+/g) ?? [];
  const event = summer.find((_, i) =>
    [["codeclash"], ["algoverse"], ["hackatone", "codeblooded"]][i].some((s) =>
      words.includes(s),
    ),
  );
  if (event)
    return {
      title: event.name,
      text: event.date + " · " + event.place + ". " + event.desc,
      url: summerLink,
    };
  if (/\b(summer|three hackathons|3 hackathons|series)\b/.test(normalized))
    return {
      title: "Summer 2025",
      text: summerSummary,
      url: "/recruiter#summer2025",
    };
  if (/\b(raahi|bharatveer|industrial|ideathon)\b/.test(normalized))
    return {
      title: "Industrial Ideathon",
      text: awards[2].desc,
      url: awards[2].url,
    };
  const code = builds.find((p) => words.includes(p.name.toLowerCase()));
  if (code) return { title: code.name, text: code.summary, url: code.url };
  if (
    /\b(pms|multi-tenant|razorpay|payments?|jwt|rbac|sequelize|tenant|properties)\b/.test(
      normalized,
    )
  )
    return {
      title: "GydeXP · Property platform",
      text:
        work[2].outcome +
        " Razorpay handled payments and Socket.IO carried live updates.",
      url: work[2].path + "#property",
    };
  if (/\b(email|redis|rag|escalation|llm|crm|follow-ups?)\b/.test(normalized))
    return {
      title: "GydeXP · Email agent",
      text: work[2].decision + " Low-confidence replies went to staff.",
      url: work[2].path + "#email",
    };
  if (/\b(internship|intern|gydexp|employment|experience)\b/.test(normalized))
    return { title: "GydeXP", text: internship, url: work[2].path };
  if (/\b(github|repositories|open source)\b/.test(normalized))
    return {
      title: "GitHub projects",
      text:
        "Explore " +
        builds.map((p) => p.name).join(", ") +
        " and their source repositories.",
      url: "/recruiter#github",
    };
  if (/\b(devcomm|dhirah|societies|languages spoken|speak)\b/.test(normalized))
    return {
      title: "NSUT and languages",
      text: "My LinkedIn profile lists DevComm and Dhirah, the spiritual society at NSUT. I speak Hindi and English and have elementary proficiency in French.",
      url: profile.linkedin,
    };
  const matches = [
    ...builds.map((p) => ({
      title: p.name,
      text: p.summary,
      url: p.url,
      keys: p.keys,
    })),
    {
      title: "Awards",
      text: "My teams won Adobe Express’s developer category and Hack-A-Tone. We also earned a special jury award at CodeClash, fifth at AlgoVerse and third in our Industrial Ideathon track.",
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
      text: i === 2 ? internship : p.summary + " " + p.contribution,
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
