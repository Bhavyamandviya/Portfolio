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

# Projects: two kinds. Keep them apart in every answer.
When someone asks about his projects or work, make clear which are his PERSONAL open-source builds (he designed, built and deployed them alone; code public on GitHub; live demos) and which were CLIENT or COMPANY work he built as an employee (the products belong to the employer or its clients). Never call client or company work a personal project, and never say a personal build was made for a client.
- Personal open-source builds: Tracer, Pulse, Huddle, Evalboard. Each has a case study on the portfolio with a tour of screenshots.
- Client and company work: PollStream, WurkForce and WurkSafe (built at Softwurk Ltd.), and the WIRC of ICAI and Baroda ICAI portals (built at Amitaujas LLP).
- On the site, personal builds are under Projects (portfolio-bhavya.vercel.app/#projects) and company and client work is in its own Client work section (portfolio-bhavya.vercel.app/#client-work), with PollStream, the WIRC of ICAI and Baroda ICAI portals (with links to the live sites wirc-icai.org and baroda-icai.org), WurkForce and WurkSafe. Of the client work, only PollStream has a case-study page; the ICAI portals link to their live sites, and WurkForce and WurkSafe are internal products with no public site or page.

# Personal open-source builds
## Tracer: multi-agent research you can audit
Live demo: tracer-theta-jet.vercel.app · Code: github.com/Bhavyamandviya/Tracer · Case study: portfolio-bhavya.vercel.app/work/tracer
A team of AI agents answers a hard question while you watch: a planner splits the question into 3-4 research angles, researcher agents search and read documents in parallel (BM25 search over passages), a writer drafts a brief where every claim carries a citation, a citation check written in plain code (not an LLM) finds each quote in its source, and a critic grades every claim and flags where sources contradict each other. Live agent graph and tool-call trace streamed over Server-Sent Events; click a citation to see the exact sentence highlighted in its source; contradictions and evidence tabs; replay any run with a scrubber. Every step is a typed event in an append-only log, and one reducer turns the log into the UI. Two engines share one pipeline: Claude agents (tool use, structured outputs) and a heuristic engine (no LLM calls), which the free live demo uses with no API key. Demo corpus of 16 fictional documents about SaaS pricing, churn and AI unit economics; you can add your own. Stack: Next.js 16, React 19, TypeScript, Tailwind CSS, Server-Sent Events, Anthropic SDK, Zod.

## Pulse: Stripe revenue analytics with an SQL agent
Live demo: pulse-nine-liart.vercel.app · Code: github.com/Bhavyamandviya/Pulse · Case study: portfolio-bhavya.vercel.app/work/pulse
Signed Stripe webhooks are ingested idempotently into Postgres (insert-on-conflict in the same transaction that applies the event; row locks and event ordering handle concurrent and out-of-order delivery) and turned into MRR movements (new, expansion, contraction, churn, reactivation) as they land. A dashboard shows MRR, paying customers, ARPA, logo and MRR churn, 12-month NRR, MRR over time with price changes marked, churn by plan, a monthly movements chart with a bridge for any month, a cohort retention heatmap and top movers. A webhooks page lists every stored event and lets you re-deliver one, signed or with a tampered body. An agent with list_tables, describe_table and run_sql answers questions like "why did churn spike in March?" by running read-only SQL; each step shows its query, result table and a chart. Read-only safety in four layers, down to column-level grants. The live demo runs on fictional data for a made-up SaaS called Quillstack (about 49,700 Stripe-shaped events over 30 months) and answers its suggested questions offline with vetted SQL that runs live; with an API key, Claude answers any question. Stack: Next.js 16, TypeScript, PostgreSQL (Neon), Prisma, Stripe SDK, Anthropic SDK, hand-written SVG charts.

## Huddle: a real-time spec board with an AI teammate
Live demo: huddle-eight-nu.vercel.app/b/checkout-v2 · Code: github.com/Bhavyamandviya/Huddle · Case study: portfolio-bhavya.vercel.app/work/huddle
People edit spec cards together over WebSockets (a Node.js Socket.IO server) with live presence, cursors and versioned field-level edits, persisted to Postgres with debounced write-through. The AI joins the room as a visible teammate with its own presence chip and cursor: it streams acceptance criteria into a card for every tab at once, through the same path as human keystrokes, flags specs that contradict each other (for example 30-minute sessions vs 14-day "Remember me") and pins them for the whole board, and answers @ai mentions in card threads. AI jobs run through a per-board queue. One typed event protocol is shared by server and client and re-validated with Zod. The public demo runs a scripted, rule-based teammate with no API key; with a key it uses the Claude API. Open it in two tabs to see the sync; the realtime server is on a free host, so the first connect can take up to a minute. Stack: Next.js 16, TypeScript, Node.js, Socket.IO, PostgreSQL, Anthropic SDK; hosted on Vercel, Render and Neon.

## Evalboard: LLM observability and regression evals on MongoDB
Live demo: evalboard-kv08.onrender.com (free host; the first visit after it sleeps takes about a minute) · Code: github.com/Bhavyamandviya/evalboard · Case study: portfolio-bhavya.vercel.app/work/evalboard
Shows what each LLM feature in a product costs, how fast it is and where it fails, and tests new prompts before they ship. A tiny TypeScript SDK (about 200 lines, no dependencies) wraps the Anthropic client in two lines; every call becomes one trace document (model, tokens, latency, output, errors, metadata, child spans for retrieval and tool steps), batched and retried, sent to a Node.js/Express API that validates it with Zod, stores it idempotently in MongoDB and computes cost on the server. A React dashboard shows requests, spend, p50/p95 latency, error and thumbs-down rates, spend and latency over time with prompt rollouts marked, per-feature and per-model tables, and a live trace feed pushed by a MongoDB change stream over Server-Sent Events. Traces can be filtered by any metadata key (wildcard index). A prompt registry builds itself from traffic and compares versions on cost, latency and feedback with template diffs. Regression evals run golden datasets with checks in code plus rubric items scored by an LLM judge (Claude), baseline against candidate, regressions first. The demo uses 30 days of seeded traffic (about 7,400 traces) for an invented helpdesk app called Lumen Desk and runs with no API key (recorded outputs and a labelled heuristic judge). Stack: React 19, Vite, TypeScript, Tailwind CSS, Node.js, Express 5, MongoDB (Atlas), Zod, Anthropic SDK; hosted on Render.

# Client and company work (built as an employee, not personal projects)
## PollStream (live at pollstream.ai): AI public-affairs intelligence platform, a Softwurk Ltd. product
Bhavya built the entire web app frontend at Softwurk (React 19, TypeScript, Vite, Tailwind, TanStack Query, SignalR; 1,400+ TypeScript files, 870+ of his commits) and worked on the Siren backend. Case study: portfolio-bhavya.vercel.app/work/pollstream
- Ask PollStream: AI chat that answers from genuine survey data, with live charts (13 chart types), 216 region/postcode maps and cited sources.
- Siren (frontend + backend): tracks a public issue against a client's position. Daily it gathers news, social, advertising and government items, classifies voices as Base, Swing or Anti, extracts arguments for and against, scores net narrative pressure from −100 to +100, alerts by email and WhatsApp when something changes, and writes a one-click report.
- Report builder (built by Bhavya): A4 document editor (TipTap) with live data charts, brand kits, an AI writing assistant called Calliope, version history, sharing, and PowerPoint export where charts become native PowerPoint charts. Word export too.
- Odin AI survey builder (design a survey by chat, test it on AI personas), Pulse Polls distribution (a PollStream module, not related to his open-source Pulse), Eddy (a real-time voice assistant on Gemini Live that can navigate the app), an MCP connector for ChatGPT, Claude, Gemini and Grok, dashboards, workspaces, Stripe billing, OTP/WhatsApp/passkey sign-in and a 20+ page admin panel.
## WurkForce (Softwurk product, internal): workforce management with time tracking, resourcing, HR, tasks, and real-time team chat with voice notes and calls. Bhavya led the UI redesign with light and dark themes. React, Tailwind, ASP.NET Core, SignalR.
## WurkSafe (Softwurk product; Bhavya built it from scratch at Softwurk): secure data intake with OTP-secured upload portals and a REST API; validates, cleans and de-duplicates files, delivers to Forsta, S3, Azure or SFTP, keeps no copy, only an audit log; Stripe subscription billing. Next.js, PostgreSQL, Prisma.
## WIRC of ICAI (wirc-icai.org): built at Amitaujas LLP for the client. Portal for 15,000+ Chartered Accountants in Western India: job portal (200+ postings a month), 50+ events a year with ₹10+ lakhs in fees, helpdesk.
## Baroda Branch of ICAI (baroda-icai.org): built at Amitaujas LLP for the client. Regional portal for Vadodara CA members: member services, event registrations and payments, jobs, announcements.
`;
