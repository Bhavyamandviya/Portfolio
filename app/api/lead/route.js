import { NextResponse } from "next/server";
import { cleanLead, sendLead } from "@/lib/assistant/lead";

export const runtime = "nodejs";

// The chat widget's "leave your details" form.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 });
  }
  const lead = cleanLead(body);
  if (!lead) return NextResponse.json({ ok: false, error: "Please enter a valid email." }, { status: 400 });

  const transcript = (Array.isArray(body.transcript) ? body.transcript : [])
    .filter((m) => m && typeof m.content === "string" && (m.role === "user" || m.role === "assistant"))
    .slice(-30)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));

  try {
    const r = await sendLead(lead, { transcript, source: "chat form", page: typeof body.page === "string" ? body.page.slice(0, 200) : "" });
    return NextResponse.json({ ok: true, lead: { name: lead.name, email: lead.email }, notify: r?.notify ? [r.notify] : [] });
  } catch (e) {
    console.error("[lead] failed", e);
    return NextResponse.json({ ok: false, error: "Couldn't send right now. Please email mandviyabhavya@gmail.com." }, { status: 500 });
  }
}
