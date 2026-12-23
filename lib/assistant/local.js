// Offline answer engine: used when the AI provider is down, out of quota or its key has expired.
// It runs entirely on this server with no API: it scores the visitor's message against a set of
// topics (keywords and phrases, with context from the conversation) and replies in the same voice
// as the AI. Keep the facts here in step with profile.js.

const LEAD_ASK = "Want Bhavya to email you? Just share your name and the best email.";

const TOPICS = [
  {
    id: "bot",
    keys: ["are you a bot", "are you human", "are you real", "real person", "is this ai", "are you ai", "chatgpt", "a robot", "bot"],
    replies: [
      "I'm Bhavya's assistant, an automated helper rather than Bhavya himself, but every message and contact detail goes straight to him. Want me to get him to email you?",
    ],
  },
  {
    id: "pricing",
    lead: true,
    keys: ["price", "pricing", "cost", "costs", "rate", "rates", "hourly", "budget", "quote", "charge", "how much", "fee", "fees", "estimate"],
    replies: [
      "It depends on the scope, so Bhavya doesn't quote in chat. After a free 15-minute call he sends a short written plan with milestones and a fixed price, so there are no surprises.",
      "Pricing depends on what you need. Bhavya does a free 15-minute intro call, then gives you a fixed quote with milestones.",
    ],
  },
  {
    id: "hire",
    lead: true,
    keys: [
      "hire", "hiring", "project", "need a", "need someone", "looking for", "work together", "work with him", "work with you", "work with bhavya", "contract", "add an ai", "add ai", "startup", "we're a", "we are a", "copilot", "freelance", "freelancer",
      "build us", "help us", "help me build", "our startup", "our app", "our product", "our saas", "we need", "we are building", "we're building",
      "i'm building", "im building", "mvp", "developer for", "engineer for", "collaborate",
    ],
    replies: [
      "That sounds like a good fit for Bhavya. He builds AI features, MVPs and real-time dashboards, and works as a contractor so you get senior help without a full-time hire.",
      "Nice! That's exactly the kind of work Bhavya takes on. He usually starts with a free 15-minute call, then sends a fixed-scope plan.",
    ],
  },
  {
    id: "pollstream",
    keys: ["pollstream", "poll stream", "public affairs", "survey data", "polling", "odin", "eddy", "pulse polls"],
    replies: [
      "PollStream (pollstream.ai) is an AI public-affairs intelligence platform, a Softwurk product he works on as an employee (company work, not a personal project). Bhavya built the entire frontend, from AI chat that answers from real survey data with live charts and 216 region maps to a voice assistant, and he worked on the Siren backend. The full case study is at portfolio-bhavya.vercel.app/work/pollstream",
    ],
  },
  {
    id: "siren",
    keys: ["siren", "narrative", "issue tracking", "narrative pressure", "public issue", "monitoring"],
    replies: [
      "Siren is the part of PollStream that tracks a public issue against a client's position. Every day it gathers news, social, advertising and government items, sorts voices into Base, Swing or Anti, pulls out arguments, scores narrative pressure from −100 to +100 and alerts the team by email or WhatsApp. Bhavya worked on both its frontend and backend.",
    ],
  },
  {
    id: "report",
    keys: ["report builder", "report", "reports", "powerpoint", "pptx", "docx", "calliope", "brand kit", "export"],
    replies: [
      "Bhavya built PollStream's report builder: an A4 document editor with live data charts, brand kits, an AI writing assistant called Calliope, version history and sharing. It exports to Word, and to PowerPoint with the charts as real PowerPoint charts.",
    ],
  },
  {
    id: "tracer",
    keys: ["tracer", "multi-agent", "multi agent", "research agent", "research agents", "research app", "citation check", "verified citations", "agent graph"],
    replies: [
      "Tracer is one of Bhavya's personal open-source builds: a multi-agent research app where a planner, parallel researchers, a writer and a critic answer a question live. Every citation is checked against the exact sentence in its source by plain code, and the critic flags contradictions between sources. Built with Next.js, TypeScript and the Claude API. Live demo: tracer-theta-jet.vercel.app, case study: portfolio-bhavya.vercel.app/work/tracer, code: github.com/Bhavyamandviya/Tracer",
    ],
  },
  {
    id: "pulse",
    keys: ["pulse", "stripe analytics", "revenue analytics", "mrr", "churn", "sql agent", "text to sql", "cohort", "cohorts", "webhook", "webhooks", "subscription analytics"],
    replies: [
      "Pulse is one of Bhavya's personal open-source builds: Stripe revenue analytics. It turns billing webhooks into MRR movements in Postgres, shows MRR, churn, NRR and cohorts on a dashboard, and an agent answers questions like \"why did churn spike in March?\" with read-only SQL, showing every query and a chart. Built with Next.js, PostgreSQL, Prisma, Stripe and the Claude API. Live demo: pulse-nine-liart.vercel.app, case study: portfolio-bhavya.vercel.app/work/pulse, code: github.com/Bhavyamandviya/Pulse",
    ],
  },
  {
    id: "huddle",
    keys: ["huddle", "socket.io", "socketio", "multiplayer", "live cursors", "cursors", "real-time board", "realtime board", "spec board", "spec", "specs", "prd", "acceptance criteria", "ai teammate", "collaborative editing"],
    replies: [
      "Huddle is one of Bhavya's personal open-source builds: a real-time spec board. People edit cards together over WebSockets (Node.js and Socket.IO) with live presence and cursors, and an AI teammate with its own cursor streams acceptance criteria into cards for everyone at once, flags contradicting specs and answers @ai in threads. Open the live demo in two tabs: huddle-eight-nu.vercel.app/b/checkout-v2 (the first connect can take up to a minute while the free server wakes). Case study: portfolio-bhavya.vercel.app/work/huddle, code: github.com/Bhavyamandviya/Huddle",
    ],
  },
  {
    id: "evalboard",
    keys: ["evalboard", "eval board", "observability", "llm observability", "evals", "eval", "evaluation", "evaluations", "regression", "regressions", "llm judge", "golden set", "golden dataset", "prompt versions", "prompt version", "tracing", "traces", "mongodb", "mongo", "llm cost", "llm costs"],
    replies: [
      "Evalboard is one of Bhavya's personal open-source builds: LLM observability and regression evals on MongoDB. A two-line TypeScript SDK traces every Anthropic call, a dashboard shows cost, latency, errors and feedback per feature and prompt version with a live feed, and regression suites with an LLM judge catch a prompt that gets worse before it ships. Built with React, Node.js, Express and MongoDB. Live demo: evalboard-kv08.onrender.com (the first visit can take about a minute while the free server wakes), case study: portfolio-bhavya.vercel.app/work/evalboard, code: github.com/Bhavyamandviya/evalboard",
    ],
  },
  {
    id: "ai",
    keys: ["ai feature", "ai features", "llm", "gpt", "openai", "claude", "gemini", "rag", "chatbot", "ai assistant", "ai agent", "machine learning", "genai", "generative", "prompt"],
    replies: [
      "AI is Bhavya's main focus: chat over your own data with citations, AI assistants, multi-agent workflows, report generation and voice, wired into your product with usage tracking and guardrails. PollStream and Tracer are good examples.",
    ],
  },
  {
    id: "wurk",
    keys: ["wurkforce", "wurksafe", "workforce", "data intake", "hr", "time tracking", "sftp", "forsta"],
    replies: [
      "These are Softwurk products, so company work rather than personal projects. At Softwurk, Bhavya works on WurkForce (workforce management with real-time team chat; he led its UI redesign) and built WurkSafe from scratch: secure data-intake portals that clean files and deliver them to S3, Azure or SFTP without keeping a copy, with Stripe billing.",
    ],
  },
  {
    id: "icai",
    keys: ["icai", "wirc", "baroda", "chartered accountant", "chartered accountants", "ca portal"],
    replies: [
      "Bhavya built the WIRC of ICAI portal (wirc-icai.org) for 15,000+ Chartered Accountants, with a job portal, events and fee payments, and the Baroda Branch of ICAI portal (baroda-icai.org). Both were client work he built while employed at Amitaujas LLP, not personal projects.",
    ],
  },
  {
    id: "experience",
    keys: ["experience", "years", "worked", "career", "background", "softwurk", "webbrains", "amitaujas", "resume", "cv", "companies", "previous", "job"],
    replies: [
      "Bhavya has 3.5+ years shipping SaaS. He's at Softwurk (UK) now, building PollStream and WurkForce. Before that, at Webbrains, he led 10+ web apps for 25,000+ users with 50+ APIs at 99.9% uptime, and at Amitaujas he built web and mobile apps. His resume is on the site.",
    ],
  },
  {
    id: "skills",
    keys: ["stack", "tech", "technology", "technologies", "skills", "react", "next", "nextjs", "node", "nodejs", ".net", "dotnet", "c#", "typescript", "javascript", "postgres", "postgresql", "mongodb", "database", "react native", "tailwind", "signalr", "websocket", "websockets", "stripe", "docker", "aws"],
    replies: [
      "His core stack is React, Next.js and TypeScript on the front, Node.js and ASP.NET Core on the back, PostgreSQL, Prisma and MongoDB for data, plus SignalR for real-time, Stripe and Razorpay for payments, Docker, AWS S3, and LLM APIs for AI features.",
    ],
  },
  {
    id: "availability",
    keys: ["available", "availability", "free", "hours", "timezone", "time zone", "start", "when can", "part time", "part-time", "full time", "full-time", "schedule", "overlap"],
    replies: [
      "Yes, Bhavya is taking on freelance and contract work now, about 40 hours a week. He's in India (IST) and overlaps with US mornings and UK/EU afternoons.",
    ],
  },
  {
    id: "process",
    keys: ["process", "how do you work", "how does he work", "with clients", "clients", "engagement", "onboarding", "steps", "timeline", "milestones", "demo", "demos", "handover", "how long"],
    replies: [
      "His process is simple: a free 15-minute intro call, a fixed-scope plan with milestones and price, weekly demos on a staging link, then launch and handover with docs and support.",
    ],
  },
  {
    id: "services",
    keys: ["services", "offer", "what does he do", "what do you do", "what does bhavya build", "what can", "help with", "build", "saas", "dashboard", "dashboards", "real-time", "realtime", "internal tool"],
    replies: [
      "Bhavya helps in three ways: adding AI features to an existing SaaS, building MVPs end to end (Next.js or React, Node or .NET, Postgres, auth, Stripe and an admin panel), and real-time dashboards and internal tools.",
    ],
  },
  {
    id: "contact",
    keys: ["contact", "email", "e-mail", "mail", "phone", "linkedin", "reach", "call", "whatsapp", "talk to", "speak to", "get in touch", "book"],
    replies: [
      "You can reach Bhavya at mandviyabhavya@gmail.com or on LinkedIn (linkedin.com/in/bhavya2617). Or leave your name and email here and he'll email you personally, usually within a day.",
    ],
  },
  {
    id: "about",
    keys: ["who", "about", "bhavya", "introduce", "yourself", "tell me about"],
    replies: [
      "Bhavya is an AI full-stack engineer in India with 3.5+ years shipping SaaS in React, Next.js, Node and .NET. He built the PollStream frontend, open-sourced Tracer and now helps founders add AI features and launch MVPs.",
    ],
  },
  {
    id: "personal",
    keys: [
      "personal project", "personal projects", "personal build", "personal builds", "side project", "side projects", "own projects", "his own", "built himself",
      "open source", "open-source", "opensource", "github projects", "hobby", "solo project", "solo projects",
    ],
    replies: [
      "Bhavya's personal open-source builds are Tracer (multi-agent research with verified citations, portfolio-bhavya.vercel.app/work/tracer), Pulse (Stripe revenue analytics with an SQL agent, portfolio-bhavya.vercel.app/work/pulse) Huddle (a real-time spec board with an AI teammate, portfolio-bhavya.vercel.app/work/huddle) and Evalboard (LLM observability and regression evals, portfolio-bhavya.vercel.app/work/evalboard). He designed and built each one himself, and each has a live demo and public code on GitHub. Want details on one?",
    ],
  },
  {
    id: "client",
    keys: [
      "client work", "client project", "client projects", "for clients", "past clients", "company work", "company projects", "professional work", "professional projects",
      "employer", "employers", "client section", "clients section", "built for clients", "built through", "at work", "commercial", "production apps", "real clients", "paid work",
    ],
    replies: [
      "His client and company work, built as an employee: at Softwurk, PollStream (the whole frontend and the Siren backend; case study at portfolio-bhavya.vercel.app/work/pollstream), WurkForce and WurkSafe; and at Amitaujas LLP, the WIRC of ICAI and Baroda ICAI portals. They are all in the Client work section: portfolio-bhavya.vercel.app/#client-work. Separately, Tracer, Pulse, Huddle and Evalboard are his own open-source builds. Which would you like to hear about?",
    ],
  },
  {
    id: "portfolio",
    keys: ["portfolio", "projects", "project list", "has he built", "he built", "github", "examples", "case study", "case studies", "work samples", "your work", "his work", "what has he made", "built so far"],
    replies: [
      "Two kinds. Personal open-source builds he made himself: Tracer (multi-agent research), Pulse (Stripe revenue analytics with an SQL agent) Huddle (a real-time board with an AI teammate) and Evalboard (LLM observability and evals), each with a live demo and a case study (portfolio-bhavya.vercel.app/work/tracer, /work/pulse, /work/huddle and /work/evalboard). Client and company work as an employee: PollStream, WurkForce and WurkSafe at Softwurk (PollStream case study at portfolio-bhavya.vercel.app/work/pollstream), and the WIRC and Baroda ICAI portals at Amitaujas. Which would you like to hear about?",
    ],
  },
  {
    id: "thanks",
    keys: ["thanks", "thank you", "thx", "cheers", "appreciate", "great", "awesome", "cool", "perfect"],
    replies: ["You're welcome! Anything else you'd like to know about Bhavya's work?", "Happy to help! Is there anything else I can tell you?"],
  },
  {
    id: "greeting",
    keys: ["hi", "hello", "hey", "hiya", "yo", "good morning", "good afternoon", "good evening", "namaste", "howdy"],
    replies: [
      "Hey! 👋 I'm Bhavya's assistant. Are you building something, or just looking around his work?",
      "Hi there! I can tell you about Bhavya's work or pass him a message. What brings you here?",
    ],
  },
  {
    id: "bye",
    keys: ["bye", "goodbye", "see you", "later", "that's all", "thats all"],
    replies: ["Thanks for stopping by! If anything comes up, Bhavya's at mandviyabhavya@gmail.com. 👋"],
  },
];

