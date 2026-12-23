import nodemailer from "nodemailer";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isEmail = (s) => typeof s === "string" && EMAIL_RE.test(s.trim());

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const clip = (s, n) => (typeof s === "string" ? s.trim().slice(0, n) : "");

/** Cleans what a visitor (or the model on their behalf) gave as contact details. Returns null without a valid email. */
export function cleanLead(raw = {}) {
  const email = clip(raw.email, 200).replace(/[.,;:!?)]+$/, "");
  if (!isEmail(email)) return null;
  return {
    name: clip(raw.name, 120),
    email,
    phone: clip(raw.phone, 40),
    company: clip(raw.company, 160),
    project: clip(raw.project, 1500),
    budget: clip(raw.budget, 120),
    timeline: clip(raw.timeline, 120),
  };
}

const row = (label, value) =>
  value ? `<tr><td style="padding:6px 12px 6px 0;color:#6b7280;vertical-align:top;white-space:nowrap">${label}</td><td style="padding:6px 0;color:#111827">${esc(value).replace(/\n/g, "<br>")}</td></tr>` : "";

/** Emails the lead to Bhavya, with the chat so far, so he can reply to the visitor directly. */
export async function sendLead(lead, { transcript = [], source = "chat", page = "" } = {}) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn("[lead] SMTP is not configured; lead not emailed:", lead.email);
    return { sent: false, reason: "smtp-not-configured" };
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_PORT === "465",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  const chat = transcript
    .slice(-30)
    .map(
      (m) =>
        `<div style="margin:0 0 10px"><div style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em">${m.role === "user" ? esc(lead.name || "Visitor") : "Assistant"}</div><div style="color:#111827">${esc(m.content).replace(/\n/g, "<br>")}</div></div>`
    )
    .join("");

  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;line-height:1.5;background:#f3f4f6;padding:24px">
  <div style="max-width:620px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden">
    <div style="background:#05080a;color:#fff;padding:20px 24px">
      <div style="font-size:12px;color:#57ebd7;letter-spacing:.15em;text-transform:uppercase">New lead · ${esc(source)}</div>
      <div style="font-size:20px;font-weight:600;margin-top:4px">${esc(lead.name || lead.email)}${lead.company ? ` · ${esc(lead.company)}` : ""}</div>
    </div>
    <div style="padding:20px 24px">
      <table style="border-collapse:collapse;font-size:14px">
        ${row("Name", lead.name)}${row("Email", lead.email)}${row("Phone", lead.phone)}${row("Company", lead.company)}
        ${row("Project", lead.project)}${row("Budget", lead.budget)}${row("Timeline", lead.timeline)}${row("Page", page)}
      </table>
      <p style="margin:20px 0 0"><a href="mailto:${esc(lead.email)}" style="background:#57ebd7;color:#05080a;padding:10px 16px;border-radius:999px;text-decoration:none;font-weight:600">Reply to ${esc(lead.name || "them")}</a></p>
      ${chat ? `<h3 style="margin:28px 0 12px;font-size:14px;color:#374151">Conversation</h3><div style="font-size:14px;border-left:3px solid #e5e7eb;padding-left:12px">${chat}</div>` : ""}
    </div>
  </div></body></html>`;

  await transporter.sendMail({
    from: `"Portfolio assistant" <${process.env.SMTP_USER}>`,
    to: process.env.OWNER_EMAIL || "mandviyabhavya@gmail.com",
    replyTo: lead.email,
    subject: `New lead: ${lead.name || lead.email}${lead.company ? ` (${lead.company})` : ""}`,
    html,
  });
  return { sent: true };
}
