import { NextResponse } from "next/server";
import { respond } from "@/lib/assistant/engine";
import { cleanLead, isEmail, sendLead } from "@/lib/assistant/lead";
import { person } from "@/lib/assistant/profile";

export const runtime = "nodejs";

// The chat widget's answers. They come from our own engine (lib/assistant/engine.js), which only knows
// this portfolio. No AI service is called.

const MAX_TURNS = 24;
const MAX_CHARS = 2000;

// Best-effort limit per IP (per server instance).
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 40;
}

function sanitize(messages) {
  return (Array.isArray(messages) ? messages : [])
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
}

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return NextResponse.json({ reply: `You're sending messages quite fast. Give me a moment, or email Bhavya at ${person.email}.` }, { status: 429 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const history = sanitize(body?.messages);
  if (!history.length || history.at(-1).role !== "user") {
    return NextResponse.json({ error: "No message" }, { status: 400 });
  }
  const savedEmail = isEmail(body.savedEmail) ? body.savedEmail.trim() : null;
  const page = typeof body.page === "string" ? body.page.slice(0, 200) : "";

  const { reply, lead: found, askContact } = respond(history, { savedEmail });

  // The visitor just gave an email: pass their details to Bhavya before confirming it.
  const lead = found && cleanLead(found);
  if (!lead) return NextResponse.json({ reply, lead: null, askContact, notify: [] });
  try {
    const r = await sendLead(lead, { transcript: history, source: "chat", page });
    return NextResponse.json({ reply, lead: { name: lead.name, email: lead.email }, askContact: false, notify: r?.notify ? [r.notify] : [] });
  } catch (e) {
    console.error("[chat] sending lead failed", e);
    return NextResponse.json({ reply: `Sorry, I couldn't pass your details on just now. Please email Bhavya directly at ${person.email}.`, lead: null, askContact: false, notify: [] });
  }
}
