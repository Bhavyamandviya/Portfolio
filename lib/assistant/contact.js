// Picks up contact details from what a visitor typed. Only takes what is plainly stated: a missing name is
// better than a wrong one, and Bhavya gets the whole conversation with the lead anyway.
import { person } from "./profile.js";
import { STOP } from "./text.js";

// The lookbehinds here and below keep matching linear on long junk input.
const EMAIL = /(?<![\w.+-])[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi;

/** "priya at acme dot com" → "priya@acme.com" */
const deobfuscate = (s) =>
  s.replace(/(?<![\w.+-])([\w.+-]+)\s*(?:\(at\)|\[at\]|\sat\s)\s*([\w-]+)\s*(?:\(dot\)|\[dot\]|\sdot\s)\s*([a-z]{2,})\b/gi, "$1@$2.$3");

export function findEmail(text) {
  return (deobfuscate(String(text)).match(EMAIL) || []).find((e) => e.toLowerCase() !== person.email.toLowerCase()) || null;
}

/** Something like "priya@gmail": meant as an email, but not usable. */
export const brokenEmail = (text) => !(deobfuscate(text).match(EMAIL) || []).length && /[\w.+-]@[\w-]/.test(text);

const NOT_NAMES = new Set(
  `looking interested building working trying hiring wondering planning running based founder cofounder owner cto ceo coo recruiter developer engineer designer manager
  student freelancer happy sure sorry good fine great ok okay yes no nope yeah yep hi hello hey thanks thank from not new here just also very really curious busy ready done
  available free open tracer pulse huddle evalboard pollstream wurkforce wurksafe siren maybe later nothing none what why how who when where which cool nice awesome perfect
  please the an my our your his her india indian a in at on with and bored back glad excited confused lost asking thinking considering starting launching email mail project
  app website team company startup business help need want product lead head director consultant test testing talk call chat skip pass stop anonymous human person bot
  continue ignore pricing price cost rates contact portfolio projects skills stack experience tomorrow today bhavya mandviya services resume github linkedin next more`.split(/\s+/)
);
const nameShaped = (w) => /^[\p{L}][\p{L}'’.-]{0,24}$/u.test(w) && !NOT_NAMES.has(w.toLowerCase());
const isNameWord = (w) => nameShaped(w) && !STOP.has(w.toLowerCase());
const caps = (w) => /^\p{Lu}/u.test(w);
const title = (w) => w[0].toUpperCase() + w.slice(1);

/** Up to three name-like words from the start of `s`. With `strict`, every word needs a capital letter. */
function takeName(s, { strict = false, stated = false } = {}) {
  const out = [];
  for (const raw of s.trim().split(/\s+/)) {
    const end = /[,.;:!?)]$/.test(raw);
    const w = raw.replace(/[,.;:!?)]+$/, "");
    if (!(stated && !out.length ? nameShaped(w) : isNameWord(w)) || (strict && !caps(w)) || (out.length && caps(out[0]) !== caps(w))) break;
    out.push(w);
    if (end || out.length === 3) break;
  }
  return out.length ? out.map(title).join(" ") : "";
}

const askedName = (bot) => /\bname\b/i.test(bot) && /\?/.test(bot);