// Specific topics beat generic ones ("tell me about PollStream" is about PollStream, not about Bhavya).
const WEIGHT = { evalboard: 3, personal: 3, client: 3, pollstream: 3, pulse: 2.5, huddle: 3, portfolio: 2.5, siren: 3, report: 3, tracer: 5, wurk: 3, icai: 3, pricing: 3, bot: 3, hire: 2.5, ai: 2, availability: 2, process: 2, about: 0.6, greeting: 0.5, thanks: 0.6, bye: 0.6 };

const FALLBACKS = [
  "I'm not totally sure about that one, but Bhavya can answer it himself. Would you like to leave your name and email so he can get back to you?",
  "Good question. I'd rather Bhavya answer that personally. Want to share your name and email so he can reply?",
];

const AFFIRM = /^(yes|yeah|yep|yup|sure|ok|okay|please|definitely|absolutely|of course|go ahead|sounds good)\b/i;
const NEGATE = /^(no|nope|nah|not now|not really|later|maybe later)\b/i;

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const norm = (s) => ` ${s.toLowerCase().replace(/[^a-z0-9#.+\s'-]/g, " ").replace(/\s+/g, " ").trim()} `;

function score(text, keys) {
  let total = 0;
  for (const k of keys) {
    const key = k.toLowerCase();
    if (key.includes(" ")) {
      if (text.includes(` ${key} `) || text.includes(` ${key}`)) total += 3;
    } else if (text.includes(` ${key} `)) {
      total += key.length <= 3 ? 1 : 2;
    } else if (key.length >= 5 && text.includes(` ${key}`)) {
      total += 1; // prefix match: "dashboards" ~ "dashboard"
    }
  }
  return total;
}

