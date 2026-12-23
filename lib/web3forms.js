// Sends a message to Bhavya's inbox through Web3Forms (https://web3forms.com), from the browser.
// Used when the server has no SMTP settings: the API routes return the finished message as
// `notify` and the page delivers it. The free plan only accepts browser requests. The access key
// is public by design (it identifies the inbox, it can't read anything) and was in the site's
// original contact form; NEXT_PUBLIC_WEB3FORMS_KEY overrides it.

const KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "bb414293-cbf8-4ad9-8f7d-f709325f0922";

/** Delivers one or more `notify` messages. Resolves true if all were accepted. Never throws. */
export async function deliver(notify) {
  const list = (Array.isArray(notify) ? notify : [notify]).filter(Boolean);
  let ok = true;
  for (const n of list) {
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: KEY,
          subject: n.subject,
          from_name: n.fromName || "Portfolio",
          ...(n.replyTo ? { email: n.replyTo, replyto: n.replyTo } : {}),
          message: n.text,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) ok = false;
    } catch {
      ok = false;
    }
  }
  return ok;
}
