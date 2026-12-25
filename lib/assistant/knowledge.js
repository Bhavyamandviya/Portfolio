// Turns lib/builds.js and profile.js into what the engine searches: subjects (things a visitor can ask about)
// and passages (single facts, each tied to a subject). Nothing is written twice here.
import { builtProjects } from "../builds.js";
import { SITE, buildNotes, clientWork, experience, person, process, services, skills } from "./profile.js";
import { clean, sentences, speller, stem, terms } from "./text.js";

const host = (url) => url?.replace(/^https?:\/\//, "").replace(/\/$/, "");
const lowerFirst = (s) => (/^[A-Z][a-z]+(?=[\s,]|$)/.test(s) && !/^(Claude|Stripe|Postgres|Next|Node|React)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

/** "16" + "Documents in the demo corpus" → "16 documents in the demo corpus" */
const statText = ({ num, label }) => (/^~?[\d.,–-]+[KkMm+%]?$/.test(num) ? `${num} ${lowerFirst(label)}` : `${label}: ${num}`);

export const builds = builtProjects.map((p) => {
  const notes = buildNotes[p.slug] || {};
  const s = p.study || {};
  return {
    id: p.slug,
    type: "build",
    name: p.name,
    names: [clean(p.name)],
    aliases: (notes.aliases || []).map(clean),
    tagline: (p.tag || "").replace(/^open source\s*·\s*/i, ""),
    summary: s.summary || p.text,
    live: host(p.live),
    code: host(p.github),
    caseStudy: p.study ? `${SITE}/work/${p.slug}` : null,
    stack: s.stackDetail || p.stack || [],
    facts: s.facts || [],
    how: s.how || [],
    features: s.features || p.points || [],
    hard: s.hard || [],
    problem: s.problem || [],
    stats: (s.stats || []).map(statText),
    liveNote: s.liveNote || "",
    notes,
    raw: p,
  };
});

export const clients = clientWork.map((c) => ({ type: "client", points: [], parts: [], ...c, names: c.aliases.map(clean), aliases: [] }));
export const parts = clients.flatMap((c) => c.parts.map((p) => ({ type: "part", ...p, parent: c, names: p.aliases.map(clean), aliases: [] })));
export const jobs = experience.map((j) => ({ type: "job", ...j, name: j.company, names: j.aliases.map(clean), aliases: [] }));
export const subjects = [...builds, ...clients, ...parts, ...jobs];
export const byId = Object.fromEntries(subjects.map((s) => [s.id, s]));

/* ---------- passages ---------- */

const passages = [];
const add = (subject, text, { title = "", weight = 1, kind = "fact" } = {}) => text && passages.push({ subject, text, title, weight, kind });

for (const b of builds) {
  const s = b.raw.study || {};
  b.how.forEach((h) => add(b, h.text, { title: h.title, weight: 1.25, kind: "how" }));
  b.hard.forEach((h) => add(b, h, { weight: 1.1 }));
  b.features.forEach((f) => add(b, f, { weight: 0.95 }));
  (b.raw.points || []).forEach((f) => add(b, f, { weight: 1 }));
  (s.gallery || []).forEach((g) => add(b, g.caption, { title: g.title, weight: 0.8 }));
  b.problem.forEach((t) => add(b, t, { weight: 0.75 }));
  b.stats.forEach((t) => add(b, t, { weight: 1.05, kind: "stat" }));
  [...sentences(b.summary), ...sentences(s.howNote), ...sentences(b.liveNote), ...(b.notes.extra || [])].forEach((t) => add(b, t, { weight: 0.95 }));
}
for (const c of clients) {
  [...sentences(c.summary), ...c.points].forEach((t) => add(c, t));
}
for (const p of parts) add(p, p.text, { title: p.name });
for (const j of jobs) j.points.forEach((t) => add(j, t, { weight: 1.05 }));

for (const p of passages) {
  p.terms = new Set(terms(clean(`${p.title} ${p.text}`)));
  p.titleTerms = new Set(terms(clean(p.title)));
}

const df = new Map();
for (const p of passages) for (const t of p.terms) df.set(t, (df.get(t) || 0) + 1);
const idf = (t) => Math.log(1 + passages.length / (1 + (df.get(t) || 0)));

// A few words visitors use for words the portfolio uses.
const SAME = { verify: "check", verifi: "check", validat: "check", file: "document", articl: "document", paper: "document", doc: "document", text: "document", fast: "latency", speed: "latency", cite: "citation", disagre: "contradiction", conflict: "contradiction", contradict: "contradiction", contradictory: "contradiction", secur: "safety", safe: "safety", graph: "chart", load: "connect", slow: "connect", wake: "sleep", twic: "retry", duplicat: "retry", doubl: "retry" };
const variants = (t) => [t, stem(SAME[t] || t)];

/**
 * The facts that best match some query terms. `score` is the share of the question's (weighted) words found in the
 * fact, so words the portfolio has never heard of pull it down: that's how the assistant knows it doesn't know.
 */
export function search(queryTerms, { only = null, counting = false } = {}) {
  const q = [...new Set(queryTerms)];
  const total = q.reduce((n, t) => n + idf(variants(t).find((v) => df.has(v)) || t), 0);
  if (!total) return [];
  return passages
    .filter((p) => (!only || only.includes(p.subject)) && (counting || p.kind !== "stat"))
    .map((p) => {
      let hit = 0;
      let matched = 0;
      for (const t of q) {
        const v = variants(t).find((x) => p.terms.has(x));
        if (!v) continue;
        matched++;
        hit += idf(v) * (p.titleTerms.has(v) ? 1.3 : 1);
      }
      return { passage: p, matched, coverage: hit / total, score: (hit / total) * p.weight };
    })
    .filter((r) => r.matched)
    .sort((a, b) => b.score - a.score);
}

/* ---------- technologies ---------- */

const TECH_ALIAS = {
  postgres: "postgresql", mongo: "mongodb", node: "nodejs", ts: "typescript", tailwind: "tailwindcss", dotnet: "aspnetcore", aspnet: "aspnetcore", csharp: "aspnetcore",
  llms: "aiagents", expressjs: "express", sse: "serversentevents", anthropic: "claude", aws: "awss3", s3: "awss3", chatgpt: "openai", gpt: "openai", websockets: "websocket", realtime: "websocket",
};
const techKey = (s) => {
  const k = clean(s.replace(/\(.*?\)/g, "").replace(/\s(API|SDK)$/i, "").replace(/\s\d+(\.\d+)?$/, "")).replace(/\s/g, "");
  return TECH_ALIAS[k] || k;
};

export const skillNames = Object.values(skills).flat();
const techs = new Map(); // key → { label, usedIn }
for (const s of skillNames) techs.set(techKey(s), { label: s.replace(/\s*\(.*?\)/, ""), skill: true, usedIn: [] });
for (const p of [...builds, ...clients]) {
  const list = [...p.stack, ...(p.raw?.stack || [])];
  for (const t of list) {
    const k = techKey(t);
    if (!techs.has(k)) techs.set(k, { label: t.replace(/\s\d+(\.\d+)?$/, ""), skill: false, usedIn: [] });
    const e = techs.get(k);
    if (!e.usedIn.includes(p)) e.usedIn.push(p);
  }
}

// Socket.IO and SignalR are how the projects do WebSockets.
for (const k of ["socketio", "signalr"]) for (const p of techs.get(k)?.usedIn || []) if (!techs.get("websocket").usedIn.includes(p)) techs.get("websocket").usedIn.push(p);

/** Technologies visitors ask about that the portfolio doesn't list. Recognised so we can say so plainly. */
const OTHER_TECH = new Set(
  `python django flask fastapi flutter dart vue vuejs nuxt angular svelte java spring kotlin swift php laravel wordpress ruby rails golang rust kubernetes gcp
  terraform firebase supabase redis kafka rabbitmq elasticsearch tensorflow pytorch pandas unity solidity blockchain web3 shopify webflow magento drupal salesforce
  sap figma power tableau cobol scala elixir perl matlab dynamodb cassandra neo4j jenkins ansible electron bubble zapier n8n pinecone weaviate llamaindex crewai langgraph azure`.split(/\s+/)
);
OTHER_TECH.delete("power");

/** Technologies named in a cleaned question. */
export function findTech(q) {
  const w = q.split(" ");
  const found = new Map();
  const unknown = [];
  for (let i = 0; i < w.length; i++) {
    let hit = null;
    for (let n = 3; n >= 1 && !hit; n--) {
      const raw = w.slice(i, i + n).join("");
      if (i + n > w.length || raw.length < 2) continue;
      const k = TECH_ALIAS[raw] || raw;
      if (techs.has(k)) hit = [k, n];
    }
    if (hit) {
      found.set(hit[0], techs.get(hit[0]));
      i += hit[1] - 1;
    } else if (OTHER_TECH.has(w[i])) unknown.push(w[i]);
  }
  return { known: [...found.values()], unknown };
}

const DATABASES = /^(postgres|mongo|mysql|sql server|sqlite|redis)/i;
export const databaseOf = (p) => p.stack.filter((t) => DATABASES.test(t));

/* ---------- spelling ---------- */

const intentWords = `price pricing cost charge quote budget hourly rate rates estimate available availability hire hiring freelance freelancer contract contact email phone
  whatsapp linkedin resume experience background skills stack technology technologies database portfolio projects github opensource casestudy personal client clients company
  services process timeline milestones features challenge challenges architecture citation citations documents webhook webhooks dashboard agent agents stripe thanks thank hello
  startup website mobile platform developer engineer bhavya mandviya timezone overlap schedule handover employer companies career demo live link links source code realtime
  portfolio assistant chatbot chatgpt claude after launch maintenance support rough ballpark figure`.split(/\s+/);
const names = subjects.flatMap((s) => [...s.names, ...s.aliases]).flatMap((n) => n.split(" "));
const techWords = [...techs.keys(), ...Object.keys(TECH_ALIAS), ...OTHER_TECH, ...skillNames.flatMap((s) => clean(s).split(" "))];
const vocab = passages.flatMap((p) => clean(`${p.title} ${p.text}`).split(" "));
const spell = speller([...names, ...intentWords, ...techWords], vocab);

export const fix = spell.fix;
/** Is this stem a word the portfolio (or a keyword list) knows? */
const knownStems = new Set([...names, ...intentWords, ...techWords, ...vocab].map(stem));
export const isKnownTerm = (t) => knownStems.has(t) || knownStems.has(variants(t)[1]);

export { SITE, person, process, services, skills, passages };
