// Text handling for the portfolio assistant: normalising, stemming and typo correction. No dependencies.

const JOIN = [
  [/[\u2018\u2019\u02bc`]/g, "'"],
  [/\breal[\s-]time\b/g, "realtime"],
  [/\bmulti[\s-]+agents?\b/g, "multiagent"],
  [/\bopen[\s-]sourced?\b/g, "opensource"],
  [/\bcase[\s-]stud(?:y|ies)\b/g, "casestudy"],
  [/\bfull[\s-]stack\b/g, "fullstack"],
  [/\bnext\.?js\b/g, "nextjs"],
  [/\bnode\.?js\b/g, "nodejs"],
  [/\breact\.?js\b/g, "react"],
  [/\bsocket\.?io\b/g, "socketio"],
  [/\basp\.net\b/g, "aspnet"],
  [/(^|\s)\.net\b/g, "$1dotnet"],
  [/\bc#/g, "csharp"],
  [/\bweb[\s-]sockets?\b/g, "websocket"],
];

/** Lowercases, drops apostrophes ("what's" → "whats") and punctuation, and joins terms like "real-time". */
export function clean(s) {
  let t = String(s).toLowerCase();
  for (const [re, to] of JOIN) t = t.replace(re, to);
  // "Tracer's demo" is about Tracer, but "what's" and "he's" stay whole.
  t = t.replace(/\b(\w+)'s\b/g, (m, w) => (/^(what|who|how|he|she|it|that|there|where|when|let|here|name)$/.test(w) ? `${w}s` : w));
  return t.replace(/'/g, "").replace(/(\d),(?=\d{3})/g, "$1").replace(/[^a-z0-9₹$€£%+@\s]/g, " ").replace(/\s+/g, " ").trim();
}

export function stem(w) {
  if (w.length <= 3 || /\d/.test(w)) return w;
  let s = w;
  if (/(ss|us|is)$/.test(s)) return s;
  if (/ies$/.test(s) && s.length > 4) return s.slice(0, -3) + "y";
  if (/(ch|sh|x|ss)es$/.test(s)) s = s.slice(0, -2);
  else if (/s$/.test(s)) s = s.slice(0, -1);
  if (/ing$/.test(s) && s.length > 5) s = s.slice(0, -3);
  else if (/ed$/.test(s) && s.length > 4) s = s.slice(0, -2);
  if (/([b-df-hj-np-rtv-z])\1$/.test(s) && s.length > 4) s = s.slice(0, -1); // planned → plan
  return s.length > 4 ? s.replace(/e$/, "") : s;
}

const words = (s) => s.trim().split(/\s+/);

/** Words that carry no topic of their own. */
export const STOP = new Set(
  words(`a an the and or but if so then than of to in on at by for from with about into over as is are was were be been being am do does did doing done
  have has had having can could would should will shall may might must it its this that these those there here he his him she her they them their
  i im ive id me my mine we us our you your youre u ur he's hes shes whats what which who whos whom whose when where wheres why how hows
  please pls plz just also too very really quite some any all each every more most much many lot lots kind sort thing things stuff something anything
  tell show give share explain describe let lets know see want wanna like get got go going make makes made use uses used using work works working
  worked build builds built building project projects app apps application bhavya bhavyas mandviya hi hello hey ok okay yes no not dont doesnt didnt isnt
  actually bit up out off now one ones other another same via within per between their well good great nice say says said exactly question questions ask
  asks asking answer answers look looks looking try trying around whether while both part own itself send find take takes took long happen happens happening difference compare compared versus vs better best handle handles two same people different special unique arrive arrives differ everything everybody yourself nothing lol haha himself way ways able dose doe have`)
);

/** Everyday words that must never be "corrected" into a keyword. */
const COMMON = words(`about above across actual after again against agree alone along already always amount animal answer anyone apple area around away back bank
  base basic beach because become before begin behind believe below best better beyond big bird birth black blood blue board body book both bottom brain
  bread break bring brother brown buddy burger business busy cake call camera cancel cannot capital care carry catch cause center certain chair chance
  change chat check cheese chicken child choice church city class clean clear close cloud coffee cold color come common complete cook cool corner correct
  could count country couple course cover crazy cricket current daily dance dark data date days dead deal death decide deep degree depth design detail
  died diet different dinner direct doctor dollar door down dream dress drink drive early earth east easy eight either else empty energy engine enjoy
  enough entire even evening ever everyone exact exam example excited exist expect extra face fact fail fair fall family famous fast father feel field
  fight figure film final find fine fire first fish five floor flower follow food foot football force forget form forward found four free friend friends
  front full funny future game garden general girl give glad glass goal gold gone grade grass green ground group grow guess guide guitar guys hair half
  hand happen happy hard hate head hear heart heavy height held help here high hold holiday home hope horse hospital hotel hour hours house human hundred
  hurt idea important inside instead interest island issue join joke jump just keep kill kind king kitchen knew know lady land language large last late
  laugh lead learn least leave left legal less lesson letter life light like limit line list listen little live local long look lose lost love lower
  luck lunch machine magic main major make manage many march mark market marry matter maybe meal mean meaning meat medical meet member middle might mile
  milk million mind minute miss model modern moment money month moon morning mother mountain mouse move movie movies music name nature near need never
  news next night nine noise none noon normal north nose note nothing notice number ocean offer often once only open order other outside owner page paid
  paint pair paper parent park party pass past path peace pencil people perfect period person phone photo phrase pick picture piece pizza place plan
  plane planet plant play player please poem point police poor popular power present president pretty prince print prize problem product proof public
  pull pulls puddle pure push quick quiet quite race racer racing rain raise reach read ready real reason recipe record reply rest result return rice
  rich ride right ring rise river road rock role room round rule rules safe said sale sales same sand save school science score season seat second
  secret seem sell send sense seven shape share ship shirt shoe shop short should show side sign simple since sing single sister site size skin sleep
  slow small smart smile snow soccer social soft solve some song soon sorry sort sound source south space speak special speed spend sport spring stand
  star state stay step still stock stone stop store storm story street strong student study style such sugar summer sure swim table take talk tall
  taste teach team tell test text than thank that their them then there these they thin think third this those three through time tiny tired today
  together tomorrow tonight took total touch tough town trace traces track tracker trade train travel tree trip trouble true trust truth turn twelve
  twice under until update upon usual value video view visit voice wait walk wall want warm watch water weather week weight well went west what wheel
  where which while white whole whose wide wife wild will wind window winner winter wish with woman wonder wood word words world worry worse would write
  wrong year yellow young your weather whether market bitcoin crypto married single divorced religion college university education salary age address
  reference references testimonial testimonials review reviews`);

/** Damerau-Levenshtein distance (adjacent swaps count as one), giving up above `max`. */
export function distance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2 = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], prev2[j - 2] + 1);
    }
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

const SHORTHAND = { u: "you", ur: "your", r: "are", wats: "whats", wat: "what", wht: "what", hw: "how", abt: "about", pls: "please", plz: "please", thx: "thanks", ty: "thanks", bcoz: "because", gud: "good", proj: "project", projs: "projects", db: "database", repo: "github", bhavyas: "bhavya", bavya: "bhavya", bhavia: "bhavya" };

/**
 * Builds a spelling corrector. `priority` words (project names, intent words) may fix words of 4+ letters;
 * the wider `vocab` (every word in the portfolio) only fixes longer ones.
 */
export function speller(priority, vocab) {
  const prio = [...new Set(priority)].filter((w) => w.length >= 4);
  const wide = [...new Set(vocab)].filter((w) => w.length >= 7);
  const known = new Set([...priority, ...vocab, ...COMMON, ...STOP]);
  const cache = new Map();
  const nearest = (w, list, max) => {
    let best = null;
    let bestD = max + 1;
    for (const c of list) {
      const d = distance(w, c, max) + (c[0] === w[0] ? 0 : 0.5);
      if (d < bestD) [best, bestD] = [c, d];
    }
    return best;
  };
  const fixWord = (w) => {
    if (SHORTHAND[w]) return SHORTHAND[w];
    if (w.length < 4 || /\d/.test(w) || known.has(w) || known.has(stem(w)) || (w.endsWith("s") && known.has(w.slice(0, -1)))) return w;
    if (cache.has(w)) return cache.get(w);
    const max = w.length >= 8 ? 2 : 1;
    const fixed = nearest(w, prio, max) || (w.length >= 7 ? nearest(w, wide, max) : null) || w;
    if (cache.size > 5000) cache.clear();
    cache.set(w, fixed);
    return fixed;
  };
  return { fix: (s) => clean(s).split(" ").map(fixWord).join(" "), known };
}

/** Meaningful stems of an already cleaned string. */
export const terms = (cleaned) => cleaned.split(" ").filter((w) => w && !STOP.has(w)).map(stem);

/** Splits prose into sentences without breaking "Next.js 16" or "Socket.IO". */
export const sentences = (s) => String(s || "").split(/(?<=[.!?]["”]?)\s+(?=[A-Z"“@])/).filter(Boolean);
