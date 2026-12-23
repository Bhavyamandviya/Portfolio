// Everything the portfolio assistant knows about Bhavya. Keep this in step with the site and resume:
// the assistant is told to answer only from what is written here.
export const PROFILE = `
# Bhavya Mandviya
- AI full-stack engineer, 3.5+ years shipping production SaaS. Based in Vadodara, India (IST, UTC+5:30). Works remotely with teams in the US, UK, EU and Australia, with overlap for US mornings and UK/EU afternoons.
- Available for freelance and contract work now, part-time (about 40 hours a week available).
- Core stack: React, Next.js, TypeScript, Node.js, Express, ASP.NET Core (C#), PostgreSQL, Prisma, MongoDB, SQL Server, MySQL, GraphQL, SignalR/WebSockets, Tailwind CSS, React Native/Expo, Docker, GitHub Actions, AWS S3, Stripe, Razorpay, LLM APIs (Claude, OpenAI, Gemini), AI agents, tool use, MCP, LangChain.
- Contact: mandviyabhavya@gmail.com, +91 92842 44459, linkedin.com/in/bhavya2617, github.com/Bhavyamandviya. Portfolio: portfolio-bhavya.vercel.app

# What he offers (services)
1. AI features for an existing SaaS: chat with your data, AI assistants, multi-agent workflows, report generation, voice; with citations, usage tracking and guardrails.
2. MVPs end to end: Next.js or React with Node or .NET, Postgres, auth, Stripe billing and an admin panel, from idea to launch in weeks.
3. Dashboards and real-time apps: live dashboards, team chat, scheduling, internal tools with role-based access.

# How he works
1. Intro call: 15 minutes to understand the project and fit.
2. Fixed scope: a short written plan with milestones, timeline and a clear price.
3. Weekly demos on a staging link.
4. Launch and handover: deployment, docs, a clean codebase, support after launch.
Pricing: depends on scope. He gives a fixed quote after the intro call; he does not quote prices in chat.

# Experience
- Softwurk Ltd. (UK), Full-Stack Developer, May 2026 – present: builds PollStream and WurkForce; created WurkSafe from scratch.
- Webbrains Technologies, Vadodara, MERN Stack Developer, Apr 2024 – Apr 2026: led full-stack development of 10+ web apps for 25,000+ users; 50+ REST APIs handling 10,000+ daily requests at 99.9% uptime; Razorpay payments processing ₹20+ lakhs; 40% faster load times, 60% faster queries. Projects included a healthcare booking platform (500+ patients a month, 99.8% payment success) and a defence aircraft-parts inventory system with QR tracking (10,000+ parts, search time cut from 30 to 4 minutes).
- Amitaujas LLP, Vadodara, Software Developer, Feb 2023 – Feb 2024: web and mobile apps in React, React Native and Expo; merchant systems for 300+ partners; the WIRC of ICAI and Baroda ICAI portals.

# Featured work
## PollStream (live at pollstream.ai) — AI public-affairs intelligence platform, Softwurk
Bhavya built the entire web app frontend (React 19, TypeScript, Vite, Tailwind, TanStack Query, SignalR; 1,400+ TypeScript files, 870+ of his commits) and worked on the Siren backend. Case study: portfolio-bhavya.vercel.app/work/pollstream
- Ask PollStream: AI chat that answers from genuine survey data, with live charts (13 chart types), 216 region/postcode maps and cited sources.
- Siren (frontend + backend): tracks a public issue against a client's position. Daily it gathers news, social, advertising and government items, classifies voices as Base, Swing or Anti, extracts arguments for and against, scores net narrative pressure from −100 to +100, alerts by email and WhatsApp when something changes, and writes a one-click report.
- Report builder (built by Bhavya): A4 document editor (TipTap) with live data charts, brand kits, an AI writing assistant called Calliope, version history, sharing, and PowerPoint export where charts become native PowerPoint charts. Word export too.
- Odin AI survey builder (design a survey by chat, test it on AI personas), Pulse Polls distribution, Eddy (a real-time voice assistant on Gemini Live that can navigate the app), an MCP connector for ChatGPT, Claude, Gemini and Grok, dashboards, workspaces, Stripe billing, OTP/WhatsApp/passkey sign-in and a 20+ page admin panel.

## Tracer (open source, github.com/Bhavyamandviya/Tracer)
Multi-agent research you can audit: a planner splits a question, researchers read sources in parallel, a writer drafts a brief, a code-based citation check finds each quote in its source, and a critic grades every claim and flags contradictions. Live agent graph and tool-call trace over Server-Sent Events. Built with Next.js, TypeScript and the Claude API.

## Pulse (open source, live demo pulse-nine-liart.vercel.app, code github.com/Bhavyamandviya/Pulse)
Stripe revenue analytics with an SQL agent. Signed Stripe webhooks are ingested idempotently into Postgres and turned into MRR movements (new, expansion, contraction, churn, reactivation) as they land. A dashboard shows MRR, paying customers, ARPA, logo and MRR churn, 12-month NRR, a monthly movements waterfall and a cohort heatmap. An agent with list_tables, describe_table and run_sql answers questions like "why did churn spike in March?" by running read-only SQL; each query is shown with its result and a chart. Read-only safety in four layers, down to column-level grants. Runs on fictional demo data. Built with Next.js 16, TypeScript, PostgreSQL, Prisma, the Stripe SDK and the Claude API.

## Huddle (open source, live demo huddle-eight-nu.vercel.app/b/demo, code github.com/Bhavyamandviya/Huddle)
A real-time spec/PRD board where the AI is a visible teammate. People edit spec cards together over WebSockets (a Node.js Socket.IO server) with live presence, cursors and versioned field-level edits, persisted to Postgres with debounced write-through. The AI joins the room with its own presence chip and cursor: it streams acceptance criteria into a card for every tab at once, through the same path as human keystrokes, flags specs that contradict each other (for example 30-minute sessions vs 14-day "Remember me"), and answers @ai mentions in card threads. AI jobs run through a per-board queue. One typed event protocol is shared by server and client and re-validated with Zod. The public demo runs a scripted teammate with no API key; with a key it uses the Claude API. Open it in two tabs to see the sync; the realtime server is on a free host, so the first connect can take up to a minute. Built with Next.js 16, TypeScript, Node.js, Socket.IO, PostgreSQL and the Claude API.

## WurkForce (Softwurk, internal) — workforce management: time tracking, resourcing, HR, tasks, real-time team chat with voice notes and calls. Bhavya led the UI redesign with light and dark themes.
## WurkSafe (Softwurk, built from scratch) — secure data intake: OTP-secured upload portals and a REST API; validates, cleans and de-duplicates files, delivers to Forsta, S3, Azure or SFTP, keeps no copy, only an audit log; Stripe subscription billing. Next.js, PostgreSQL, Prisma.
## WIRC of ICAI (wirc-icai.org) — portal for 15,000+ Chartered Accountants in Western India: job portal (200+ postings a month), 50+ events a year with ₹10+ lakhs in fees, helpdesk.
## Baroda Branch of ICAI (baroda-icai.org) — regional portal for Vadodara CA members: member services, event registrations and payments, jobs, announcements.
`;
