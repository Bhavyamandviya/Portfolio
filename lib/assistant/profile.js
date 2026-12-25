// What the portfolio assistant knows about Bhavya, as data. The answer engine (engine.js) builds its replies
// from this file and from lib/builds.js, and says it doesn't know about anything that is in neither.
//
// - Bhavya's own open-source builds live in lib/builds.js. Every project there is picked up automatically.
//   `buildNotes` below only adds what builds.js doesn't say: other names for a project and how its demo behaves.
// - Everything else (services, experience, client and company work, contact details) is here.
//   Keep it in step with the site and resume, and write in the third person: it is quoted to visitors.
// After a change, run `npm run test:assistant`.

export const SITE = "portfolio-bhavya.vercel.app";

export const person = {
  name: "Bhavya Mandviya",
  role: "AI full-stack engineer",
  years: "3.5+ years",
  location: "Vadodara, India",
  timezone: "IST, UTC+5:30",
  regions: "the US, UK, EU and Australia",
  overlap: "US mornings and UK/EU afternoons",
  availability: "Bhavya is available for freelance and contract work now, about 40 hours a week.",
  email: "mandviyabhavya@gmail.com",
  phone: "+91 92842 44459",
  linkedin: "linkedin.com/in/bhavya2617",
  github: "github.com/Bhavyamandviya",
  industries: "healthcare, e-commerce and defence (at Webbrains), public affairs (PollStream) and professional bodies (the ICAI portals)",
  replyTime: "usually within a day",
};

export const services = [
  { title: "AI features for an existing SaaS", text: "chat with your data, AI assistants, multi-agent workflows, report generation and voice, with citations, usage tracking and guardrails" },
  { title: "MVPs end to end", text: "Next.js or React with Node or .NET, Postgres, auth, Stripe billing and an admin panel, from idea to launch in weeks" },
  { title: "Dashboards and real-time apps", text: "live dashboards, team chat, scheduling and internal tools with role-based access" },
];

export const process = [
  { title: "Intro call", text: "a free 15-minute call to understand the project and fit" },
  { title: "Fixed scope", text: "a short written plan with milestones, a timeline and a clear price" },
  { title: "Weekly demos", text: "working software on a staging link every week" },
  { title: "Launch and handover", text: "deployment, docs, a clean codebase and support after launch" },
];

export const skills = {
  "Front end": ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  Mobile: ["React Native", "Expo"],
  "Back end": ["Node.js", "Express", "ASP.NET Core (C#)", "GraphQL", "SignalR", "WebSockets"],
  Data: ["PostgreSQL", "Prisma", "MongoDB", "SQL Server", "MySQL"],
  AI: ["Claude", "OpenAI", "Gemini", "AI agents", "tool use", "MCP", "LangChain"],
  "Payments and infrastructure": ["Stripe", "Razorpay", "Docker", "GitHub Actions", "AWS S3"],
};

export const experience = [
  {
    id: "softwurk",
    company: "Softwurk Ltd.",
    aliases: ["softwurk", "softwork"],
    place: "UK",
    role: "Full-Stack Developer",
    period: "May 2026 – present",
    points: ["He builds PollStream and WurkForce, and created WurkSafe from scratch."],
  },
  {
    id: "webbrains",
    company: "Webbrains Technologies",
    aliases: ["webbrains", "web brains"],
    place: "Vadodara",
    role: "MERN Stack Developer",
    period: "Apr 2024 – Apr 2026",
    points: [
      "He led full-stack development of 10+ web apps for 25,000+ users, with 50+ REST APIs handling 10,000+ daily requests at 99.9% uptime.",
      "Razorpay payments he integrated processed ₹20+ lakhs, and he cut load times by 40% and query times by 60%.",
      "Projects included a healthcare booking platform with 500+ patients a month and 99.8% payment success.",
      "He also worked on a defence aircraft-parts inventory system with QR tracking: 10,000+ parts, with search time cut from 30 to 4 minutes.",
    ],
  },
  {
    id: "amitaujas",
    company: "Amitaujas LLP",
    aliases: ["amitaujas"],
    place: "Vadodara",
    role: "Software Developer",
    period: "Feb 2023 – Feb 2024",
    points: [
      "He built web and mobile apps in React, React Native and Expo, and merchant systems for 300+ partners.",
      "He also built the WIRC of ICAI and Baroda ICAI portals there.",
    ],
  },
];

