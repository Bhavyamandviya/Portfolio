import nodemailer from "nodemailer";

export const OWNER_EMAIL = process.env.OWNER_EMAIL || "mandviyabhavya@gmail.com";

export const smtpReady = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

export function makeTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_PORT === "465",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

export const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/**
 * Emails Bhavya through SMTP when it's configured and working. Otherwise returns the message as `notify` for
 * the visitor's browser to deliver through Web3Forms (its free plan only accepts browser requests),
 * see lib/web3forms.js.
 */
export async function sendToOwner({ subject, html, text, replyTo, fromName = "Portfolio" }) {
  if (smtpReady()) {
    try {
      await makeTransport().sendMail({ from: `"${fromName}" <${process.env.SMTP_USER}>`, to: OWNER_EMAIL, replyTo, subject, html });
      return { sent: true, via: "smtp" };
    } catch (e) {
      // Wrong SMTP settings (e.g. a normal Gmail password instead of an app password) shouldn't
      // lose the message: fall through to browser delivery.
      console.error("[mail] SMTP failed, handing the message to the browser:", e.message);
    }
  }
  return { sent: false, via: "browser", notify: { subject, text: String(text).slice(0, 12000), replyTo, fromName } };
}
