import type { StaticImageData } from "next/image";
import driftcode from "./pictures/driftcode.png";
import iayos from "./pictures/iayos.avif";
import medbuddy from "./pictures/medbuddy.png";
import pondo from "./pictures/pondo.png";

export type CaseStudy = {
  slug: string;
  title: string;
  status: "ACTIVE" | "WIP" | "DISCONTINUED";
  category: string;
  role?: string;
  picture?: StaticImageData;
  summary: string;
  problem: string;
  decisions: { title: string; chose: string; rejected?: string; why: string }[];
  architecture?: string;
  ops?: string;
  reflections?: string;
  liveUrl?: string;
  repoUrl?: string;
  stack: string[];
  createdAt: string;
  updatedAt: string;
};

export type Experience = {
  company: string;
  role: string;
  location?: string;
  description: string;
  outcomes?: string;
  stack: string[];
  startDate: string;
  endDate?: string;
  testimonials: { quote: string; authorName: string; authorRole?: string }[];
};

export type OtherProject = {
  title: string;
  category: string;
  description: string;
  technologies: string[];
  githubLink?: string;
  liveLink?: string;
};

export type Certificate = { title: string; issuer: string; level?: string; date?: string };
export type Badge = { title: string; issuer: string; picture: StaticImageData; badgeUrl: string };

export const caseStudies: CaseStudy[] = [
  {
    slug: "pondo",
    title: "Pondo",
    status: "ACTIVE",
    category: "Software Engineering",
    role: "Solo · design, build, operate",
    picture: pondo,
    summary: "Pondo (Filipino for “fund”) answers one question every time income, allowance, or bonuses come: did the money land where the plan said? A single-user money tracker for your savings, built as a dynamic webpage allowing access to any device designed for easy tracking and distribution of savings fund.",
    problem: "On random days I find myself wondering \"where the hell did my money go?\" So I looked for financial apps online, scrolled through pages of budget tracking apps and... nothing. None of the current apps did exactly what I needed. Some covered only half my financial plan, some put simple features behind a paywall. Are we serious? So I decided to build Pondo, whose full purpose is to solve a personal issue.\n\nWorking freelance had me overwhelmed with how to process everything. Pondo keeps everything linear and predictable every time a paycheck comes.",
    decisions: [],
    stack: ["FastAPI", "PostgreSQL", "SQLAlchemy 2", "htmx", "Docker", "Cloudflare Tunnel", "n8n"],
    createdAt: "2026-09-03T11:43:09.127Z",
    updatedAt: "2026-12-24T00:00:00.000Z",
  },
  {
    slug: "driftcode",
    title: "DriftCode",
    status: "ACTIVE",
    category: "Software Engineering",
    role: "Solo · Android client, self-hosted server",
    picture: driftcode,
    summary: "A self-hostable mobile client for opencode. Connect your own server over Cloudflare Tunnel, browse your GitHub repos, and run streaming agentic coding sessions with tool calls and file edits from your phone. 75+ AI providers, no shared backend, no subscription.",
    problem: "Agentic coding tools like opencode live in a terminal on a machine you are sitting at. Step away and there is no way to check on a session, answer a prompt, or push a small fix without a laptop.\n\nThe hosted alternatives solve reach by putting your repositories and provider keys on someone else's backend. DriftCode keeps the server yours and only moves the screen to the phone.",
    decisions: [
      {
        title: "Your server, not a shared backend",
        chose: "The app connects to an opencode server you run; repos, keys, and sessions never leave it.",
        rejected: "A hosted relay that proxies sessions for every user.",
        why: "Everything is Self-Hosted, you own the infrastructure.",
      },
    ],
    liveUrl: "https://driftcode.vancornelio.dev",
    repoUrl: "https://github.com/Banyel3/driftcode",
    stack: ["Android", "Node.js", "opencode", "Cloudflare Tunnel", "GitHub API"],
    createdAt: "2026-09-03T13:26:22.409Z",
    updatedAt: "2026-09-04T08:38:26.556Z",
  },
  {
    slug: "medbuddy",
    title: "MedBuddy",
    status: "WIP",
    category: "Software Engineering",
    picture: medbuddy,
    summary: "Medication adherence app with on-device AI verification. Flutter + Riverpod + Supabase; Google ML Kit face detection and TFLite verify a dose offline, with local notifications and background scheduling for reminders.",
    problem: "Medication adherence fails quietly. Reminders get dismissed, and nobody, including the patient, knows for sure whether the dose was taken.\n\nMedBuddy turns the reminder into a short verification with the phone camera, works without a signal, and keeps the schedule running when the app is closed.",
    decisions: [
      {
        title: "Verify on device",
        chose: "Google ML Kit face detection plus a TFLite model running on the phone.",
        rejected: "Uploading frames to a cloud inference endpoint.",
        why: "Health data stays on the device, verification works offline, and there is no per-call inference bill.",
      },
      {
        title: "Background scheduling",
        chose: "Workmanager tasks and local notifications drive the reminder schedule.",
        rejected: "Server push as the only reminder channel.",
        why: "Reminders must fire on time with no connectivity; the server is a sync target, not the clock.",
      },
    ],
    liveUrl: "https://med-buddy-psi.vercel.app",
    repoUrl: "https://github.com/Banyel3/med-buddy",
    stack: ["Flutter", "Dart", "Riverpod", "Supabase", "Google ML Kit", "TFLite"],
    createdAt: "2026-09-03T13:26:23.448Z",
    updatedAt: "2026-09-03T13:26:23.448Z",
  },
  {
    slug: "iayos",
    title: "iAyos",
    status: "DISCONTINUED",
    category: "Software Engineering",
    picture: iayos,
    summary: "The marketplace for everyday help: a platform connecting customers with blue-collar service providers. Django API behind a Next.js web app and a React Native client, PayMongo for payments, Resend for email, deployed on DigitalOcean. Built as academic work and discontinued after the course ended.",
    problem: "Finding a reliable electrician, plumber, or cleaner in the Philippines still runs on word of mouth and Facebook groups. Customers have no way to compare, book, and pay in one place, and providers have no professional presence.\n\niAyos needed a booking flow, payments that work with local rails, notifications, and both a web and a mobile surface on one backend.",
    decisions: [],
    stack: ["Django", "PostgreSQL", "Next.js", "React Native", "PayMongo", "Resend", "DigitalOcean"],
    createdAt: "2026-09-03T13:26:22.971Z",
    updatedAt: "2026-12-24T00:00:00.000Z",
  },
];

