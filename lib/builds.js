// Projects I designed and built myself (open source, live demos).
// Used by the home page (featured builds and Projects cards) and by the case-study pages at /work/<slug>.
// To add a project: add an object here and put it in `builtProjects`. If it has a `study`, /work/<slug> is built
// for it automatically and its card gets a "Read more" link. Images live in /public/assets/projects/<slug>/.
// Keep Tailwind class names out of this file: tailwind.config.js does not scan /lib.

export const tracer = {
  slug: "tracer",
  name: "Tracer",
  tag: "Open source · Multi-agent research you can audit",
  text: "Ask a hard question and watch a team of AI agents answer it live. A planner splits the question, researchers read sources in parallel, a writer drafts a brief, and a critic grades every claim. Each citation is checked against the exact sentence in its source.",
  points: [
    "Live agent graph and tool-call trace streamed over Server-Sent Events",
    "Citation check in plain code: every quote is found in its source, or flagged",
    "Critic marks unsupported claims and contradictions between sources",
    "Replay any run; a heuristic engine runs the full pipeline without an API key",
  ],
  stack: ["Next.js", "TypeScript", "Claude API", "Tool use", "SSE", "BM25", "Zod"],
  image: "/assets/projects/tracer.jpg",
  github: "https://github.com/Bhavyamandviya/Tracer",
  live: "https://tracer-theta-jet.vercel.app",
  study: {
    title: "Tracer case study | Bhavya Mandviya",
    description:
      "How I built Tracer: a multi-agent research app where a planner, parallel researchers, a writer and a critic answer hard questions, and every citation is checked against its source by code.",
    headline: ["Tracer:", "multi-agent research", "you can audit."],
    summary:
      "Tracer answers a hard question with a team of AI agents and shows all of its work: who searched what, which passages they read, and where each sentence of the final brief came from. Every citation is checked against its source by plain code, and the critic points out where sources disagree.",
    facts: [
      { label: "Role", value: "Solo: design, code and deploy" },
      { label: "Type", value: "Open-source personal build" },
      { label: "Year", value: "2026" },
      { label: "Status", value: "Live demo, no sign-up or API key" },
    ],
    stats: [
      { num: "5", label: "Pipeline stages, from planner to critic" },
      { num: "3–4", label: "Researcher agents working in parallel" },
      { num: "2", label: "Engines: Claude agents and heuristic agents" },
      { num: "16", label: "Documents in the demo corpus" },
    ],
    problem: [
      "AI research answers are hard to trust. A model writes a confident paragraph with a citation, and you can't tell whether the quote is real, whether the source says what the model claims, or whether another source says the opposite.",
      "Tracer makes every step visible and checkable. You watch the agents work, and the finished report shows, for each claim, the exact sentence it rests on, whether that quote was found word for word, and which other sources dispute it.",
    ],
    how: [
      { title: "Planner", text: "Splits the question into three or four research angles, such as evidence, risks, what works in practice, and caveats." },
      { title: "Researchers", text: "One agent per angle, running in parallel. Each searches the corpus (BM25 over paragraph passages), reads passages and submits findings with quotes." },
      { title: "Writer", text: "Drafts a brief where every claim carries a citation: a passage id and the exact quote it relies on." },
      { title: "Citation check", text: "Plain code, not an LLM. It looks for each quote in the cited passage, falls back to an in-order fuzzy match, and stores the character span to highlight." },
      { title: "Critic", text: "Grades each claim as supported, partial or unsupported, and compares sources against each other to surface contradictions." },
    ],
    howNote:
      "Every step emits a typed event into an append-only log. The server streams that log to the browser over Server-Sent Events, and one pure reducer turns the events into the whole UI. Reloading mid-run, opening the run in another tab and replaying a finished run all come from the same log.",
    gallery: [
      { image: "/assets/projects/tracer/live-run.jpg", title: "A run in progress", caption: "The planner has split the question into four angles. Researchers work in parallel while each tool call streams into the trace." },
      { image: "/assets/projects/tracer/report.jpg", title: "The cited report", caption: "The finished brief. Every claim carries a numbered citation, with chips showing quotes found verbatim, claims supported and contradictions found." },
      { image: "/assets/projects/tracer/citation.jpg", title: "Checking a citation", caption: "Click a citation to see the claim, the critic's grade and the exact sentence highlighted in its source, plus the sources that dispute it." },
      { image: "/assets/projects/tracer/conflicts.jpg", title: "Conflicts found", caption: "The Contradictions tab pairs statements about the same metric that disagree, quoting both sources side by side." },
      { image: "/assets/projects/tracer/evidence.jpg", title: "The evidence behind it", caption: "Every finding each researcher submitted, grouped by research angle, with the document it came from." },
      { image: "/assets/projects/tracer/home.jpg", title: "Start a run", caption: "Pick a suggested question or ask your own, choose the engine, and see recent runs to replay. You can also add your own documents." },
    ],
    features: [
      "Live agent graph: click a node to filter the trace to that agent.",
      "Tool-call trace of every search_corpus and read_passage call and its result.",
      "Citation drawer with the quote highlighted in its source passage.",
      "Contradictions tab and an evidence view grouped by research angle.",
      "Replay scrubber at 1×, 2× or 4×, to see what each agent knew at any second.",
      "Add your own documents to the corpus from the home page.",
    ],
    stackDetail: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "Server-Sent Events", "Anthropic SDK", "Tool use", "Structured outputs", "Zod", "BM25"],
    hard: [
      "Making citations checkable. The writer must return a passage id and an exact quote for every claim, and a deterministic checker verifies it. A made-up quote gets a red mark, whatever the critic says.",
      "Streaming many agents at once. The researcher tool loop is written by hand rather than with a runner, so each tool call and its result reaches the UI the moment it happens, even with researchers running concurrently.",
      "Event sourcing as a UI feature. Because the UI is a reduction of the event log, replay, time travel and reconnecting mid-run cost nothing extra.",
      "A heuristic engine that isn't a mock. It runs the same pipeline with real BM25 searches, passage reads, quote checks and a numeric contradiction detector, so the live demo works with no API key.",
      "Partial failure. A researcher that errors is marked failed on the graph and the run continues with the others.",
    ],
    liveNote: "The live demo runs the heuristic engine (no LLM calls), so it's free and needs no key. The Claude engine uses the same pipeline and UI.",
  },
};

