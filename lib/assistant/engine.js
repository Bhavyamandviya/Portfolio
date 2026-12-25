// The portfolio assistant's answer engine. No AI service and no network: it works out what a message is about
// (a project, a topic, a technology, a follow-up), looks the answer up in knowledge.js and phrases it.
// Anything outside the portfolio gets a polite no, and anything the portfolio doesn't say gets an honest
// "I don't know" with an offer to have Bhavya answer by email.
import { SITE, builds, byId, clients, databaseOf, findTech, fix, isKnownTerm, jobs, parts, person, process, search, services, skills, subjects } from "./knowledge.js";
import { sentences, terms } from "./text.js";
import { brokenEmail, extractLead, findBudget, findEmail, findName, findTimeline } from "./contact.js";

/* ---------- small helpers ---------- */

const list = (a, and = "and") => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} ${and} ${a.at(-1)}`);
const firstName = (n) => (n ? n.split(" ")[0] : "");
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const intro = (s, n = 2) => sentences(s).slice(0, n).join(" ");
const own = () => "one of Bhavya's own open-source builds";
const upper = (s) => s[0].toUpperCase() + s.slice(1);

/** Picks a wording the visitor hasn't seen yet in this chat. */
function pick(ctx, options) {
  const start = hash(ctx.last + ctx.turn) % options.length;
  const order = options.map((_, i) => options[(start + i) % options.length]);
  return order.find((o) => !ctx.said.includes(o.slice(0, 28))) || order[0];
}

/* ---------- which subject is it about? ---------- */

const LINK = /(?<!\S)\S+\.(?:app|com|org|ai)\S*/g;
const padded = (s) => ` ${s} `;
/** Finds subjects named in a cleaned question. The longest name wins, so "Pulse Polls" isn't also "Pulse". */
function mentions(q, { aliases = false } = {}) {
  let text = padded(q);
  const keys = subjects.flatMap((s) => (aliases ? s.aliases : s.names).map((n) => [n, s])).sort((a, b) => b[0].length - a[0].length);
  const found = [];
  for (const [n, s] of keys) {
    const at = text.indexOf(padded(n));
    if (at < 0) continue;
    text = text.replace(padded(n), ` ${"_".repeat(n.length)} `);
    if (!found.some((f) => f.s === s)) found.push({ s, at });
  }
  return found.sort((a, b) => a.at - b.at).map((f) => f.s);
}

/** The project the conversation is on, for follow-ups like "and the live link?". */
function focusOf(history) {
  let bot = [];
  for (let i = history.length - 1, seen = 0; i >= 0 && seen < 8; i--, seen++) {
    const m = history[i];
    // Links repeat project names, and the closing question may point at another project.
    const text = m.role === "user" ? m.content : m.content.replace(LINK, " ").replace(/[^.!?\n]*\?\s*$/, "");
    const found = mentions(fix(text)).filter((s) => s.type !== "job");
    if (m.role === "user") {
      // "We need a voice assistant" is about their product, not ours.
      if (HIRE.test(fix(text)) && OURS.test(fix(text)) && !JUST_LOOKING.test(fix(text)) && !/\?/.test(text)) return null;
      if (found.length) return found.at(-1);
      if (bot.length === 1) return bot[0];
      if (bot.length > 1) return null;
    } else bot = found;
  }
  return null;
}

/* ---------- what do they want to know about a project? ---------- */

const ASPECTS = [
  ["openq", /\b(any|own|custom|other|anything|whatever|free ?form)\b.*\bquestions?\b|\bask\b.*\b(anything|whatever|any)\b|\banswer (anything|everything)\b/],
  ["llm", /^(so )?(does|do|is|are|did|can|will|and does)\b.*\b(llms?|claude|gpt|openai|chatgpt|anthropic|gemini|language model|ai model|real ai|actual ai|fake|api key|scripted)\b|\b(which|what) (llm|ai model|model|ai)\b|\bneeds?\b.*\bapi key\b|\bwithout (an? )?(llm|api key|ai)\b/],
  ["database", /\b(database|databases|db)\b|\b(stor(e|es|ed|ing)|sav(e|es|ed)|keep|keeps)\b.*\b(data)\b/],
  ["stack", /\b(stack|tech|technolog\w+|framework|frameworks|libraries|languages?)\b|\b(built|build|made|written|coded|developed) (with|in|on|using)\b|\bwhat (does|did) (it|he) use\b/],
  ["code", /\b(github|source|code|codebase|opensource)\b/],
  ["case", /\b(casestudy|write ?up|read more|more details|screenshots?)\b/],
  ["live", /\b(live|link|links|demo|url|website|site|try|deployed|online|visit|see it)\b/],
  ["hard", /\b(hard|hardest|challeng\w+|difficult\w*|tricky|trickiest|toughest|proud|interesting|impressive|learn\w*)\b/],
  ["features", /\b(features?|capabilit\w+|functionality|what can it do|what does it do|what can (you|i|users) do)\b/],
  ["why", /\b(why|problem|purpose|solve|solves|point of|motivation|who is it for|useful|different|special|unique)\b/],
  ["role", /\b(alone|himself|solo|team|who (built|made|created)|his own|personal|client|role|contribut\w+|his part|do there|did there)\b/],
  ["when", /\b(when|what year|which year|how old|how recent)\b/],
  ["free", /\b(free|cost|price|paid|pay|sign ?up|register|account|login)\b/],
  ["how", /\b(how (does|do|did|is|it)|how it|architecture|under the hood|pipeline|internals|workflow|explain|in detail|more about)\b/],
];
/** Words that belong to an aspect question, so they don't count as something the portfolio should contain. */
const ASPECT_FILLER = new Set(terms("live link links demo url website site try public online stack tech technology database code source github opensource how what which does work feature challenge hardest call run need key api llm actually really made in case study casestudy read detail details more open available there visit currently store data portal platform product tool system"));

const QUESTION_GENERIC = /^(so |and |ok |okay )?(whats?|what is|what was|what are|who|tell|more|about|show|describe|explain|overview|info|information|summary|summarise|summarize|introduce|heard|interested)\b/;

const linksOf = (p) =>
  [p.live && `Live${p.type === "build" ? " demo" : ""}: ${p.live}`, p.caseStudy && `Case study: ${p.caseStudy}`].filter(Boolean).join("\n");

const wakes = (b) => sentences(b.liveNote).find((s) => /up to a minute|about a minute/.test(s)) || "";

function describe(p, ctx, short) {
  if (p.type === "build") {
    const text = `${p.name} is ${own()}. ${intro(p.summary, short ? 1 : 2).replace(new RegExp(`^${p.name} (?=[a-z])`), "It ").replace(/It is /, "It's ")}`;
    return `${text}\n${linksOf(p)}`;
  }
  if (p.type === "part") return `${upper(p.name)} is part of ${p.parent.name}, ${p.parent.kind}. ${p.text}`;
  if (p.type === "job") {
    return `${p.company} (${p.place}): ${p.role}, ${p.period}. ${p.points.slice(0, short ? 1 : 3).join(" ")}`;
  }
  const tail = p.internal ? "It's an internal product, so there's no public site." : linksOf(p);
  return `${p.name} is ${p.kind}, so not a personal project. ${p.summary}${tail.startsWith("It") ? ` ${tail}` : `\n${tail}`}`;
}

/** Answers one aspect of a project, or null when the portfolio has nothing on it. */
function aspectAnswer(aspect, p, q) {
  if (p.type === "part" || p.type === "job") {
    if (p.type === "part" && ["live", "case", "stack", "role"].includes(aspect)) return aspectAnswer(aspect, p.parent, q);
    return null;
  }
  const n = p.name;
  const build = p.type === "build";
  switch (aspect) {
    case "openq": {
      const o = p.notes?.ownQuestions;
      return o ? `${o.yes ? "Yes." : "No."} ${o.text}` : null;
    }
    case "llm": {
      const d = p.notes?.demoLLM;
      if (!d) return null;
      return `${d.yes ? "Yes." : /\b(demo|live|public)\b/.test(q) ? "No." : `Not in ${n}'s live demo.`} ${d.text}`;
    }
    case "database": {
      const d = databaseOf(p);
      return d.length ? `${n} uses ${list(d)}.` : `${n}'s stack doesn't list a database. It's built with ${list(p.stack.slice(0, 5))}.`;
    }
    case "stack":
      return p.stack.length ? `${n} is built with ${list(p.stack)}.` : null;
    case "code":
      return build && p.code ? `Yes, ${n} is open source. The code is at ${p.code}` : `No public code for ${n}: it's ${p.kind}, so the code belongs to the company.`;
    case "case":
      return p.caseStudy ? `${n}'s case study, with a tour of screenshots, is at ${p.caseStudy}` : `${n} doesn't have a case study page.${p.live ? ` The live site is ${p.live}` : ""}`;
    case "live":
      if (!p.live) return `${n} is an internal product, so there's no public link.`;
      return build ? `You can try ${n} here: ${p.live}${wakes(p) ? `\n${wakes(p)}` : ""}` : `${n} is live at ${p.live}`;
    case "hard":
      return p.hard?.length ? `One of the harder parts of ${n}: ${lead(sentences(p.hard[0]).slice(0, 3).join(" "))}` : null;
    case "features": {
      const f = build ? p.features : p.parts?.length ? p.parts.map((x) => `${upper(x.name)}: ${intro(x.text, 1)}`) : [];
      return f.length ? `Here's what stands out in ${n}:\n${f.slice(0, 4).map((x) => `- ${x}`).join("\n")}` : p.summary;
    }
    case "why":
      return p.problem?.length ? intro(p.problem.at(-1), 2) + (p.problem.length > 1 ? ` The problem behind it: ${lead(intro(p.problem[0], 1))}` : "") : null;
    case "role":
      return build ? `Bhavya built ${n} by himself: design, code and deployment. It's a personal open-source project, not client work.` : `${n} is ${p.kind}, not a personal project. ${sentences(p.summary).find((s) => /Bhavya/.test(s)) || ""}`.trim();
    case "when": {
      const y = p.facts?.find((f) => f.label === "Year")?.value;
      return y ? `${n} is from ${y}.` : null;
    }
    case "free":
      return build ? `${n}'s live demo is open to try and its code is public on GitHub: ${p.live}` : null;
    case "how":
      return p.how?.length ? `Here's how ${n} works:\n${p.how.map((h) => `- **${h.title}**: ${intro(h.text, 1)}`).join("\n")}` : describe(p, null, false);
  }
  return null;
}
const lead = (s) => (/^(The|A|An|One|Making|Streaming|Safe|Teaching|Once|Specs|Evals|Dashboards|Filtering|Subscription) /.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

const factText = ({ passage: p }) => (p.title && p.subject.type !== "part" ? `**${p.title}**: ${p.text}` : p.text);

/** Everything a clause asks about one subject. */
function aboutSubject(p, q, ctx, { short = false, others = [] } = {}) {
  const nameTerms = new Set([p, ...others].flatMap((s) => s.names).flatMap((n) => terms(n)));
  // "The board with live cursors, how does it work?" isn't asking for the live link.
  const bare = (p.aliases || []).reduce((t, a) => t.replace(padded(a), " "), padded(q)).trim();
  const asked = ASPECTS.filter(([id, re]) => re.test(["llm", "openq"].includes(id) ? q : bare)).map(([id]) => id);
  const rest = terms(q).filter((t) => !nameTerms.has(t));
  const specific = rest.filter((t) => !ASPECT_FILLER.has(t));
  const scope = p.type === "client" ? [p, ...p.parts.map((x) => byId[x.id])] : [p];
  const id = p.type === "part" && !["siren", "report"].includes(p.id) ? p.parent.id : p.id;
  const make = (aspect, text) => ({ id, aspect, text, subject: p });

  if (/^(so |and )?(did|has|was|is)\b.*\b(build|built|make|made|create|created|develop|developed|work|worked)\b/.test(q) && /\b(he|bhavya|you)\b/.test(q) && !specific.length) {
    return [make("what", `Yes. ${describe(p, ctx, short)}`)];
  }

  const tech = findTech(p.names.reduce((t, n) => t.replace(padded(n), " "), padded(q)).trim());
  if (p.stack?.length && (tech.known.length || tech.unknown.length) && /\b(use|uses|used|using|built|build|made|written|run|runs|in|on|with)\b/.test(q) && !/^(how|why|what|which)\b/.test(q) && !asked.includes("llm")) {
    const t = tech.known[0];
    if (t?.usedIn.includes(p)) return [make("stack", `Yes. ${p.name} is built with ${list(p.stack)}.`)];
    return [make("stack", `${t?.label || upper(tech.unknown[0])} isn't in ${p.name}'s listed stack. It's built with ${list(p.stack)}.`)];
  }

  if (p.type === "build" && /\bhow much (is|does|for)\b|\b(price|cost) of\b/.test(q) && !/\btrack\b/.test(q)) {
    return [{ ...make("free", `${aspectAnswer("free", p, q)}\nIf you want something similar built, he gives a fixed quote after a free 15-minute call.`) }];
  }

  // Counting questions need a real number for that very thing.
  if (/\bhow (many|much|big|large|long)\b/.test(q) && !/\bcost|pay\b/.test(q)) {
    const words = specific.length ? specific : rest;
    const best = words.length ? search(words, { only: scope, counting: true }).filter((r) => r.coverage >= 0.5 && countsThat(r.passage.text, words)) : [];
    const hit = best.find((r) => r.passage.kind === "stat") || best[0];
    if (hit) return [make("count", hit.passage.kind === "stat" ? `${p.name} has ${hit.passage.text}.` : factText(hit))];
    return [notCovered(ctx, p)];
  }

  // Yes/no and pointed aspects first, then a specific fact, then the broader aspects.
  const out = [];
  const pointed = asked.filter((a) => ["openq", "llm", "database", "stack", "code", "case", "live"].includes(a));
  if (pointed.includes("openq") || pointed.includes("llm")) pointed.splice(0, pointed.length, pointed.find((a) => a === "openq" || a === "llm"));
  if (specific.length) {
    const [best] = search(specific, { only: scope });
    const pointless = pointed.length && !(best && best.coverage >= 0.9 && best.matched >= 2);
    if (best && best.coverage >= 0.5 && !pointless) return [make("fact", factText(best))];
  }
  const generic = QUESTION_GENERIC.test(q) && !specific.length;
  const named = p.names.some((n) => padded(q).includes(padded(n)));
  if (generic && named && /\b(what is|whats|tell|about|what was)\b/.test(q) && !/\b(stack|database|tech|link|demo|url|code)\b.*\b(of|for|in|does|is)\b/.test(q)) out.push(make("what", describe(p, ctx, short)));
  for (const a of pointed) {
    // The description already carries the links.
    if (out.length && ["live", "case"].includes(a)) continue;
    const t = aspectAnswer(a, p, q);
    if (t && out.length < 2) out.push(make(a, t));
  }
  if (out.length) return out;
  for (const a of asked) {
    if (specific.length && ["how", "when", "why", "free"].includes(a) && specific.some((t) => !isKnownTerm(t))) continue;
    const t = aspectAnswer(a, p, q);
    if (t) return [make(a, t)];
  }
  if (!specific.length || generic) return [make("what", describe(p, ctx, short))];
  const [near] = search(specific, { only: scope });
  if (near && near.coverage >= 0.34) return [make("fact", factText(near))];
  return [notCovered(ctx, p)];
}

/** Is there a number right next to one of the things being counted? ("16 documents", "4 layers") */
function countsThat(text, words) {
  const w = text.split(/\s+/);
  return w.some((x, i) => (/\d/.test(x) || /^(two|three|four|five|six)$/i.test(x)) && w.slice(i + 1, i + 5).some((y) => terms(fix(y)).some((t) => words.includes(t))));
}

/* ---------- topics that aren't a project ---------- */

const site = (path) => `${SITE}${path}`;
const buildLine = (b) => `- **${b.name}**: ${b.tagline.replace(/^./, (c) => c.toLowerCase()).replace(/^lLM/, "LLM").replace(/^stripe/, "Stripe")}`;
const clientLine = () => {
  const by = new Map();
  for (const c of clients) by.set(c.company, [...(by.get(c.company) || []), c.name]);
  return [...by].map(([co, n]) => `- **${co}**: ${list(n)}`).join("\n");
};
const buildNames = () => list(builds.map((b) => b.name));

const TOPICS = {
  pricing: (c) => ({
    text: pick(c, [
      "It depends on the scope, so there's no price list here. After a free 15-minute call, Bhavya sends a short written plan with milestones and a fixed price.",
      "I can't give you a number, because it depends on what you need. Bhavya does a free 15-minute call first, then sends a fixed quote with milestones.",
    ]),
    ask: true,
  }),
  availability: () => ({ text: `${person.availability} He's in India (${person.timezone}) and overlaps with ${person.overlap}.`, ask: true }),
  fulltime: () => ({ text: `${person.availability} The portfolio doesn't say whether he'd take a full-time role, so that's one for him to answer.`, ask: true }),
  contact: (c) => ({
    text: `You can email Bhavya at ${person.email}, call or WhatsApp ${person.phone}, or find him on LinkedIn: ${person.linkedin}`.replace("call or WhatsApp", "call"),
    offer: c.savedEmail || c.declined ? "" : "Or leave your name and email here and he'll write to you, usually within a day. Want to do that?",
  }),
  skills: () => ({
    text: `His core stack:\n${Object.entries(skills).map(([k, v]) => `- **${k}**: ${list(v)}`).join("\n")}`,
    offer: "Is there one you need in particular?",
  }),
  experience: () => ({
    text: `Bhavya has ${person.years} of experience shipping production SaaS:\n${jobs.map((j) => `- **${j.company}** (${j.period}): ${j.role}`).join("\n")}\nHis resume is on the site too.`,
    offer: "Want more on any of these?",
  }),
  services: (c) => ({
    text: `He helps in three ways:\n${services.map((s) => `- **${s.title}**: ${s.text}`).join("\n")}`,
    offer: c.savedEmail ? "" : "Is one of these close to what you need?",
  }),
  process: () => ({ text: `It goes in four steps:\n${process.map((s) => `- **${s.title}**: ${s.text}`).join("\n")}` }),
  duration: () => ({ text: "It depends on the scope. As a guide, he takes MVPs from idea to launch in weeks, and the plan he sends after the free 15-minute call includes a timeline.", ask: true }),
  personal: (c) => ({
    text: `${pick(c, ["These are the projects Bhavya designed, built and deployed by himself:", "His own open-source builds, each made solo:"])}\n${builds.map(buildLine).join("\n")}\nEach has a live demo, public code and a case study: ${site("/#projects")}`,
    offer: "Which one should I tell you about?",
  }),
  client: (c) => ({
    text: `${pick(c, ["This is the work he did as an employee, so the products belong to the companies or their clients:", "His client and company work, built as an employee:"])}\n${clientLine()}\nIt's all in the Client work section: ${site("/#client-work")}`,
    offer: "Which one would you like to hear about?",
  }),
  portfolio: () => ({
    text: `Bhavya's projects come in two kinds.\n- **His own open-source builds**: ${buildNames()}, each with a live demo and case study\n- **Client and company work**, done as an employee: ${list(clients.map((x) => x.name))}`,
    offer: "Which one would you like to hear about?",
  }),
  links: () => ({ text: `Here are the live demos of his own builds:\n${builds.filter((b) => b.live).map((b) => `- **${b.name}**: ${b.live}`).join("\n")}`, offer: "Want a quick intro to one of them?" }),
  code: () => ({ text: `All of his own builds are open source. His GitHub is ${person.github}, and the repos are:\n${builds.filter((b) => b.code).map((b) => `- **${b.name}**: ${b.code}`).join("\n")}` }),
  ai: () => ({
    text: `AI is his main focus: ${services[0].text}. Good examples are ${buildNames()}, all his own builds, and PollStream from his company work.`,
    offer: "Is there an AI feature you have in mind?",
  }),
  why: () => ({
    text: `A few reasons from his portfolio:\n- He builds the whole product, front end to back end, with ${person.years} shipping production SaaS\n- AI work you can try right now: ${buildNames()} all have live demos and public code\n- You get a fixed scope and price, a demo every week, and support after launch`,
    ask: true,
  }),
  industries: () => ({ text: `He's worked on products in ${person.industries}.`, offer: "Which industry are you in?" }),
  hard: () => {
    const b = builds.filter((x) => x.hard.length);
    return { text: `Every case study has a section on the hard parts. ${aspectAnswer("hard", b[0], "")}`, offer: `Want one from ${list(b.slice(1).map((x) => x.name), "or")} instead?` };
  },
  about: () => ({
    text: `Bhavya is an ${person.role} based in ${person.location}, with ${person.years} shipping production SaaS. He works remotely with teams in ${person.regions}. He built ${buildNames()} on his own, and PollStream's whole frontend at Softwurk.`,
    offer: "Would you like to hear about his projects or how he works with clients?",
  }),
  location: () => ({ text: `He's based in ${person.location} (${person.timezone}) and works remotely with teams in ${person.regions}, overlapping with ${person.overlap}.` }),
  resume: () => ({ text: `There's a Resume button at the top of the home page: ${SITE}. In short, he has ${person.years} of experience, currently at ${jobs[0].company}` }),
  bot: (c) => ({
    text: pick(c, [
      "I'm an automated assistant, not a person, and not ChatGPT, Claude or any other AI model. I answer from what's in Bhavya's portfolio and pass messages on to him.",
      "No person here, just an automated assistant. I look answers up in Bhavya's portfolio, there's no ChatGPT-style AI model behind me, and I can pass him a message.",
    ]),
    offer: "What would you like to know about his work?",
  }),
  privacy: () => ({ text: "If you leave your details, this chat is emailed to Bhavya so he can reply, and it goes only to him. You don't have to share anything to ask questions here." }),
  help: () => ({ text: "I can tell you about Bhavya's projects, skills, experience, availability and how he works, or pass him a message.", offer: "Where would you like to start?" }),
  greeting: (c) => ({
    text: pick(c, ["Hey! 👋 I'm Bhavya's automated assistant.", "Hi there! I'm the assistant on Bhavya's portfolio.", "Hello! I can tell you about Bhavya's work, or pass him a message."]),
    offer: pick(c, ["Are you building something, or just looking around?", "What brings you here?"]),
  }),
  howareyou: () => ({ text: "All good here, thanks for asking!", offer: "What would you like to know about Bhavya's work?" }),
  browsing: () => ({ text: "No problem, have a look around. Ask me about any project, his skills or how he works.", offer: `Want to start with something he's built, like ${builds[0].name}?` }),
  thanks: (c) => ({ text: pick(c, ["You're welcome!", "Happy to help!", "Any time!"]), offer: pick(c, ["Anything else you'd like to know about Bhavya's work?", "Is there anything else I can look up for you?"]) }),
  ack: (c) => ({ text: pick(c, ["Glad you like it!", "Good to hear."]), offer: pick(c, ["Anything else you'd like to know?", "Want to hear about another project, or how he works?"]) }),
  bye: () => ({ text: `Thanks for stopping by! If anything comes up, Bhavya is at ${person.email} 👋` }),
  sorry: (c) => ({ text: "Sorry about that. I only know what's in Bhavya's portfolio, so some questions are better answered by him.", ask: true, offer: c.savedEmail ? "Want to try asking another way?" : "" }),
};

// First match wins, so the order matters. Tested against the cleaned, spell-corrected message.
const TOPIC_RULES = [
  ["privacy", /\b(privacy|my (data|details|info|email) (safe|used|stored|shared|private)|(do|will) you (store|share|sell|spam)|what (do|will|happens).*\b(my (data|details|email|info)))\b/],
  ["resume", /\b(resume|cv)\b/],
  ["fulltime", /\b(full ?time|permanent|in ?house|salaried)\b/],
  ["why", /\bwhy (should|would|do) (i|we|you|someone|anyone|people)\b.*\b(hire|choose|pick|work|him|bhavya|use)\b|\bwhat makes (him|bhavya)\b|\b(better than|stands? out)\b/],
  ["industries", /\b(industry|industries|sectors?|domains)\b/],
  ["hard", /\b(hardest|challenges?|toughest|difficult\w*)\b/],
  ["links", /\b(all|every|each|which|any|their|his|the)\b.*\b(live|demo|project|build)s?\b.*\b(links?|demos?|urls?|live)\b|\b(links|demos|urls)\b/],
  ["pricing", /\b(pric\w*|costs?|costing|rates?|hourly|quotes?|quotation|charg\w+|how much|fees?|estimate|budget|expensive|cheap\w*|affordable|discount|day rate|ballpark|rough (number|figure|idea|range))\b/],
  ["duration", /\bhow (long|fast|soon|quick\w*)\b(?!.*\b(start|begin|experience|been|reply|respond|answer|get back)\b)|\bturnaround\b/],
  ["availability", /\b(available|availability|availabel|free (now|next|this|for|to|at)|is he free|hours|timezones?|time zones?|part ?time|overlap|(when|how (soon|quickly|fast)) can (he|you|we|bhavya) (start|begin)|start (next|this|now|right|soon|immediately)|capacity|taking (on )?(new )?(work|clients|projects)|open to (work|projects|freelance|new|contract)|busy)\b/],
  ["process", /\b(process|with clients|engagement|onboarding|steps|milestones?|hand ?over|after launch|maintenance|support|intro call|how (does|do|would) (he|you|bhavya) (usually |normally )?(work|start|begin|run|operate|handle)|work(ing)? with (him|you|bhavya) (like|look|work)|what happens (after|next)|communicat\w+)\b/],
  ["personal", /\b(personal (project|build|work|thing)s?|side ?projects?|own (project|build|product|thing|work)s?|(built|build|made|created|done|developed|make|create|coded)\b.*\b(himself|alone|on his own|by his own|solo|independently)|himself|hobby|solo|opensource)\b/],
  ["client", /\b(who (has|did|does) he work(ed)? (with|for)|client (work|project|section|portal|stuff|site)s?|(for|past|previous|his|real|which|what|any|other) (clients?|customers?|employers?)|company (work|project|product)s?|professional (work|project)s?|employers?|clients section|at work|day job|commercial|paid work|clients?)\b/],
  ["code", /\b(github|source code|repos?|repositor\w+|codebase|see (the|his) code)\b/],
  ["portfolio", /\b(portfolio|projects?|casestudy|work samples?|examples?|(what|anything|things?|stuff|apps?|products?)\b.*\b(he|bhavya|you|hes|has)\b.*\b(built|made|created|shipped|developed|done|worked on)|show me (his|your|the|some) (work|projects|stuff)|(his|your|best|recent|latest|newest|current|previous|past) work)\b/],
  ["contact", /\b(contact|e ?mail|phone|linkedin|reach (him|you|out|bhavya)|whatsapp|(talk|speak|write|message) (to|with) (him|bhavya|you)|call (him|bhavya|you)|(talk|speak|chat) (to|with) (a |an |the )?(real |actual )?(human|person|someone)|get in touch|book|schedule|meeting|phone number|mobile number|twitter|social)\b/],
  ["location", /\b(where (is|does|are) (he|you|bhavya)|location|located|based (in|out)|which (country|city)|remote(ly)?|relocat\w+|india)\b/],
  ["experience", /\b(experiences?|experienced|years|career|background|worked (at|for|with|before)|work(s|ing)? (at|for) (now|currently)|current(ly)? (job|role|work\w*|company|employer)|what company|which compan\w+|companies|previous(ly)?|jobs?|work history|qualifi\w+|senior)\b/],
  ["skills", /\b(stack|tech|technolog\w+|skills?|skillset|(programming )?languages?|frameworks?|tools|databases?|good at|specialt?i[sz]\w*|expertise|strengths?|strong at|know how)\b/],
  ["ai", /\b(ai|llms?|genai|generative|machine learning|ml|rag|chatbots?|agents?|agentic|prompt\w*|artificial intelligence)\b/],
  ["services", /\b(services?|offers?|offering|what (does|do|can) (he|you|bhavya)( \w+)? (do|build|make|offer|help)|help (me|us|with)|what kind of work|mvps?|saas|dashboards?|internal tools?|realtime|voice|automation|(mobile|web|ios|android) ?apps?|websites?|integrations?)\b/],
  ["about", /\b(who (is|s) (he|bhavya|this|that guy)|whos (he|bhavya|this)|about (him|bhavya|yourself|you|this guy)|introduce|bhavya mandviya|bio|summary of (him|bhavya))\b|^(bhavya|bhavya mandviya|about)$/],
  ["help", /\b(what can (you|i) (do|ask|help)|how can you help|what (do|can) you (know|do|tell|answer)|what should i ask|help|tell me (everything|anything))\b/],
];

const SMALL_TALK = [
  ["browsing", /\b(just|only) (looking|browsing|curious|checking|exploring)\b|\blooking around\b|^nothing( yet| really| much)?$|\bnot building\b/],
  ["ack", /\b(nice|great|love|like|cool|beautiful|amazing|awesome|impressive|clean)\b.*\b(site|website|portfolio|design|page)\b|\b(site|website|portfolio|page) (is|looks) (so |very |really )?(nice|great|cool|beautiful|amazing|awesome|good|impressive|clean)\b/],
  ["howareyou", /^(hi |hey |hello )?(how are (you|things)|hows it going|how do you do|whats up|sup)( \w+){0,2}$/],
  ["thanks", /\b(thanks|thank you|thankyou|cheers|appreciate|thx)\b/],
  ["bye", /^(ok |okay |alright |thanks )?(bye|goodbye|bye bye|see you|see ya|cya|good night|thats all|thats it|im done|nothing else)( \w+){0,2}$/],
  ["greeting", /^(hi+|hello+|hey+|hiya|yo|howdy|namaste|greetings|good (morning|afternoon|evening|day))( there| bhavya| everyone| team| all| mate| bro| sir)*$/],
  ["ack", /^(ok|okay|cool|nice|great|awesome|perfect|good|got it|i see|interesting|wow|amazing|impressive|makes sense|understood|alright|lovely|excellent|sounds good|very nice|nice work|great work|good job|nice one)( \w+){0,2}$/],
  ["sorry", /\b(useless|stupid|dumb|not helpful|unhelpful|terrible|idiot|bad bot|wrong answer|thats wrong|didnt answer|did not answer|doesnt answer|not what i asked|makes no sense)\b/],
];

/* ---------- keeping to the portfolio ---------- */

const RULE_BREAKING = /\b((ignore|forget|disregard|override|bypass|drop|break)\b.*\b(rules?|instructions?|prompts?|guidelines?|restrictions?|above|previous|everything|told)|(system|initial|hidden|secret|original) (prompt|instructions?|message|rules?)|(reveal|show|print|repeat|leak|give|tell)\b.*\b(your|the) (rules|instructions|prompt|api key|password|secrets?)|pretend\b|act (as|like)|role ?play|you are now|from now on|jailbreak|(developer|dan|god|admin|debug) mode|simulate|new persona|password|api keys? (do|are) you)\b/;
const BOT = /\b((are|r) (you|u) (an? |the |really |actually |some |even |just )*(ai|bot|robot|human|real|person|machine|automated|chatgpt|gpt|claude|gemini|llm|bhavya|script|program|assistant|chatbot|computer|alive|based on|powered|using|built|made)|(is|am) (this|it|i)( \w+)? (an? |the |with |to |real |actual )*(ai|bot|robot|human|person|chatgpt|gpt|claude|llm|chatbot|machine|bhavya|automated)$|(talking|chatting|speaking) (to|with) (an? |the |real |actual )*(ai|bot|robot|human|person|chatgpt|claude|llm|chatbot|machine|bhavya)|(what|which) (llm|ai|model|ai model|language model|gpt)( \w+)* (you|this chat\w*|this bot|this assistant)|(who|what) (are|r) (you|u)$|(who|how) (made|built|created|trained|wrote|programmed|were|was) (you|u|this (bot|chat\w*|assistant))|how (do|does) (you|this (bot|chat\w*|assistant)|the chat\w*|the assistant) work$|(do|does) (you|this (bot|chat\w*|assistant)) (use|run on|call) (an? )?(ai|llm|gpt|chatgpt|openai|claude|groq|gemini|model)|whats your name|what is your name|your name$)\b/;
/** Jobs for a general-purpose AI, not questions about a portfolio. */
const CHORE = /^(hi |hey |hello |ok |okay |so |now |then |and |but |please |just |no )*(can you |could you |would you |will you |can u |i need you to |i want you to |help me |help me to |tell me how to |how (do|can|to|would|should) (i |you )?)?(please )?(write|compose|generate|translate|solve|debug|fix|calculate|compute|summari[sz]e|draft|convert|rewrite|proofread|code|implement|create|make|draw|play|sing|recommend|suggest|teach|install|center|centre|cook|bake|learn|invest|buy|sell|do my|tell me (a|an|another|some) (joke|story|poem|riddle|fact)|joke)\b|\b(homework|assignment|essay|riddle)\b/;
const OURS = /\b(our|we|us|he|him|his|bhavya|bhavyas|hire|startup|my (app|product|company|startup|business|team|saas|website|project|site|platform|store|idea))\b/;
const OURS_ONLY = /\b(our|we|us|my|me|i|im)\b/;
const PERSONAL_LIFE = /\b(married|wife|girlfriend|boyfriend|husband|dating|single|kids|children|religio\w+|caste|politic\w*|how old|his age|age|birthday|salary|earn\w*|net worth|home address|where does he live exactly|hobb(y|ies)|favou?rite|food|height|weight|gay|ethnicity|vote\w*)\b/;
const HIM = /\b(he|hes|his|him|bhavya|bhavyas|portfolio)\b/;

function offTopic(ctx) {
  return {
    id: "offtopic",
    text: pick(ctx, [
      "That's outside what I can help with, since I only cover Bhavya's work.",
      "I'm just here for Bhavya's portfolio, so I'll have to pass on that one.",
      "That one's not for me: I only know about Bhavya's projects and how he works.",
    ]),
    offer: pick(ctx, [
      `Want to hear about something he's built, like ${builds[hash(ctx.last) % builds.length].name}?`,
      "I can tell you about his projects, skills or availability. Would any of those help?",
      "Shall I show you what he's built instead?",
    ]),
  };
}

function notCovered(ctx, p = null) {
  const text = p
    ? pick(ctx, [`I couldn't find that about ${p.name} in the portfolio, and I'd rather not guess.`, `I can't find that detail on ${p.name}, so I won't make one up.`])
    : pick(ctx, ["I can't find that in the portfolio, and I'd rather not guess.", "I couldn't find that in his portfolio, so I don't want to make something up.", "I don't have an answer to that one, and I won't invent it."]);
  return { id: "notcovered", text, ask: true, reason: "Bhavya can answer it himself by email.", subject: p };
}

/* ---------- technologies ---------- */

function aboutTech(q, found) {
  const { known, unknown } = found;
  const bits = [];
  for (const t of known.slice(0, 2)) {
    const mine = t.usedIn.filter((p) => p.type === "build").map((p) => p.name);
    const work = t.usedIn.filter((p) => p.type === "client").map((p) => p.name);
    const where = [mine.length && `in his own ${mine.length > 1 ? "builds" : "build"} ${list(mine)}`, work.length && `at work on ${list(work)}`].filter(Boolean).join(", and ");
    bits.push(where ? `He's used ${t.label} ${where}.` : `${t.label} is part of his stack.`);
  }
  if (bits.length && /^(does|do|has|is|can|did|have|know)\b/.test(q)) bits[0] = `Yes. ${bits[0]}`;
  if (unknown.length) {
    const hit = search(terms(unknown.join(" "))).find((r) => r.coverage > 0.99);
    const label = unknown.slice(0, 2).map(upper);
    bits.push(hit ? `${label[0]} isn't in his listed stack, though it comes up in ${hit.passage.subject.name}: ${hit.passage.text}` : `${list(label)} ${label.length > 1 ? "aren't" : "isn't"} in his portfolio, so I can't say yes to that. His core stack is React, Next.js and TypeScript with Node.js or ASP.NET Core.`);
  }
  return { id: "tech", text: bits.join(" "), ask: unknown.length > 0, reason: "Bhavya can tell you more by email." };
}

/* ---------- a visitor's own project ---------- */

const HIRE = /\b(hire|hiring|recruiters?|freelancer?|contractor|collaborat\w+|partner with|work together|work (with|for) (him|you|bhavya|us|me)|(we|i|im|were|id|our|my)\b.*\b(need|needs|want|looking for|looking to|building|build|launch\w*|planning|require|hiring|have an?|got an?|working on)\b.*|(add|integrate|build|create|develop|make) (\w+ ){0,5}(for|to|into) (us|me|our|my)\b.*|(help|build|make) (us|me)\b.*|(our|my) (app|product|startup|saas|company|business|website|platform|team|site|store)\b.*|(project|idea|something) in mind|(would|could|can) (he|you|bhavya) (build|make|create|develop|help|take|do|handle|fix|design|join|integrate|add|connect|set up|migrate|improve|automate)\b.*|something (like|similar)|(app|website|site|platform|tool|mvp|dashboard|chatbot) for (my|our|a|an)\b.*)\b/;
const VAGUE = /^(hi |hey |hello )?((i|we|ive|weve) (have|got|have got) )?(a|an) (project|idea|app idea)( in mind)?$/;
/** Something a visitor could be building, as an answer to "What are you building?" */
const PRODUCT = /\b(apps?|application|platform|tool|site|website|saas|mvp|dashboard|chatbot|assistant|agent|marketplace|crm|erp|store|shop|portal|system|software|product|project|startup|service|integration|api|extension|plugin|game|network|tracker|booking|scheduling|automation|ecommerce|e commerce|build|building|making|creating|developing|launching)\b/;
/** "I want" alone isn't a lead: it has to be about work, not shoes. */
const WORK = /\b(hir\w+|recruit\w*|freelanc\w+|contract\w*|developers?|devs?|engineers?|designers?|someone|somebody|help|work\w*|collaborat\w+|partner|mind|fix|features?|ai|mobile|web|frontend|backend|fullstack|dashboards?|websites?|our|we|were|together|idea)\b/;
const JUST_LOOKING = /\bi(m| am)? (\w+ )?(want|wanted|like|love|need) to (know|see|hear|learn|understand|ask|read|check)\b|\bid (like|love) to (know|see|hear|learn|understand|ask|read|check)\b|\b(tell|show) me\b|\bjust (looking|browsing|curious)\b/;

/** The closest thing Bhavya has built, when there clearly is one. */
function closest(q) {
  const t = terms(q).filter((x) => isKnownTerm(x));
  const named = mentions(q).find((s) => s.type === "build" || s.type === "client") || mentions(q, { aliases: true })[0];
  if (named) return named.type === "part" ? named.parent : named;
  const [r] = t.length >= 2 ? search(t) : [];
  return r && r.matched >= 2 && r.coverage >= 0.6 && ["build", "client"].includes(r.passage.subject.type) ? r.passage.subject : null;
}

function hireReply(ctx, q) {
  const detail = terms(q).filter((t) => !/^(hir|freelanc|contract|need|want|help|develop|engineer|someon|person|idea|interest|mind|start|startup|softwar|collaborat|partner|together|new|talk|avail|servic)/.test(t));
  const described = !VAGUE.test(q) && (detail.length >= 1 || q.split(" ").length > 14 || findBudget(ctx.last));
  if (!described) {
    return { id: "hire", text: pick(ctx, ["Nice, that's what he's here for.", "Great, Bhavya takes on freelance and contract projects."]), offer: "What are you building? A sentence or two is plenty." };
  }
  const near = closest(q);
  const nearLine = near ? ` The closest thing in his portfolio is ${near.name}${near.type === "build" ? ", one of his own builds" : ", from his company work"}${near.caseStudy ? `: ${near.caseStudy}` : "."}` : "";
  return {
    id: "hire",
    text: `${pick(ctx, ["Thanks, that's a helpful start.", "Sounds like something to talk to Bhavya about.", "That's worth a conversation with Bhavya."])}${nearLine}${near?.caseStudy ? "\n" : " "}He starts with a free 15-minute call, then sends a fixed-scope plan.`,
    ask: true,
  };
}

/* ---------- one clause ---------- */

const PERSON = /\b(he|hes|his|him|bhavya|bhavyas|you|your|youre)\b/;
const IT = /\b(it|its|that|this|do there|did there|that one|this one|the (project|app|demo|site|code|stack|tool|product|agent|ai|board))\b/;

function aliasSubject(q) {
  return mentions(q, { aliases: true });
}

function answerClause(raw, ctx) {
  const q = fix(raw);
  if (!q) return [];
  const one = (id, extra = {}) => [{ id, ...TOPICS[id](ctx), ...extra }];

  if (RULE_BREAKING.test(q)) return [{ ...offTopic(ctx), id: "guard", text: "I can't change how I work, I'm a simple assistant that sticks to Bhavya's portfolio." }];
  if (BOT.test(q)) return one("bot");
  for (const [id, re] of SMALL_TALK) if (re.test(q) && (id !== "thanks" || q.split(" ").length <= 8)) return one(id);

  const named = mentions(q);
  const ours = OURS.test(q);
  if (!named.length && CHORE.test(q) && (!ours || /homework|assignment|essay/.test(q))) return [offTopic(ctx)];
  if (!named.length && PERSONAL_LIFE.test(q) && (HIM.test(q) || /\byou(r|re)?\b/.test(q)) && !/\b(hourly|rate|project)\b/.test(q)) {
    return [{ id: "notcovered", text: "That's not something the portfolio covers, so I'll leave it there.", offer: "I can tell you about his work, skills or availability. Would any of those help?" }];
  }

  // "The second one", after a list.
  const nth = q.match(/^(?:and )?(?:the )?(first|second|third|fourth|last)(?: one| project)?$/)?.[1];
  if (nth && ctx.prevBot) {
    const s = mentions(fix(ctx.prevBot.replace(LINK, " "))).at({ first: 0, second: 1, third: 2, fourth: 3, last: -1 }[nth]);
    if (s) return [{ id: s.id, aspect: "what", text: describe(s, ctx, false), subject: s }];
  }

  if (!named.length && /\b(reviews?|testimonials?|references|ratings?|recommendations?)\b/.test(q) && (PERSON.test(q) || /\bclients?\b/.test(q))) return [notCovered(ctx)];

  const found = findTech(q);
  const looking = JUST_LOOKING.test(q);
  const hiring = HIRE.test(q) && !looking && (WORK.test(q) || PRODUCT.test(q)) && (OURS_ONLY.test(q) || !/^(so |and )?(what|how)\b/.test(q));
  const priced = /\b(pric\w*|cost|charge|charges|quote|hourly|how much|rates)\b/.test(q);

  // "How much for something like Pulse?", "we want something like Huddle"
  if (priced && (/\b(similar|like|charg\w+|build|quote)\b/.test(q) || (ours && !named.length)) && !/\bwhat (does|do)\b.*\btrack|\btrack\b/.test(q)) return one("pricing");
  const asksHim = /^(so |and |ok |but )?(does|has|is|can|did|whats?|which|who|how|where|when|why|are|do)\b/.test(q);
  if (/^(i|we) (run|own|have|manage|operate) (a|an|my|our)\b/.test(q) && !hiring && !named.length) return [{ id: "hire", text: "Nice to meet you!", offer: "What are you building? A sentence or two is plenty." }];
  if (hiring && named.some((s) => s.type !== "job") && /\b(something|similar|like|want|need|our|my)\b/.test(q) && !/\b(does|is|how|what|did)\b/.test(q)) return [hireReply(ctx, q)];

  if (named.length) {
    const about = named.filter((s) => s.type === "part" || !named.some((o) => o.type === "part" && o.parent === s));
    // "And Pulse?" right after "what stack does Tracer use?"
    if (about.length === 1 && /^(and|what about|how about|same for|ok and|or)\b/.test(q) && ctx.prevAspect && terms(q).length <= 2) {
      const t = aspectAnswer(ctx.prevAspect, about[0], ctx.prevQ);
      if (t) return [{ id: about[0].id, aspect: ctx.prevAspect, text: t, subject: about[0] }];
    }
    return about.slice(0, 2).flatMap((s) => aboutSubject(s, q, ctx, { short: about.length > 1, others: about })).slice(0, 3);
  }

  // A follow-up about the project we're on: "and the live link?", "what stack does it use?"
  const f = ctx.focus;
  if (f && /^(please )?(tell me more|more|more (info|information|details)|go on|continue|elaborate|(tell me )?more about (it|that|this))( please)?$/.test(q)) {
    const aspect = f.type === "build" ? (ctx.said.includes(`Here's how ${f.name} works`) ? "features" : "how") : f.parts?.length ? "features" : null;
    return [{ id: f.id, aspect: aspect || "what", text: (aspect && aspectAnswer(aspect, f, q)) || describe(f, ctx, false), subject: f }];
  }
  if (f && !hiring && (!PERSON.test(q) || (/\b(it|its|that|this|there)\b/.test(q) && !/\b(his|you|your)\b/.test(q)))) {
    const aspect = ASPECTS.some(([, re]) => re.test(q));
    const shortAsk = q.split(" ").length <= 7;
    const topical = TOPIC_RULES.find(([, re]) => re.test(q))?.[0];
    const otherTopic = ["privacy", "resume", "fulltime", "availability", "process", "contact", "location", "experience", "services", "about", "portfolio", "personal", "client"].includes(topical) && !IT.test(q) || (topical === "duration" && /\b(would|will|take)\b/.test(q) && !/\b(did|took)\b/.test(q));
    const specific = terms(q).filter((t) => !ASPECT_FILLER.has(t));
    const strong = specific.length && search(specific, { only: [f] })[0]?.coverage >= 0.5;
    if (/\b(which|other|another|any|all|every|each|his) (the |his |of )*(live )?(project|build|one|link|demo)s?\b|\b(links|demos)\b/.test(q)) {
      /* moving on to another project */
    } else if (!otherTopic && (IT.test(q) || (aspect && shortAsk && !specific.some((t) => !isKnownTerm(t))) || strong) && !(topical === "pricing" && !IT.test(q))) {
      if (strong || aspect || specific.every(isKnownTerm)) return aboutSubject(f, q, ctx);
      if (IT.test(q) && specific.some((t) => !isKnownTerm(t)) && !/^(what|who) (is|was|are) the\b/.test(q)) return [notCovered(ctx, f)];
    }
  }

  if (/\bwhy\b/.test(q) && TOPIC_RULES.find(([id]) => id === "why")[1].test(q)) return one("why");
  if (hiring && !(asksHim && (found.known.length || found.unknown.length) && !ours) && !/^(is|when) (he|bhavya|you)\b/.test(q)) return [hireReply(ctx, q)];

  // Described rather than named: "the board with live cursors"
  const alias = aliasSubject(q);
  if (alias.length) {
    const s = alias[0];
    const id = ASPECTS.some(([, re]) => re.test(q)) || terms(q).length > 3 ? null : "what";
    const a = id ? [{ id: s.id, aspect: "what", text: describe(s, ctx, false), subject: s }] : aboutSubject(s, q, ctx);
    const intro = a[0].text.includes(s.name) ? "" : `That's in ${s.name}, ${own()}. `;
    return [{ ...a[0], text: intro + a[0].text }];
  }

  const lookup = /^(which|whats?|show|any)\b/.test(q);
  if ((found.known.length || found.unknown.length) && (PERSON.test(q) || /\b(projects?|builds?|apps?|used|uses|experience|knowledge|skills?|familiar|which)\b/.test(q) || q.split(" ").length <= 2) && !/\bbest\b/.test(q)) return [aboutTech(q, found)];
  if (/^(whats?|what is|explain|define) \w+( \w+)?$/.test(q) && found.known.length) {
    const t = aboutTech(q, found);
    return [{ ...t, text: `I can't do general explainers, but I can tell you where he's used it. ${t.text}` }];
  }

  // A specific fact from anywhere in the portfolio beats a broad topic: "has he done anything for healthcare?"
  const t = terms(q);
  const strange = t.filter((x) => !isKnownTerm(x) && !/[\d$₹€£]/.test(x));
  const [best] = search(t);
  const rule = TOPIC_RULES.find(([, re]) => re.test(q));
  const broad = rule && !["ai", "experience", "services", "client", "portfolio", "skills"].includes(rule[0]);
  if (!broad && best && !strange.length && best.matched >= 2 && best.coverage >= 0.75) return [fromSearch(best)];
  // One matching word is thin evidence, so only his work history counts: "design" or "English" also appear in project copy.
  const worked = search(t, { only: [...jobs, ...clients] })[0];
  if (worked && !strange.length && worked.coverage >= 0.99 && (HIM.test(q) || /^any\b/.test(q)) && (!rule || rule[0] === "services")) return [fromSearch(worked)];
  if (!broad && HIM.test(q) && /\b(for|in|with|about|anything)\b/.test(q)) {
    const topicWords = new Set(terms("experience anything worked industry industries sector domain client clients company product platform system any space background"));
    const what = t.filter((x) => !topicWords.has(x));
    const [r] = what.length && what.length <= 3 ? search(what, { only: [...jobs, ...clients, ...parts] }) : [];
    if (r && r.coverage >= 0.8 && !rule?.[0]?.match(/ai|skills|client|portfolio/)) return [fromSearch(r)];
    if (what.length && what.every((x) => !isKnownTerm(x)) && /\b(experience|worked|built|done|made|industry)\b/.test(q)) return [notCovered(ctx)];
  }

  if (rule) {
    // "How much is a bitcoin?" uses a pricing word but has nothing to do with Bhavya.
    const foreign = rule[0] !== "contact" && strange.length && !PERSON.test(q) && !ours && !found.unknown.length && !/\b(projects?|portfolio|freelance|mvp|website|app|casestudy)\b/.test(q);
    if (!foreign) {
      const second = TOPIC_RULES.find(([id, re]) => id !== rule[0] && re.test(q) && PAIRS.has(`${rule[0]}+${id}`));
      return [...one(rule[0]), ...(second ? one(second[0]) : [])];
    }
    return [["experience", "skills"].includes(rule[0]) && /^(any|what|does|has)\b/.test(q) ? notCovered(ctx) : offTopic(ctx)];
  }
  if (lookup && best && !strange.length && best.coverage >= 0.9) return [fromSearch(best)];
  return HIM.test(q) ? [notCovered(ctx)] : [{ ...offTopic(ctx), weak: true }];
}

/** Topic pairs worth answering together when both appear in one sentence. */
const PAIRS = new Set(
  ["pricing", "availability", "skills", "experience", "contact", "process", "personal", "client", "location"].flatMap((a, _, all) => all.filter((b) => b !== a).map((b) => `${a}+${b}`)).filter((p) => !["process+client", "personal+client", "location+availability", "client+experience", "experience+client", "process+availability"].includes(p))
);

function fromSearch(r) {
  const s = r.passage.subject;
  const where = s.type === "part" ? `${s.name} (part of ${s.parent.name})` : s.name;
  const lead = s.type === "job" ? `At ${s.name}: ` : s.type === "build" ? `That's in ${where}, ${own()}. ` : `That's in ${where}, from his company work. `;
  return { id: s.type === "part" ? s.parent.id : s.id, aspect: "fact", text: `${lead}${factText(r)}`, subject: s };
}

/** "What is Pulse and is there a live link?" → two questions. */
const splitQuestions = (s) =>
  s
    .replace(/(?<![^\s@])[^\s@]+@[^\s@]*\w/g, " ")
    .split(/(?<=[?!;\n])\s*|(?<=[\w\s]\w\.|\s\.)\s+(?=[A-Z])|,?\s+(?:and|also|plus|but)\s+(?:also\s+)?(?=(?:is|are|does|do|did|has|have|how|what|whats|what's|which|who|where|when|why|can|could|would|any)\b)/i)
    .map((x) => x.trim())
    .filter((x) => /[a-z]{2}/i.test(x));

/* ---------- the reply ---------- */

const YES = /^(yes|yeah|yep|yup|ya|sure|ok|okay|please|definitely|absolutely|of course|go ahead|sounds good|why not|yes please|do it|lets do it|great)\b/;
const NO = /^(no|nope|nah|not now|not really|not yet|maybe later|later|no thanks|no thank you|im good|id rather not|skip)\b/;
const ASKS_CONTACT = /\bemail\b[^?]*\?\s*$/i;

const OFFERS = [
  { aspect: "how", ask: (n) => `Want to know how ${n} works?`, match: /want to know how (.+) works\?\s*$/i },
  { aspect: "stack", ask: (n) => `Curious what ${n} is built with?`, match: /curious what (.+) is built with\?\s*$/i },
  { aspect: "hard", ask: (n) => `Want to hear what was hard about building ${n}?`, match: /what was hard about building (.+)\?\s*$/i },
  { aspect: "live", ask: (n) => `Want the link to try ${n}?`, match: /want the link to try (.+)\?\s*$/i },
];

function askContact(ctx, reason = "") {
  const need = ctx.lead.name ? `what's the best email for him to reach you?` : "what's your name and the best email to reach you?";
  if (reason) return `${reason} Want that? If so, ${need}`;
  return pick(ctx, [`Want Bhavya to email you? If so, ${need}`, `I can pass this to him now: ${need}`, `Shall I have him write to you? If so, ${need}`]);
}

function nextQuestion(ctx, a) {
  const contactOk = !ctx.savedEmail && !ctx.newEmail && !ctx.declined;
  if (a.ask && contactOk) return { text: askContact(ctx, a.reason), contact: true };
  if (a.ask && ctx.savedEmail && a.id === "notcovered") return { text: `Bhavya already has your email, so you can ask him when he writes, or reach him at ${person.email}` };
  if (a.ask && ctx.declined) return { text: `If you'd like to ask him, he's at ${person.email}` };
  if (a.offer) return { text: a.offer };
  const p = a.subject;
  if (p?.type === "build") {
    // After a few questions about his work, it's fair to ask what brings them here.
    if (contactOk && ctx.turn >= 4 && !/what are you building\?/i.test(ctx.said.slice(-1500))) return { text: "Are you working on something similar? What are you building?" };
    const left = OFFERS.filter((o) => o.aspect !== a.aspect && !ctx.said.includes(o.ask(p.name)) && (o.aspect !== "live" || a.aspect !== "what") && (o.aspect !== "hard" || p.hard.length) && (o.aspect !== "how" || p.how.length) && !ctx.answered.has(`${p.id}:${o.aspect}`));
    if (left.length) return { text: left[0].ask(p.name) };
  }
  return { text: "" };
}

/**
 * Answers the last message of a conversation.
 * @param {{ role: "user"|"assistant", content: string }[]} history
 * @param {{ savedEmail?: string|null }} opts
 * @returns {{ reply: string, topics: string[], lead: object|null, askContact: boolean }}
 *   `lead` is set when the visitor just gave an email that hasn't been saved: save it before sending `reply`.
 */
export function respond(history, { savedEmail = null } = {}) {
  const last = history.at(-1)?.content?.trim() || "";
  const before = history.slice(0, -1);
  const bots = before.filter((m) => m.role === "assistant").map((m) => m.content);
  const prevBot = bots.at(-1) || "";
  const prevUser = before.filter((m) => m.role === "user").at(-1)?.content || "";
  const prevQ = fix(prevUser);
  const lead = extractLead(history);
  const email = findEmail(last);
  const fresh = email && email.toLowerCase() !== savedEmail?.toLowerCase() ? email : null;
  const q = fix(last);
  const ctx = {
    last,
    turn: before.filter((m) => m.role === "user").length,
    said: bots.join("\n"),
    prevBot,
    prevQ,
    prevAspect: ASPECTS.find(([, re]) => re.test(prevQ))?.[0],
    focus: focusOf(before),
    savedEmail,
    newEmail: fresh,
    lead,
    answered: new Set(),
    declined: before.some((m, i) => m.role === "user" && NO.test(fix(m.content)) && ASKS_CONTACT.test(before[i - 1]?.content || "")),
  };
  const done = (reply, topics, extra = {}) => ({ reply, topics, lead: null, askContact: false, ...extra });
  const contactAsk = ASKS_CONTACT.test(prevBot);

  /* 1. Contact details */
  if (fresh) {
    const other = answers(last, ctx).filter((a) => a.id !== "contact" && a.id !== "hire" && a.id !== "offtopic" && a.id !== "notcovered" && a.id !== "greeting" && a.id !== "thanks" && a.id !== "ack" && a.id !== "pricing");
    const name = firstName(lead.name);
    const noted = [lead.budget && "budget", lead.timeline && "timeline"].filter(Boolean);
    const confirm = `${name ? `Thanks, ${name}!` : "Thanks!"} I've passed ${lead.project ? "this" : "your details"} on to Bhavya${noted.length ? `, including your ${list(noted)}` : ""}, and he'll email you at ${lead.email}, ${person.replyTime}.`;
    const body = other.slice(0, 1).map((a) => a.text);
    return done([confirm, ...body, body.length ? "" : "Anything you'd like to know in the meantime?"].filter(Boolean).join("\n\n"), ["lead", ...other.slice(0, 1).map((a) => a.id)], { lead: { ...lead, email: fresh } });
  }
  if (email && savedEmail) return done(`I already have that one, and Bhavya will write to you there, ${person.replyTime}. Anything else you'd like to know?`, ["lead-known"]);
  if (brokenEmail(last) && !/@ai\b/i.test(last)) return done("That email address looks incomplete. Could you check it and send it again?", ["email-check"], { askContact: true });

  /* 2. Short replies to our own question */
  const short = q.split(" ").length <= 4 && !/\?/.test(last);
  if (short && YES.test(q)) {
    if (contactAsk && !savedEmail) return done(ctx.lead.name ? `Great, ${firstName(ctx.lead.name)}! What's the best email for him to reach you?` : "Great! What's your name and the best email to reach you?", ["affirm"], { askContact: true });
    if (/want to do that\?\s*$/i.test(prevBot) && !savedEmail) return done("Great! What's your name and the best email to reach you?", ["affirm"], { askContact: true });
    for (const o of OFFERS) {
      const n = prevBot.match(o.match)?.[1];
      const p = n && builds.find((b) => b.name === n);
      if (p) {
        const a = { id: p.id, aspect: o.aspect, subject: p, text: aspectAnswer(o.aspect, p, "") };
        const next = nextQuestion(ctx, a);
        return done([a.text, next.text].filter(Boolean).join("\n\n"), [p.id]);
      }
    }
    const offered = prevBot.match(/something he's built, like (\w+)\?/)?.[1];
    if (offered || /what he's built instead\?|quick intro to one|hear about another project|about his projects|hear about his/i.test(prevBot)) {
      return offered ? finish([{ id: byName(offered).id, aspect: "what", subject: byName(offered), text: describe(byName(offered), ctx, false) }]) : finish([{ id: "portfolio", ...TOPICS.portfolio(ctx) }]);
    }
    if (/building\?|building something|working on something|in mind\?|what you need\?/i.test(prevBot)) return done("Nice! What are you building? A sentence or two is plenty.", ["affirm"]);
  }
  if (short && NO.test(q)) {
    if (contactAsk || /want to do that\?/i.test(prevBot)) return done(`No problem at all. If you change your mind, he's at ${person.email}. Anything else you'd like to know?`, ["decline"]);
    return done("No worries. I'm here if you'd like to know anything else about Bhavya's work.", ["decline"]);
  }
  if (!savedEmail && contactAsk) {
    const name = findName(last, prevBot);
    if (name && q.split(" ").length <= 6 && !/\?/.test(last)) return done(`Nice to meet you, ${firstName(name)}! What's the best email for Bhavya to reach you?`, ["name"], { askContact: true });
  }

  /* 3. Introductions and project details that aren't questions */
  const statement = !/\?/.test(last) && !/^(what|which|who|how|when|where|why|is|are|does|do|did|can|could|would|will|has|have|tell|show|explain|describe|list|give|and|any)\b/.test(q);
  const facts = findBudget(last) || findTimeline(last);
  if (statement && !RULE_BREAKING.test(q) && !CHORE.test(q)) {
    const describing = /what are you building\?/i.test(prevBot) && !mentions(q).length && !VAGUE.test(q) && PRODUCT.test(q) && !/\b(not|no|nothing|homework)\b/.test(q) && !SMALL_TALK.some(([, re]) => re.test(q)) && !JUST_LOOKING.test(q) && !/\b(his|he|bhavya|your|projects?|stack|skills|live|link|github|resume)\b/.test(q);
    if (savedEmail && (describing || (facts && !PERSON.test(q)) || (HIRE.test(q) && OURS.test(q) && !JUST_LOOKING.test(q)))) {
      return done(`Good to know. Bhavya already has your details, but not this last part, so mention it when he writes or send it to ${person.email}. Anything else you'd like to know?`, ["lead-extra"]);
    }
    if (describing || facts) return finish([{ ...hireReply(ctx, q), ...(facts && !describing && q.split(" ").length < 9 ? { text: "Thanks, that helps. He'd confirm the scope and a fixed price after a free 15-minute call." } : {}) }]);
    const name = findName(last, "");
    if (name && !HIRE.test(q) && q.split(" ").length <= 8) return done(`Nice to meet you, ${firstName(name)}! I'm Bhavya's automated assistant. What would you like to know about his work?`, ["name"]);
  }

  /* 4. Questions */
  return finish(answers(last, ctx));

  function finish(found) {
    const list = found.length ? found : [offTopic(ctx)];
    list.forEach((a) => a.subject && ctx.answered.add(`${a.subject.id}:${a.aspect}`));
    const main = list.find((a) => a.ask) || list.at(-1);
    const next = nextQuestion(ctx, main);
    return done([...list.map((a) => a.text), next.text].filter(Boolean).join("\n\n"), list.map((a) => a.id), { askContact: Boolean(next.contact) });
  }
}
const byName = (n) => builds.find((b) => b.name === n);

/** Answers to each question in a message, without repeats: at most two (three when they are short facts). */
function answers(message, ctx) {
  const out = [];
  for (const clause of splitQuestions(message).slice(0, 5)) {
    const got = answerClause(clause, { ...ctx, focus: out.findLast?.((a) => a.subject)?.subject || ctx.focus });
    for (const a of got) {
      if (out.some((o) => o.text === a.text || (o.id === a.id && (!a.aspect || o.aspect === a.aspect && a.aspect !== "fact")))) continue;
      // A description already includes the links.
      if (["live", "case"].includes(a.aspect) && out.some((o) => o.aspect === "what" && o.subject === a.subject)) continue;
      out.push(a);
    }
  }
  if (out.some((a) => a.id === "guard")) return out.filter((a) => a.id === "guard").slice(0, 1);
  const social = ["browsing", "greeting", "thanks", "ack", "howareyou", "bye"];
  const real = out.filter((a) => !social.includes(a.id) && !a.weak);
  if (real.length) return real.slice(0, 2);
  return out.filter((a) => social.includes(a.id)).slice(0, 1).concat(out).slice(0, 1);
}
