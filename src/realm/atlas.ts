import { awards, work, summer, summerLink, summerSummary } from "../content";
export type Entry = {
  name: string;
  heading: string;
  description: string;
  more?: string;
  source?: string;
  route?: string;
  labels?: string[];
  photo?: [string, string];
  routeLabel?: string;
  facts?: string[];
};
export type Chapter = {
  id: string;
  title: string;
  aspect: string;
  action: string;
  items: Entry[];
};
const hunar =
  "https://github.com/Immortal-CyberGuy/HunarSetu/tree/94011db77e5960cd90190b7917fb0901eefc4fae";
export const atlas: Chapter[] = [
  {
    id: "forge",
    title: "The Forge of Creation",
    aspect: "Projects",
    action: "Inspect artifact",
    items: [
      ...work.slice(0, 2).map((p) => ({
        name: p.name,
        heading: p.title,
        description: p.summary,
        more: p.contribution,
        source: p.links[0][1],
        route: p.path,
        facts: p.steps.map((step, i) => step + " — " + p.detail[i]),
      })),
      {
        name: "HunarSetu",
        heading: "Teaching by voice and practice",
        description:
          "A workshop training tool. An owner records a task or imports a tutorial, then reviews the steps that a worker can follow by voice.",
        more: "Hearing an instruction and finishing a task are different events. The app tracks them separately so a worker can resume after an interruption.",
        source: hunar,
        route: "/recruiter#github",
        routeLabel: "More projects",
        facts: [
          "Capture — Owners break down workshop tasks into steps for review.",
          "Listen — The FastAPI server supports speech commands through WebSockets, with Hindi and Indian English models.",
          "Practice — Attempts are saved in IndexedDB. Played steps stay distinct from confirmed progress.",
        ],
      },
    ],
  },
  {
    id: "conquests",
    title: "The Chamber of Conquests",
    aspect: "Recognition",
    action: "Read inscription",
    items: [
      {
        name: "Adobe Express",
        heading: awards[0].place,
        description:
          "January 2026 · Adobe Express Add-ons for Enterprise Hackathon",
        more: awards[0].desc,
        source: awards[0].url,
        route: work[0].path,
      },
      {
        name: "Summer 2025",
        heading: "Three hackathons in one summer",
        description: summerSummary,
        facts: summer.map((e) => e.date + " · " + e.place + " — " + e.desc),
        labels: summer.map((e) => e.name),
        photo: [
          "/events/summer-team.jpg",
          "Ansh Sharma, Srishti Ahuja and Shubham Garg at a competition.",
        ],
        route: "/recruiter#summer2025",
        routeLabel: "Full story",
        source: summerLink,
      },
      {
        name: "Industrial Ideathon",
        heading: "Raahi · Second runner-up",
        description: awards[2].desc,
        photo: [
          "/events/ceremony.jpg",
          "Team BharatVeer receives its award for Problem Statement 1.",
        ],
        source: awards[2].url,
        route: "/recruiter#awards",
        routeLabel: "Event photos",
      },
    ],
  },
  {
    id: "nexus",
    title: "The Nexus",
    aspect: "GydeXP · SDE Intern",
    action: "Trace the system",
    items: [
      [
        "Guest request",
        "Hotel email agent",
        "I built an AI agent for reservations and guest service. It handled email threads, qualified leads and scheduled follow-ups.",
        "A guest writes “Can we keep it until Friday?” Follow the thread through memory, retrieval and review.",
      ],
      [
        "Memory",
        "Redis conversation memory",
        "I used Redis to preserve context between replies. A guest could refer to their room without restating the details in every email.",
        "In the example, an earlier message tells the agent that “it” means the twin room.",
      ],
      [
        "Retrieval",
        "Hotel policy and booking records",
        "I used retrieval-augmented generation to find the hotel’s policies. The agent also queried the property and customer management APIs for reservation and guest records.",
        "For a longer stay, the agent needs both the extension policy and current room availability.",
      ],
      [
        "Decision",
        "Draft a reply or involve staff",
        "I connected response generation to a confidence check. The agent could draft a reply and coordinate follow-ups, or hand an uncertain request to a person.",
        "Try removing the checkout date in the demo to see the decision change.",
      ],
      [
        "Operations",
        "Multi-tenant property platform",
        "I designed reservation, payment and guest services in Node.js, Express and TypeScript, with Sequelize and PostgreSQL.",
        "JWT-based permissions scoped access for guests, staff, hotels and chains. Try changing hotels in the booking demo.",
      ],
      [
        "Live updates",
        "Payments and guest messages",
        "I connected Razorpay for payments and Socket.IO for live updates on the hotel platform. I also integrated Twilio WhatsApp, Nodemailer and Azure Blob Storage.",
        "Try sending a reminder as hotel staff, then switch to the guest to pay a simulated deposit.",
      ],
    ].map(([name, heading, description, more], i) => ({
      name,
      heading,
      description,
      more,
      route: work[2].path,
      source: work[2].path + (i < 4 ? "#demo" : "#deposits"),
      routeLabel: "Internship",
    })),
  },
  {
    id: "codex",
    title: "The Celestial Codex",
    aspect: "Skills in practice",
    action: "Read constellation",
    items: [
      [
        "React",
        "DevSnap · LegalSetu",
        "Design handoff and multilingual interfaces. The DevSnap panel presents the specifications extracted from an Adobe Express document.",
        0,
      ],
      [
        "TypeScript",
        "GydeXP · DevSnap · LegalSetu",
        "From the hotel reservation backend to the client interfaces of both projects, TypeScript connects the work.",
        2,
      ],
      [
        "PostgreSQL",
        "GydeXP",
        "Multi-tenant hospitality workflows use PostgreSQL through Sequelize for role-aware guest and hotel operations.",
        2,
      ],
      [
        "Redis",
        "GydeXP",
        "The email agent uses Redis to recall conversation context across replies to a hotel guest.",
        2,
      ],
      [
        "Socket.IO",
        "LegalSetu · GydeXP",
        "Consultation rooms and typing events appear in the later LegalSetu edition. The property platform uses real-time updates.",
        1,
      ],
      [
        "PDF tools",
        "LegalSetu",
        "Model-assisted clause extraction and pdf-lib field placement solve two parts of the same document workflow.",
        1,
      ],
      [
        "FastAPI",
        "HunarSetu",
        "A WebSocket command channel handles speech input for a voice-first workshop lesson.",
        3,
      ],
    ].map(([name, heading, description, i]) => ({
      name: String(name),
      heading: String(heading),
      description: String(description),
      route: work[Number(i)]?.path,
      source: i === 3 ? hunar : undefined,
    })),
  },
  {
    id: "oracle",
    title: "The Oracle",
    aspect: "Portfolio knowledge",
    action: "Ask the Oracle",
    items: [
      {
        name: "",
        heading: "Ask the Oracle",
        description:
          "Search Shubham’s work, skills and achievements. Answers come from this portfolio.",
      },
    ],
  },
  {
    id: "horizon",
    title: "The Final Horizon",
    aspect: "Contact",
    action: "",
    items: [],
  },
];
export function cycle(n: number, count: number) {
  return ((n % count) + count) % count;
}
export const numeral = ["II", "III", "IV", "V", "VI", "VII"];