export const pulse = {
  slug: "pulse",
  name: "Pulse",
  tag: "Open source · Stripe revenue analytics with an SQL agent",
  text: "Stripe billing webhooks go in, revenue answers come out. Pulse turns each event into MRR movements in Postgres, shows MRR, churn, NRR and cohorts on a dashboard, and lets you ask questions like \"why did churn spike in March?\". An agent answers by running read-only SQL, and every query is shown with its result and a chart.",
  points: [
    "Signed Stripe webhooks, idempotent ingestion and out-of-order handling",
    "MRR movements derived as events land: new, expansion, contraction, churn",
    "Agent with list_tables, describe_table and run_sql, streamed step by step",
    "Four layers of read-only SQL safety, down to column-level grants",
  ],
  stack: ["Next.js 16", "TypeScript", "PostgreSQL", "Prisma", "Stripe", "Claude API", "Tool use"],
  image: "/assets/projects/pulse.jpg",
  github: "https://github.com/Bhavyamandviya/Pulse",
  live: "https://pulse-nine-liart.vercel.app",
  study: {
    title: "Pulse case study | Bhavya Mandviya",
    description:
      "How I built Pulse: Stripe webhooks into Postgres, MRR, churn and cohorts on a dashboard, and an AI agent that answers revenue questions with read-only SQL it shows you.",
    headline: ["Pulse:", "revenue analytics", "with an agent that shows its SQL."],
    summary:
      "Pulse turns Stripe billing events into revenue answers. Webhooks land in Postgres, every change in a customer's MRR is recorded as it happens, and a dashboard shows MRR, churn, NRR and cohorts. Ask a question in plain English and an agent answers by running read-only SQL, with every query, result and chart on the page.",
    facts: [
      { label: "Role", value: "Solo: design, code and deploy" },
      { label: "Type", value: "Open-source personal build" },
      { label: "Year", value: "2026" },
      { label: "Status", value: "Live demo on fictional data" },
    ],
    stats: [
      { num: "49,000+", label: "Stripe-shaped events in the live demo" },
      { num: "30", label: "Months of data for a fictional SaaS" },
      { num: "3", label: "Agent tools: list, describe, run SQL" },
      { num: "4", label: "Layers of read-only SQL safety" },
    ],
    problem: [
      "Subscription businesses live on MRR, churn and retention, but the numbers sit in billing events that are hard to query. Dashboards tell you that churn went up, not why, and an AI that writes SQL you can't see is hard to trust.",
      "Pulse keeps the data honest from ingestion up, and its agent shows every query it runs. If an answer says Growth monthly drove a churn spike, you can read the SQL and the result table that say so.",
    ],
    how: [
      { title: "Ingest", text: "Stripe calls a webhook endpoint. Pulse verifies the signature, stores the raw event under its id, and applies it in one transaction." },
      { title: "Derive", text: "Each event updates customers, prices, subscriptions and invoices, and any change in a customer's MRR is written as a movement: new, expansion, contraction, churn or reactivation." },
      { title: "Report", text: "Two SQL views over those movements feed every number on the dashboard, so a chart and an answer can never disagree." },
      { title: "Ask", text: "An agent with three tools explores the schema and runs read-only SQL. Its steps stream to the page, each with the query, the result table and a chart picked from the data's shape." },
    ],
    howNote:
      "The demo company, Quillstack, is fictional. Its data comes from a seed generator that signs every event and pushes it through the same webhook handler Stripe would hit, so if the dashboard is right for the seed, it's right for real webhooks. Pulse also ingests real Stripe test-mode events.",
    gallery: [
      { image: "/assets/projects/pulse/dashboard.jpg", title: "Revenue dashboard", caption: "KPI tiles for MRR, paying customers, ARPA, logo churn, gross MRR churn and NRR, then MRR over time with price changes marked and churn by plan." },
      { image: "/assets/projects/pulse/movements.jpg", title: "Where MRR came from", caption: "Monthly MRR movements by kind. Click a month to see its bridge from starting to ending MRR." },
      { image: "/assets/projects/pulse/cohorts.jpg", title: "Cohort retention", caption: "Customers grouped by the month of their first payment, with logo or revenue retention by month, next to the largest MRR changes of the last 30 days." },
      { image: "/assets/projects/pulse/events.jpg", title: "Webhook ingestion", caption: "Every stored event by type and status. You can re-deliver an event signed, or with a tampered body to see it rejected." },
      { image: "/assets/projects/pulse/ask-steps.jpg", title: "The agent at work", caption: "Asked why churn spiked in March, the agent lists tables, reads the schema, then confirms the spike with its first query." },
      { image: "/assets/projects/pulse/ask-sql-chart.jpg", title: "Every query, shown", caption: "Each step shows the SQL it ran, then the result as a chart or a table." },
      { image: "/assets/projects/pulse/ask-answer.jpg", title: "The answer", caption: "The agent traces the spike to a Growth monthly price rise, using the reasons customers gave when they cancelled." },
    ],
    features: [
      "Signed webhook endpoint with idempotent, transactional ingestion.",
      "Out-of-order and concurrent events handled with row locks and event ordering.",
      "Dashboard: KPIs, MRR over time, churn by plan, movements, bridges, cohorts and top movers.",
      "Ask page: an agent that runs read-only SQL, with a Vetted SQL mode that follows a written plan and runs its queries live.",
      "Charts chosen from each result's shape, hand-written in SVG with no chart library.",
      "Works with real Stripe test mode as well as the seeded demo data.",
    ],
    stackDetail: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "PostgreSQL", "Prisma 7", "Stripe SDK", "Anthropic SDK", "Tool use", "Zod", "Neon", "Vercel"],
    hard: [
      "Idempotency as an insert, not a lookup. Each event is stored with INSERT … ON CONFLICT DO NOTHING in the same transaction that applies it. If applying fails, the event row rolls back too, so Stripe's retry starts clean.",
      "Ordering and concurrency. Changes to one customer take a row lock first, and events older than the last one applied are stored but ignored, which handles Stripe's out-of-order delivery.",
      "Safe SQL from an AI. The runner accepts one SELECT, runs it read-only with a timeout and a row cap, as a role that is read-only by default and can't even see customer emails or raw payloads. A verify script tries to break each layer.",
      "Teaching the agent the data. Every table and column has a database comment, and the describe tool returns them with sample rows, so the agent learns the schema from the database itself.",
      "Time zones. Pulse pins every connection and the database to UTC, after finding that a local-time Postgres session silently shifts stored timestamps.",
    ],
    liveNote: "The live demo answers suggested questions with Vetted SQL: each one follows a written plan, but every query runs live on the data. With an API key, Claude can answer any question.",
  },
};

