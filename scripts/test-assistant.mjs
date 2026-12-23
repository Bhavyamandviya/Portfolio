// Offline assistant routing check: `npm run test:assistant`.
// Loads lib/assistant/local.js (no imports, plain ESM) and checks which topic each question routes to.
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../lib/assistant/local.js", import.meta.url), "utf8");
const { localReply } = await import("data:text/javascript," + encodeURIComponent(src));

const cases = [
  // pricing, hiring and general (existing behaviour)
  ["How much does he charge?", "pricing"],
  ["What are your rates for an MVP?", "pricing"],
  ["Can you give me a quote?", "pricing"],
  ["I want to hire Bhavya for our startup", "hire"],
  ["We need someone to build our SaaS MVP", "hire"],
  ["Is he available next month?", "availability"],
  ["What's his tech stack?", "skills"],
  ["How can I contact him?", "contact"],
  ["hi", "greeting"],
  // projects, both kinds
  ["What projects has he built?", "portfolio"],
  ["Show me his projects", "portfolio"],
  ["What are his personal projects?", "personal"],
  ["Does he have any open source work?", "personal"],
  ["Any side projects?", "personal"],
  ["What client work has he done?", "client"],
  ["What did he build for his employer?", "client"],
  ["What has he built for clients?", "client"],
  // each project
  ["Tell me about Tracer", "tracer"],
  ["How does the multi-agent research app check citations?", "tracer"],
  ["Tell me about Pulse", "pulse"],
  ["What is the Stripe revenue analytics project?", "pulse"],
  ["How does the SQL agent work?", "pulse"],
  ["What is Huddle?", "huddle"],
  ["The real-time board with live cursors, how does it work?", "huddle"],
  ["Tell me about Evalboard", "evalboard"],
  ["Has he built anything for LLM observability and evals?", "evalboard"],
  ["How do you track prompt versions and LLM costs?", "evalboard"],
  ["Does he know MongoDB?", "evalboard"],
  ["Tell me about PollStream", "pollstream"],
  ["What is Pulse Polls in PollStream?", "pollstream"],
  ["What is Siren?", "siren"],
  ["What is WurkSafe?", "wurk"],
  ["What did he do on WurkForce?", "wurk"],
  ["Did he build the WIRC ICAI portal?", "icai"],
  ["Tell me about the Baroda ICAI website", "icai"],
  ["Is there a Tracer case study?", "tracer"],
];

let fail = 0;
for (const [q, want] of cases) {
  const r = localReply([{ role: "user", content: q }]);
  const ok = r.topic === want;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${q}  ->  ${r.topic}${ok ? "" : ` (want ${want})`}`);
}

// No offline reply may quote a price.
const priceLike = /(\$|₹|usd|inr|eur|£)\s?\d|\d+\s?(\/hr|per hour|an hour|k\b)/i;
const pricing = localReply([{ role: "user", content: "What's your hourly rate?" }]).reply;
if (priceLike.test(pricing) || !/fixed (quote|price)/i.test(pricing) || !/15-minute/.test(pricing)) {
  fail++; console.log("FAIL  pricing reply must point to a fixed quote after a free 15-minute call:", pricing);
} else console.log("PASS  pricing reply quotes no price");

console.log(`\n${cases.length + 1 - fail}/${cases.length + 1} passed`);
process.exit(fail ? 1 : 0);