export const thesis = {
  lede: "An election that keeps every vote secret, turns forged ballots away and lets anyone check the count. Cast a vote, try to cheat, then turn any three keys.",
  caption:
    "Each vote is sealed before it leaves the phone, checked six ways and written to three copies of the same ledger. The sealed votes are added up without opening any, so only the total is ever opened.",
  source: "A simplified drawing. Its numbers come from a recorded test election with 1,000 made-up voters.",
  title: "BalotaChain on the Saksi Framework",
  subtitle: "End-to-End Verifiable Elections on Permissioned Blockchain Using Synthetic Election Data",
  credit:
    "Undergraduate thesis in computer science at Western Mindanao State University, December 2026, by a team of three. I built the software.",
  outline: [
    {
      heading: "The question",
      text: "Philippine elections are counted by machine, and voters have no mathematical way to check the result. Could a system that gives them one cope with a whole region?",
    },
    {
      heading: "What I built",
      text: "Saksi, a cryptography library in Rust, and BalotaChain, the election system on top of it, running on Hyperledger Fabric.",
    },
    {
      heading: "How we tested it",
      text: "Made-up elections from 1,000 to 3,524,078 voters. The largest matches the registered voters of the Zamboanga Peninsula, Basilan, Sulu and Tawi-Tawi.",
    },
    {
      heading: "What we found",
      text: "Every count came out exact, with up to 10,572,234 sealed ballots in one election. All eight staged attacks were refused or caught in every run. When we shut the whole network down mid-election, it was ready within 11 seconds of restarting, with no vote lost or counted twice.",
    },
    {
      heading: "What it doesn't show",
      text: "The voters were made up and each election ran on a single machine. Two attacks from a second round got through on the version we tested. This is not proof that the system is ready for a real election.",
    },
  ],
  stack: ["Rust", "Go", "Hyperledger Fabric", "React", "WebAssembly", "Docker"],
};