export const huddle = {
  slug: "huddle",
  name: "Huddle",
  tag: "Open source · Real-time spec board with an AI teammate",
  text: "A multiplayer spec board where the AI is just another person in the room. Teams write specs on cards together with live presence, cursors and field-level edits over WebSockets. The AI joins with its own cursor: it streams acceptance criteria into a card for everyone at once, flags specs that contradict each other, and answers @ai in threads.",
  points: [
    "Socket.IO rooms with presence, live cursors and versioned field-level edits",
    "AI edits travel the same path as human keystrokes, streamed to every tab",
    "Conflict check pins contradictions between specs for the whole board",
    "One typed event protocol shared by server and client, validated with Zod",
  ],
  stack: ["Next.js 16", "TypeScript", "Node.js", "Socket.IO", "PostgreSQL", "Claude API", "Streaming"],
  image: "/assets/projects/huddle.jpg",
  github: "https://github.com/Bhavyamandviya/Huddle",
  live: "https://huddle-eight-nu.vercel.app/b/checkout-v2",
  study: {
    title: "Huddle case study | Bhavya Mandviya",
    description:
      "How I built Huddle: a real-time spec board with live cursors and presence over WebSockets, where an AI teammate drafts acceptance criteria, flags conflicting specs and answers @ai in threads.",
    headline: ["Huddle:", "a live spec board", "with an AI teammate."],
    summary:
      "Huddle is a multiplayer board where product teams write specs on cards together, with live presence, cursors and field-level edits. The AI joins as a visible teammate with its own cursor: it drafts acceptance criteria into a card while everyone watches, flags specs that contradict each other, and answers when someone writes @ai in a thread.",
    facts: [
      { label: "Role", value: "Solo: design, code and deploy" },
      { label: "Type", value: "Open-source personal build" },
      { label: "Year", value: "2026" },
      { label: "Status", value: "Live demo, open it in two tabs" },
    ],
    stats: [
      { num: "3", label: "AI jobs: criteria, conflicts, replies" },
      { num: "~30 fps", label: "Live cursors, sent as volatile events" },
      { num: "400 ms", label: "Debounced save of typing to Postgres" },
      { num: "1", label: "Typed event protocol for server and client" },
    ],
    problem: [
      "Specs written by a team drift apart. One card says sessions expire after 30 minutes, another promises 14-day \"Remember me\", and nobody notices until QA. AI help usually lives in a sidebar, separate from where the team is working.",
      "Huddle puts the AI on the board as a participant. Its edits arrive the same way a teammate's keystrokes do, it points out contradictions for everyone, and it answers questions in the card's own thread.",
    ],
    how: [
      { title: "Rooms", text: "A Node and Socket.IO server keeps one room per board in memory, with presence, cursors, cards and an AI job queue." },
      { title: "Edits", text: "Changes are sent per field with a server-assigned version. Clients drop stale echoes, and others see who is typing on which field." },
      { title: "The AI teammate", text: "It is a member of the room's presence list. While it works it sets a focus card and status, its cursor moves to that card, and its text streams through the same edit path as a human's." },
      { title: "Persistence", text: "Typing is written through to Postgres after 400 ms of quiet; creates, moves, deletes, comments and conflicts are saved at once. A reload or restart comes back from Postgres." },
    ],
    howNote:
      "Two processes run from one package: the Next.js app (landing page, board UI) on Vercel and the realtime server on Render, with Postgres on Neon. The live demo uses a rule-based teammate that streams through the same path as the Claude teammate.",
    gallery: [
      { image: "/assets/projects/huddle/board.jpg", title: "The board", caption: "Specs on cards in three columns, presence chips for everyone on the board, a teammate's live cursor, and pinned conflicts with the activity feed." },
      { image: "/assets/projects/huddle/ai-cursor.jpg", title: "Live cursors, human and AI", caption: "Theo asked the AI to draft criteria. Its status shows at the top, and its cursor sits on the card it's working on, next to Theo's." },
      { image: "/assets/projects/huddle/ai-drafting.jpg", title: "AI-drafted criteria, streaming", caption: "Acceptance criteria type themselves into the card for everyone at once. The card's pinned conflict shows above the spec." },
      { image: "/assets/projects/huddle/ai-reply.jpg", title: "@ai in a thread", caption: "A teammate asks @ai what's missing from the spec, and the AI replies in the thread with the vague words QA can't test." },
    ],
    features: [
      "Live presence, cursors and \"is typing\" hints, with each tab a separate person.",
      "Drag cards between Drafting, In review and Ready to build.",
      "AI-drafted acceptance criteria, streamed into the card for every viewer.",
      "Conflict check that pins contradictions between specs for the whole board.",
      "@ai replies in card threads, answered from the board's actual state.",
      "Activity feed and Postgres persistence that survives reloads and restarts.",
    ],
    stackDetail: ["Next.js 16", "React 19", "TypeScript", "Node.js", "Socket.IO", "PostgreSQL", "Zod", "Anthropic SDK", "Structured outputs", "Streaming", "Render", "Neon"],
    hard: [
      "One path for human and AI edits. Streaming AI output and multiplayer editing are the same mechanism, so every tab sees the AI type exactly as it sees a person type. While the AI writes a field, the server holds it and ignores human writes until it finishes.",
      "Field-level last-writer-wins with versions. Edits carry a server-assigned version so clients can drop stale echoes without fighting over the text.",
      "Cursors across window sizes. x is sent as a fraction of the board width and y in pixels, throttled to about 30 fps and sent as volatile events so slow clients drop frames instead of lagging.",
      "One AI job at a time per board. AI work runs through a per-room queue, the way one teammate works through requests, and the presence chip shows how many are waiting.",
      "A typed wire protocol. Every event and payload is defined once and shared by server and client, so a renamed event is a compile error on both sides, and the server re-validates every payload with Zod.",
    ],
    liveNote: "The realtime server runs on a free instance that sleeps when idle, so the first visit can take up to a minute to connect.",
  },
};