/**
 * Answers the last visitor message without any external AI.
 * @param {{role:string, content:string}[]} history
 * @param {{ savedEmail?: string|null }} opts
 * @returns {{ reply: string, topic: string, suggestForm: boolean }}
 */
export function localReply(history, { savedEmail = null } = {}) {
  const last = history.at(-1)?.content || "";
  const prevBot = [...history].reverse().find((m) => m.role === "assistant")?.content || "";
  const text = norm(last);
  const askedForEmail = /email/i.test(prevBot) && /\?/.test(prevBot);

  // Short follow-ups that only make sense with the previous turn.
  if (last.trim().split(/\s+/).length <= 4) {
    if (AFFIRM.test(last.trim())) {
      if (askedForEmail && !savedEmail) return { reply: "Great! What's your name and the best email to reach you?", topic: "affirm", suggestForm: true };
      if (/building/i.test(prevBot)) return { reply: "Nice! What are you building? A sentence or two is plenty.", topic: "affirm", suggestForm: false };
    }
    if (NEGATE.test(last.trim()) && askedForEmail) {
      return { reply: "No problem at all. If you change your mind, he's at mandviyabhavya@gmail.com. Anything else you'd like to know?", topic: "decline", suggestForm: false };
    }
  }

  let best = null;
  let bestScore = 0;
  for (const t of TOPICS) {
    const s = score(text, t.keys) * (WEIGHT[t.id] ?? 1);
    if (s > bestScore) {
      best = t;
      bestScore = s;
    }
  }

  // A visitor describing their own project at length is a lead, even without the exact keywords.
  if ((!best || bestScore < 2) && last.length > 120) best = TOPICS.find((t) => t.id === "hire");

  if (!best) {
    return { reply: savedEmail ? "I'm not sure about that one, but I'll make sure Bhavya sees it. Anything else I can help with?" : pick(FALLBACKS), topic: "fallback", suggestForm: !savedEmail };
  }

  let reply = pick(best.replies);
  const wantsLead = best.lead && !savedEmail;
  if (wantsLead) reply += ` ${LEAD_ASK}`;
  return { reply, topic: best.id, suggestForm: wantsLead };
}