export function findName(text, prevBot = "") {
  const t = text.replace(EMAIL, " ").replace(/\s+/g, " ").trim();
  let m = t.match(/\b(?:my name is|my name's|my names|name\s*[:=-]|call me|this is)\s+(.+)/i);
  if (m) {
    const n = takeName(m[1], { strict: /^this is/i.test(m[0]), stated: true });
    if (n) return n;
  }
  m = t.match(/\b(?:i'?m|i’m|i am)\s+(.+)/i);
  if (m) {
    const n = takeName(m[1], { strict: true });
    if (n) return n;
    const first = m[1].match(/^([a-z]+)(?=\s*(?:$|[,.!]|\bfrom\b|\band\b))/i)?.[1];
    // "im rahul, need an app": lowercase only counts when it stands alone and isn't "im building" or "im interested".
    if (first && isNameWord(first) && (askedName(prevBot) || (/^[a-z]+\s*,/i.test(m[1]) && !/(ing|ed)$/i.test(first)))) return title(first);
  }
  m = t.match(/^(\p{Lu}[\p{L}'-]+(?:\s\p{Lu}[\p{L}'-]+)?) here\b/u);
  if (m && isNameWord(m[1].split(" ")[0])) return m[1];
  // The whole message is a name: only when we just asked for one, or it sits next to the email.
  if (askedName(prevBot) || t !== text.replace(/\s+/g, " ").trim()) {
    const rest = t.replace(/\b(?:and|my|e-?mail|is|it'?s|at|sure|yes|yeah|ok|okay|hi|hey)\b[,:]?/gi, " ").replace(/^[\s,.:;–-]+|[\s,.:;–-]+$/g, "").trim();
    const parts = rest.split(/\s+/);
    const n = takeName(rest);
    if (n && n.split(" ").length === parts.length) return n;
    const lead = rest.match(/^([^,;–]+)[,;–]/)?.[1];
    if (lead && lead.split(/\s+/).length <= 3 && takeName(lead).split(" ").length === lead.split(/\s+/).length) return takeName(lead);
  }
  return "";
}

const PLACES = new Set(
  `india usa us uk london new york germany france canada australia dubai uae singapore berlin paris europe america california texas mumbai delhi bangalore bengaluru pune
  ahmedabad vadodara baroda gujarat spain italy ireland netherlands amsterdam sweden norway denmark finland poland portugal brazil mexico japan china israel nigeria kenya
  pakistan bangladesh nepal toronto sydney melbourne boston chicago seattle austin upwork linkedin google twitter github reddit`.split(/\s+/)
);

export function findCompany(text) {
  const t = text.replace(EMAIL, " ");
  const NAME = "(\\p{Lu}(?:[\\p{L}\\p{N}&'-]|\\.(?=\\p{L}))*(?:\\s\\p{Lu}(?:[\\p{L}\\p{N}&'-]|\\.(?=\\p{L}))*){0,3})";
  const patterns = [
    new RegExp(`(?:[Cc]ompany(?: name)?|[Ss]tartup|[Bb]usiness|[Aa]gency)(?: is called| is| called| named|:|,)\\s+${NAME}`, "u"),
    new RegExp(`(?:[Ww]ork(?:ing)? (?:at|for)|[Ff]ounder (?:of|at)|CTO (?:of|at)|CEO (?:of|at)|[Oo]wner of|[Rr]un|[Hh]iring for|[Rr]ecruiter at|[Ee]ngineer at|[Mm]anager at|[Ll]ead at|[Hh]ead of \\w+ at)\\s+${NAME}`, "u"),
    new RegExp(`(?:[Ii]['’]?m|[Ii] am|[Tt]his is|[Nn]ame is)\\s+[\\p{L} ]{2,30}?\\s(?:from|at|with)\\s+${NAME}`, "u"),
  ];
  for (const re of patterns) {
    const c = t.match(re)?.[1]?.replace(/[.,']+$/, "");
    if (c && !PLACES.has(c.toLowerCase()) && !PLACES.has(c.split(" ")[0].toLowerCase()) && !/^(Bhavya|I)\b/.test(c)) return c;
  }
  return "";
}

const MONEY = "(?:(?:usd|inr|eur|gbp|rs\\.?|\\$|₹|£|€)\\s?)?\\d[\\d,.]*\\s?(?:k|m|lakhs?|lacs?|crores?|thousand|million)?(?:\\s?(?:-|–|to)\\s?(?:\\$|₹|£|€)?\\d[\\d,.]*\\s?(?:k|m|lakhs?|lacs?|crores?|thousand|million)?)?\\s?(?:usd|inr|eur|gbp|dollars|euros|pounds|rupees|\\$|€|£)?(?:\\s?(?:/|per|an?)\\s?(?:hour|hr|month|week|day))?";

export function findBudget(text) {
  const after = text.match(new RegExp(`\\b(?:budget|spend|afford|pay|invest)\\b[^\\d$₹£€.?!\\n]{0,30}(${MONEY})(?!\\s*(?:weeks?|months?|days?|users?|people|years?))`, "i"));
  const before = text.match(new RegExp(`(${MONEY})\\s+(?:as |is )?(?:the |our |my |a )?budget\\b`, "i"));
  return (after?.[1] || before?.[1] || "").trim().replace(/[.,]$/, "");
}

const MONTH = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|q[1-4])";
const WHEN = new RegExp(
  `\\b(asap|as soon as possible|urgent(?:ly)?|(?:in|within|over|next)(?: the)?(?: next| about| around)? (?:\\d+|a|one|two|three|four|five|six|eight|ten|few|couple of)(?:\\s?(?:-|–|to)\\s?\\d+)? (?:days?|weeks?|months?)|(?:by|before|in|starting(?: in)?|start in|from) (?:the )?(?:end of |early |mid |mid-|late )?(?:${MONTH}(?: \\d{1,4})?|next (?:week|month|quarter|year)|this (?:week|month|quarter|year)|year end|the year)|next (?:week|month|quarter)|this (?:week|month|quarter)|(?:timeline|deadline)(?: is| of|:)? [^.?!\\n]{3,40})(?=$|[\\s,.;!])`,
  "i"
);

const parts = (text) => text.match(/[^.?!\n]+(?:\.(?=\w)[^.?!\n]+)*[.?!]*/g) || [];
const isQuestion = (s) => /\?\s*$/.test(s) || /^\s*(?:and |so |also )?(?:what|which|who|how|when|where|why|is|are|does|do|did|can|could|would|will|has|have)\b/i.test(s);

export const findTimeline = (text) => parts(text).filter((s) => !isQuestion(s)).map((s) => s.match(WHEN)?.[1]).find(Boolean)?.trim() || "";

export function findPhone(text) {
  const m = text.match(/\+\d[\d\s().-]{7,17}\d/) || (/\b(phone|whats\s?app|call|mobile|number|cell)\b/i.test(text) && text.match(/\d[\d\s().-]{7,17}\d/));
  return m && m[0].replace(/\D/g, "").length >= 9 && m[0].replace(/\D/g, "") !== person.phone.replace(/\D/g, "") ? m[0].trim() : "";
}

const PROJECT = /\b(?:we|i|i'?m|we'?re|i'?d|our|my|us|need|looking|want)\b.*\b(?:need|build|building|want|looking|launch\w*|creat\w+|develop\w*|add|project|app|platform|product|saas|mvp|dashboard|website|site|tool|startup|integrat\w+|migrat\w+|rebuild|automat\w+|chatbot|assistant)\b/i;

/** Everything a visitor has told us so far. `messages` is the whole conversation. */
export function extractLead(messages) {
  const lead = { email: "", name: "", company: "", phone: "", budget: "", timeline: "", project: "" };
  const about = [];
  let prevBot = "";
  for (const m of messages) {
    if (m.role !== "user") {
      prevBot = m.content;
      continue;
    }
    const t = m.content;
    lead.email = findEmail(t) || lead.email;
    lead.name = findName(t, prevBot) || lead.name;
    lead.company = findCompany(t) || lead.company;
    lead.phone = findPhone(t) || lead.phone;
    lead.budget = findBudget(t) || lead.budget;
    lead.timeline = findTimeline(t) || lead.timeline;
    const answering = /what are you building\?|what do you need built\?/i.test(prevBot) && t.trim().split(/\s+/).length >= 3;
    for (const s of parts(deobfuscate(t))) {
      const plain = s.replace(EMAIL, "").trim();
      if (plain.length > 8 && !isQuestion(s) && !/^(hi,? |hey,? )?i have (a|an) (project|idea)( in mind)?\.?$/i.test(plain) && (PROJECT.test(plain) || (answering && !/@|my name|contact/i.test(s)))) about.push(plain);
    }
  }
  lead.project = [...new Set(about)].map((s) => (/[.!?,;]$/.test(s) ? s : `${s}.`)).join(" ").slice(0, 1000);
  return lead;
}