// Built as an employee. These products belong to the employer or its client: never call them personal projects.
export const clientWork = [
  {
    id: "pollstream",
    name: "PollStream",
    aliases: ["pollstream", "poll stream", "public affairs"],
    company: "Softwurk Ltd.",
    kind: "a Softwurk Ltd. product he works on as an employee",
    live: "pollstream.ai",
    caseStudy: `${SITE}/work/pollstream`,
    summary: "It's an AI public-affairs intelligence platform. Bhavya built the entire web app frontend and worked on the Siren backend.",
    stack: ["React 19", "TypeScript", "Vite", "Tailwind CSS", "TanStack Query", "SignalR", "Stripe"],
    points: [
      "The frontend is 1,400+ TypeScript files, with 870+ of his commits.",
      "It also has dashboards, workspaces, Stripe billing, OTP, WhatsApp and passkey sign-in, and a 20+ page admin panel.",
      "An MCP connector brings PollStream into ChatGPT, Claude, Gemini and Grok.",
    ],
    parts: [
      { id: "ask", name: "Ask PollStream", aliases: ["ask pollstream"], text: "An AI chat that answers from genuine survey data, with live charts (13 chart types), 216 region and postcode maps, and cited sources." },
      {
        id: "siren",
        name: "Siren",
        aliases: ["siren", "narrative pressure", "issue tracking"],
        text: "It tracks a public issue against a client's position. Every day it gathers news, social, advertising and government items, sorts voices into Base, Swing or Anti, extracts the arguments and scores narrative pressure from −100 to +100. It alerts the team by email and WhatsApp when something changes. Bhavya worked on both its frontend and backend.",
      },
      {
        id: "report",
        name: "the report builder",
        aliases: ["report builder", "powerpoint", "pptx", "calliope", "brand kit", "brand kits"],
        text: "Bhavya built it: an A4 document editor (TipTap) with live data charts, brand kits, an AI writing assistant called Calliope, version history and sharing. It exports to Word, and to PowerPoint with the charts as native PowerPoint charts.",
      },
      { id: "odin", name: "Odin", aliases: ["odin", "survey builder"], text: "An AI survey builder: you design a survey by chat and test it on AI personas." },
      { id: "pulse-polls", name: "Pulse Polls", aliases: ["pulse polls", "pulse poll"], text: "PollStream's survey distribution module. It isn't related to Pulse, his own open-source build." },
      { id: "eddy", name: "Eddy", aliases: ["eddy", "voice assistant"], text: "A real-time voice assistant built on Gemini Live that can navigate the app." },
    ],
  },
  {
    id: "wurkforce",
    name: "WurkForce",
    aliases: ["wurkforce", "wurk force", "workforce"],
    company: "Softwurk Ltd.",
    kind: "a Softwurk Ltd. product he works on as an employee",
    internal: true,
    summary: "It handles workforce management: time tracking, resourcing, HR, tasks, and real-time team chat with voice notes and calls. Bhavya led the UI redesign, with light and dark themes.",
    stack: ["React", "Tailwind CSS", "ASP.NET Core", "SignalR"],
  },
  {
    id: "wurksafe",
    name: "WurkSafe",
    aliases: ["wurksafe", "wurk safe", "worksafe", "data intake"],
    company: "Softwurk Ltd.",
    kind: "a Softwurk Ltd. product he built from scratch as an employee",
    internal: true,
    summary: "It's secure data intake, with OTP-secured upload portals and a REST API. It validates, cleans and de-duplicates files, then delivers them to Forsta, S3, Azure or SFTP, keeping no copy, only an audit log.",
    stack: ["Next.js", "PostgreSQL", "Prisma", "Stripe"],
    points: ["It has Stripe subscription billing."],
  },
  {
    id: "wirc",
    name: "WIRC of ICAI",
    aliases: ["wirc", "icai", "chartered accountant", "chartered accountants"],
    company: "Amitaujas LLP",
    kind: "client work he built while employed at Amitaujas LLP",
    live: "wirc-icai.org",
    summary: "It's a portal for 15,000+ Chartered Accountants in Western India, with a job portal (200+ postings a month), 50+ events a year with ₹10+ lakhs in fees, and a helpdesk.",
    stack: ["React", "GraphQL", "PostgreSQL", "TypeScript"],
  },
  {
    id: "baroda",
    name: "Baroda Branch of ICAI",
    aliases: ["baroda", "baroda icai"],
    company: "Amitaujas LLP",
    kind: "client work he built while employed at Amitaujas LLP",
    live: "baroda-icai.org",
    summary: "It's the regional portal for Vadodara CA members: member services, event registrations and payments, jobs and announcements.",
    stack: ["React", "Node.js", "PostgreSQL"],
  },
];

/**
 * Extras for the projects in lib/builds.js, by slug. All optional.
 *  aliases       other ways visitors describe the project
 *  demoLLM       does the public demo call an LLM? { yes, text }
 *  ownQuestions  can a visitor ask the demo anything? { yes, text }
 *  extra         facts that aren't in builds.js
 */
export const buildNotes = {
  tracer: {
    aliases: ["multiagent research", "research agent", "research agents", "research app", "citation check", "verified citations", "agent graph"],
    demoLLM: { yes: false, text: "The public demo runs only the heuristic engine, which works without any LLM calls. The Claude agents run when someone sets up their own copy with an API key." },
    ownQuestions: { yes: true, text: "You can pick a suggested question or ask your own. Answers come from the demo's documents, plus any you add." },
    extra: ["The demo documents are fictional, about SaaS pricing, churn and AI unit economics."],
  },
  pulse: {
    aliases: ["stripe analytics", "stripe revenue", "revenue analytics", "subscription analytics", "sql agent", "text to sql", "mrr", "churn", "cohort", "cohorts"],
    demoLLM: { yes: false, text: "The live demo answers its suggested questions from written plans, with vetted SQL that runs live on the data. With an API key, Claude answers instead." },
    ownQuestions: { yes: false, text: "The live demo answers a fixed set of suggested questions, with vetted SQL that runs live on the data. Any question works only when Pulse is set up with an API key, and then Claude answers." },
    extra: ["The demo data is fictional, for a made-up SaaS called Quillstack."],
  },
  huddle: {
    aliases: ["realtime board", "spec board", "live cursors", "multiplayer board", "ai teammate", "acceptance criteria", "collaborative editing"],
    demoLLM: { yes: false, text: "The public demo runs a scripted, rule-based teammate with no API key. With a key, the teammate uses the Claude API." },
  },
  evalboard: {
    aliases: ["eval board", "llm observability", "observability", "llm evals", "regression evals", "golden dataset", "llm judge", "prompt versions", "prompt version", "llm cost", "llm costs"],
    demoLLM: { yes: false, text: "The demo runs with no API key, using recorded outputs and a judge that is clearly labelled as a heuristic. With a key, Claude generates and judges." },
    extra: ["The demo data is fictional: seeded traffic for an invented helpdesk app called Lumen Desk."],
  },
};