export const otherProjects: OtherProject[] = [];

export const experiences: Experience[] = [
  {
    company: "Tru Creative Agency",
    role: "Lead Full Stack Developer",
    location: "Remote",
    description: "Brought on for one project; now the sole developer across six client and internal projects, from internal analytics tools to customer-facing systems.\n\nOwn architecture and technical decisions end-to-end and align project priorities directly with the Creative Director.",
    stack: [],
    startDate: "2026-06-01T00:00:00.000Z",
    testimonials: [],
  },
  {
    company: "Ecoink Digital",
    role: "Full Stack Developer",
    location: "Remote",
    description: "Design and build client systems from spec, then maintain and improve them in production.",
    stack: [],
    startDate: "2026-05-01T00:00:00.000Z",
    testimonials: [],
  },
  {
    company: "Ecoink Digital",
    role: "AI Automation Developer",
    location: "Remote",
    description: "Built client automations on make.com to spec, increasingly extending into full-stack development.",
    stack: ["make.com"],
    startDate: "2025-12-01T00:00:00.000Z",
    endDate: "2026-05-01T00:00:00.000Z",
    testimonials: [],
  },
  {
    company: "Framesports",
    role: "Full-Stack Developer",
    location: "Remote",
    description: "Worked directly with the CTO and CEO on a live sports video analysis platform. Shipped 50+ PRs at an 82% close rate across Ruby on Rails and React, navigating an unfamiliar production codebase and delivering features end-to-end under a tight contract window.",
    stack: [],
    startDate: "2026-04-01T00:00:00.000Z",
    endDate: "2026-05-01T00:00:00.000Z",
    testimonials: [
      {
        quote: "In the period that we worked with Vaniel, he became a highly valuable member of our team. His technical abilities spoke for themselves, but what I really valued most was his attention to detail and accountability to ensure tasks got finished. I'd highly recommend them to any team looking for a skilled developer.",
        authorName: "Lachlan McGrigor",
        authorRole: "Chief Executive Officer",
      },
      {
        quote: "Vaniel showed particular strength in problem-solving and ownership. He took on tasks independently, asked the right questions when context was needed, and followed through to completion without prompting. His capacity to sustain a high workload while maintaining quality output was especially notable.",
        authorName: "Ori Marash",
        authorRole: "Chief Technology Officer",
      },
    ],
  },
  {
    company: "FishPilot Pro",
    role: "Junior Full-Stack Developer",
    location: "Remote",
    description: "Developed an e-commerce storefront for Fishpilot services, enabling customers to browse, purchase, and manage service orders directly on their platform.",
    stack: [],
    startDate: "2025-12-01T00:00:00.000Z",
    endDate: "2026-01-01T00:00:00.000Z",
    testimonials: [],
  },
  {
    company: "Locl",
    role: "API Integration Specialist",
    location: "Remote",
    description: "Implemented a Django microservice for their existing platform, reducing its dependency on a third-party service.",
    stack: [],
    startDate: "2025-11-01T00:00:00.000Z",
    endDate: "2026-04-01T00:00:00.000Z",
    testimonials: [],
  },
];

export const skills: Record<string, string[]> = {
  "AI & LLM Engineering": ["AI-Assisted Workflows", "LLM Integration", "Prompt Engineering"],
  "Backend & APIs": ["Django", "FastAPI", "Node.js", "Python", "REST API Design", "TypeScript", "Websocket / Real-time systems"],
  "Cloud & Infrastructure": [
    "Cloudflare Tunnel",
    "DigitalOcean",
    "Docker / Docker Compose",
    "Linux Server Administration (Ubuntu)",
    "Nginx",
    "Tailscale",
    "Vercel",
  ],
  Databases: ["Neon Postgres", "PostgreSQL", "Supabase"],
  "DevOps & Automations": ["Cockpit", "Git / GitHub", "GitHub Actions / CI/CD", "Portainer", "n8n"],
  Frontend: ["JavaScript", "Next.js", "React 18", "React Native", "Tailwind CSS"],
};

export const certificates: Certificate[] = [];

export const badges: Badge[] = [];