export const evalboard = {
  slug: "evalboard",
  name: "Evalboard",
  tag: "Open source · LLM observability and regression evals",
  text: "See what every LLM feature in your product costs, how fast it is and where it fails, then test a new prompt before it ships. A tiny TypeScript SDK wraps the Anthropic client and sends each call to a Node API as one MongoDB document. A React dashboard compares prompt versions on real traffic and runs regression suites with an LLM judge.",
  points: [
    "Two-line SDK: wrap the client, and every call becomes a trace with spans",
    "Dashboards built from single MongoDB aggregation pipelines",
    "Live trace feed pushed by a change stream over Server-Sent Events",
    "Regression evals: checks in code plus an LLM judge, regressions first",
  ],
  stack: ["React", "TypeScript", "Node.js", "MongoDB", "Express", "Claude API", "SSE"],
  image: "/assets/projects/evalboard.jpg",
  github: "https://github.com/Bhavyamandviya/evalboard",
  live: "https://evalboard-kv08.onrender.com",
  study: {
    title: "Evalboard case study | Bhavya Mandviya",
    description:
      "How I built Evalboard: LLM observability and regression evals on MongoDB, with a two-line TypeScript SDK, live traces over change streams, prompt version comparison and an LLM judge.",
    headline: ["Evalboard:", "LLM observability", "and evals before a prompt ships."],
    summary:
      "Evalboard shows what each LLM feature in a product costs, how fast it is and where it fails. Every call made through its SDK lands in MongoDB as one trace document. The dashboard compares prompt versions on production traffic and runs regression suites, so a cheaper prompt that quietly breaks answers is caught before it ships.",
    facts: [
      { label: "Role", value: "Solo: design, code and deploy" },
      { label: "Type", value: "Open-source personal build" },
      { label: "Year", value: "2026" },
      { label: "Status", value: "Live demo, no sign-up or API key" },
    ],
    stats: [
      { num: "2", label: "Lines of code to trace an Anthropic client" },
      { num: "~7.4K", label: "Seeded traces over 30 days" },
      { num: "4", label: "LLM features in the demo helpdesk app" },
      { num: "12", label: "End-to-end API checks in the verify script" },
    ],
    problem: [
      "Once a product has a few LLM features, nobody can say what each one costs, which prompt version is live, or whether a change made answers worse. Switching to a cheaper model looks like a win on the bill and a loss in support tickets a week later.",
      "Evalboard records every call with its feature, prompt version, model, tokens, latency and output, and puts cost, speed and user feedback side by side per version. Before a new prompt goes out, a regression suite runs it against a golden dataset and shows which cases got worse.",
    ],
    how: [
      { title: "SDK", text: "Wrap your Anthropic client in one call. Every request becomes a trace with model, tokens, latency, output, errors and your metadata, plus child spans for steps like retrieval. Traces are batched and retried." },
      { title: "Ingest", text: "A Node and Express API validates each batch with Zod, stores traces in MongoDB with the trace id as the key, so a retry can't double-count, and works out the cost on the server." },
      { title: "Dashboard", text: "A React app reads aggregation pipelines: KPIs, spend and latency over time with prompt rollouts marked, per-feature and per-model tables, and a live feed from a change stream." },
      { title: "Evals", text: "Golden datasets with checks written in code (contains, word limit, exact label) and rubric items scored by an LLM judge. Baseline and candidate versions run side by side, and results stream in case by case." },
    ],
    howNote:
      "The demo app is Lumen Desk, an invented helpdesk SaaS with 30 days of seeded traffic and a few stories planted in it: a cheaper prompt that regresses, a model change that doubles spend, and a three-hour incident. Without an API key, evals replay recorded outputs with a keyword heuristic that labels its own reasons; with a key, Claude generates and judges.",
    gallery: [
      { image: "/assets/projects/evalboard/overview.jpg", title: "Overview", caption: "Requests, spend, p50 and p95 latency, error rate and thumbs-down rate against the previous period, with spend over time, a prompt rollout marked, and spend by model." },
      { image: "/assets/projects/evalboard/overview-30d.jpg", title: "30 days of rollouts", caption: "Over 30 days, each dashed line is a prompt version going live, so a jump in spend lines up with the rollout that caused it." },
      { image: "/assets/projects/evalboard/trace.jpg", title: "A single trace", caption: "Open any call to see its span waterfall (vector search, rerank, the model call), the cost, tokens, input, output and metadata." },
      { image: "/assets/projects/evalboard/prompts.jpg", title: "Prompt versions on real traffic", caption: "The registry builds itself from traces. Each version shows calls, cost per call, latency, output length and thumbs-down rate, with daily charts." },
      { image: "/assets/projects/evalboard/prompt-diff.jpg", title: "What changed in the prompt", caption: "A diff of the prompt templates the SDK captured, here showing the shorter v3 prompt that dropped the rules." },
      { image: "/assets/projects/evalboard/eval-run.jpg", title: "A regression caught", caption: "The candidate prompt is cheaper, but the golden set shows three regressions, sorted first, with each criterion and a word diff of the two outputs." },
    ],
    features: [
      "Two-line SDK for the Anthropic client, with spans for retrieval and tool steps.",
      "Overview of cost, latency, errors and feedback per feature and model.",
      "Trace search by feature, model, status, version, feedback and any metadata key.",
      "Prompt registry built from traffic, with per-version metrics and template diffs.",
      "Regression evals with checks in code, an LLM judge and red and green diffs.",
      "Live trace feed and live eval runs, pushed over Server-Sent Events.",
    ],
    stackDetail: ["React 19", "Vite", "TypeScript", "Tailwind CSS 4", "Node.js", "Express 5", "MongoDB", "Change streams", "Server-Sent Events", "Zod", "Anthropic SDK", "Render"],
    hard: [
      "Filtering on anything. Inputs, outputs and metadata are stored as the SDK sent them, and a wildcard index makes any metadata key filterable without a migration. The filter UI discovers the keys from the documents themselves.",
      "Idempotent ingest. The SDK creates the trace id and it becomes the document key, so a retried batch inserts only what's new and counts the rest as duplicates. The verify script checks exactly that.",
      "Dashboards in one round trip. The overview is a single aggregation with percentiles for p50 and p95 and gap filling, so quiet hours show as zero instead of a line drawn across the gap.",
      "Push, not poll. One change stream on the traces collection is fanned out to every open dashboard, and each eval run streams its own results as they are written.",
      "Evals that are honest about themselves. Checks that can be done in code always are; the heuristic judge labels every reason it writes as one, and it refuses to compare versions that have no recorded outputs instead of inventing results.",
    ],
    liveNote: "The live demo runs on a free instance that sleeps when idle, so the first visit can take about a minute. It needs no API key.",
  },
};

// Order shown on the home page Projects grid. Client work done through employers is under Experience.
export const builtProjects = [tracer, pulse, huddle, evalboard];

export const caseStudyPath = (p) => (p.study ? `/work/${p.slug}` : null);
