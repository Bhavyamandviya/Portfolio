import { esc, sendToOwner } from "./mailer";

// What each kind of Groq failure means, and what to do about it.
const KINDS = {
  auth: {
    title: "Groq API key rejected (expired, revoked or wrong)",
    fix: "Create a new key at https://console.groq.com/keys, then in Vercel open portfolio → Settings → Environment Variables, replace GROQ_API_KEY and redeploy.",
  },
  rate_limit: {
    title: "Groq rate limit reached",
    fix: "Limits reset on their own (per minute or per day). If this keeps happening, check usage at https://console.groq.com/settings/limits or upgrade the Groq plan. Meanwhile the chatbot uses the backup model, then offline answers.",
  },
  model: {
    title: "Groq model unavailable or retired",
    fix: "Pick a current model at https://console.groq.com/docs/models and set GROQ_MODEL (and GROQ_FALLBACK_MODEL) in Vercel, then redeploy.",
  },
  outage: {
    title: "Groq is not responding",
    fix: "Usually temporary. Check https://groqstatus.com. Nothing to change unless it lasts.",
  },
  missing_key: {
    title: "GROQ_API_KEY is not set",
    fix: "Add GROQ_API_KEY in Vercel → portfolio → Settings → Environment Variables and redeploy.",
  },
  other: {
    title: "Groq request failed",
    fix: "See the error below. The chatbot is answering with offline replies until it works again.",
  },
};

const COOLDOWN_MS = 60 * 60 * 1000; // at most one email per kind per hour (per server instance)
const lastSent = new Map();

/**
 * Emails Bhavya straight away when the chatbot's AI fails, so he can fix it.
 * Never throws: an alert must not break a visitor's chat.
 */
export async function alertOwner(kind, { error = "", model = "", fallbackUsed = "" } = {}) {
  const info = KINDS[kind] || KINDS.other;
  const now = Date.now();
  if (now - (lastSent.get(kind) || 0) < COOLDOWN_MS) return { sent: false, reason: "cooldown" };
  lastSent.set(kind, now);

  console.error(`[chat-alert] ${info.title} | model=${model} | ${error}`);
  const when = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;line-height:1.5;background:#f3f4f6;padding:24px">
  <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden">
    <div style="background:#7f1d1d;color:#fff;padding:18px 24px">
      <div style="font-size:12px;letter-spacing:.15em;text-transform:uppercase;opacity:.8">Portfolio chatbot alert</div>
      <div style="font-size:19px;font-weight:600;margin-top:4px">${esc(info.title)}</div>
    </div>
    <div style="padding:20px 24px;font-size:14px;color:#111827">
      <p style="margin:0 0 12px"><strong>When:</strong> ${esc(when)} IST<br><strong>Model:</strong> ${esc(model || "n/a")}<br>
      <strong>Visitors now get:</strong> ${esc(fallbackUsed || "offline answers")}</p>
      <p style="margin:0 0 12px"><strong>What to do:</strong> ${esc(info.fix)}</p>
      ${error ? `<p style="margin:0 0 6px"><strong>Error from Groq:</strong></p><pre style="white-space:pre-wrap;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:10px;font-size:12px">${esc(String(error).slice(0, 1500))}</pre>` : ""}
      <p style="margin:16px 0 0;color:#6b7280;font-size:12px">You'll get at most one email per problem type per hour. The chatbot keeps answering visitors and collecting their details while this is broken.</p>
    </div>
  </div></body></html>`;

  const text = [
    info.title,
    "",
    `When: ${when} IST`,
    `Model: ${model || "n/a"}`,
    `Visitors now get: ${fallbackUsed || "offline answers"}`,
    "",
    `What to do: ${info.fix}`,
    ...(error ? ["", "Error from Groq:", String(error).slice(0, 1500)] : []),
    "",
    "You'll get at most one email per problem type per hour. The chatbot keeps answering visitors and collecting their details meanwhile.",
  ].join("\n");

  try {
    const result = await sendToOwner({ fromName: "Portfolio chatbot", subject: `⚠️ Chatbot: ${info.title}`, html, text });
    return result;
  } catch (e) {
    console.error("[chat-alert] sending failed", e);
    return { sent: false, reason: "send-failed" };
  }
}
