"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { deliver } from "@/lib/web3forms";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowUp, FiX, FiMail, FiCheck, FiMessageCircle } from "react-icons/fi";

const GREETING =
  "Hi there! 👋 I'm Bhavya's automated assistant. I can walk you through his work, like PollStream or Tracer, or help you figure out whether he's a fit for your project. What are you building?";

const SUGGESTIONS = ["What does Bhavya build?", "Tell me about PollStream", "I have a project in mind", "Is he available?"];

const STORE = "bm-chat-v2";
const URL_RE = /(https?:\/\/[^\s)]+|(?:[a-z0-9-]+\.)+(?:ai|app|com|org|dev|io|net)(?:\/[^\s)]*)?|[^\s@()]+@[^\s@()]+\.[a-z]{2,})/gi;

/** Light formatting for replies: **bold**, links, emails and "- " lists. */
function Rich({ text }) {
  const inline = (line, key) =>
    line.split(/(\*\*[^*]+\*\*)/g).map((part, i) => {
      if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={`${key}-${i}`} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
      return part.split(URL_RE).map((bit, j) => {
        if (!bit) return null;
        if (j % 2 === 1 && !/^(socket\.io|asp\.net)$/i.test(bit)) {
          const clean = bit.replace(/[.,]+$/, "");
          const tail = bit.slice(clean.length);
          const href = clean.includes("@") && !clean.startsWith("http") ? `mailto:${clean}` : clean.startsWith("http") ? clean : `https://${clean}`;
          return (
            <Fragment key={`${key}-${i}-${j}`}>
              <a href={href} target={href.startsWith("mailto") ? undefined : "_blank"} rel="noopener noreferrer" className="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent break-words">
                {clean}
              </a>
              {tail}
            </Fragment>
          );
        }
        return <Fragment key={`${key}-${i}-${j}`}>{bit}</Fragment>;
      });
    });

  const blocks = [];
  let list = [];
  text.split("\n").forEach((raw, idx) => {
    const line = raw.trimEnd();
    const item = line.match(/^\s*(?:[-•*]|\d+\.)\s+(.*)/);
    if (item) {
      list.push(<li key={idx}>{inline(item[1], idx)}</li>);
      return;
    }
    if (list.length) {
      blocks.push(<ul key={`l${idx}`} className="list-disc pl-5 space-y-1 my-1">{list}</ul>);
      list = [];
    }
    if (line.trim()) blocks.push(<p key={idx}>{inline(line, idx)}</p>);
  });
  if (list.length) blocks.push(<ul key="lend" className="list-disc pl-5 space-y-1 my-1">{list}</ul>);
  return <div className="space-y-2">{blocks}</div>;
}

const Avatar = ({ size = 36 }) => (
  <span className="relative shrink-0" style={{ width: size, height: size }}>
    <span className="block w-full h-full rounded-full overflow-hidden bg-white/10 ring-1 ring-white/15">
      <Image src="/assets/photo.png" alt="" width={size} height={size} className="object-cover w-full h-full" />
    </span>
    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-ink" />
  </span>
);

function LeadForm({ onDone, transcript }) {
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          project: fd.get("project"),
          transcript,
          page: window.location.pathname,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Couldn't send");
      if (data.notify?.length && !(await deliver(data.notify))) throw new Error("Couldn't send. Please email mandviyabhavya@gmail.com.");
      onDone(data.lead);
    } catch (err) {
      setError(err.message);
      setState("idle");
    }
  }
  const field = "w-full rounded-lg bg-ink border border-white/10 px-3 py-2 text-sm outline-none placeholder:text-white/30 focus:border-accent/60";
  return (
    <form onSubmit={submit} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 flex flex-col gap-2">
      <p className="text-sm text-white/80 mb-1">Leave your details and Bhavya will email you personally, usually within a day.</p>
      <input name="name" placeholder="Your name" className={field} autoComplete="name" />
      <input name="email" type="email" required placeholder="Email" className={field} autoComplete="email" />
      <textarea name="project" rows={2} placeholder="What are you building? (optional)" className={field} />
      {error && <p className="text-xs text-red-400">{error}</p>}
      <button disabled={state === "sending"} className="mt-1 rounded-full bg-accent text-ink text-sm font-semibold py-2 hover:bg-white transition disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Send to Bhavya"}
      </button>
    </form>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", content: GREETING }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(null); // text being revealed
  const [showForm, setShowForm] = useState(false);
  const [lead, setLead] = useState(null);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const loaded = useRef(false);

  // Restore this tab's conversation.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || "null");
      if (saved?.messages?.length) setMessages(saved.messages);
      if (saved?.lead) setLead(saved.lead);
    } catch {}
    loaded.current = true;
    const seen = sessionStorage.getItem(`${STORE}-nudged`);
    if (!seen) {
      const t = setTimeout(() => setNudge(true), 9000);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    if (loaded.current) sessionStorage.setItem(STORE, JSON.stringify({ messages, lead }));
  }, [messages, lead]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing, busy, showForm, open]);

  useEffect(() => {
    if (!open) return;
    setNudge(false);
    sessionStorage.setItem(`${STORE}-nudged`, "1");
    const t = setTimeout(() => inputRef.current?.focus(), 250);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Reveal a reply a few words at a time, like someone typing.
  function reveal(text, done) {
    const words = text.split(/(\s+)/);
    let i = 0;
    setTyping("");
    const step = () => {
      i = Math.min(words.length, i + 3);
      setTyping(words.slice(0, i).join(""));
      if (i < words.length) setTimeout(step, 28);
      else {
        setTyping(null);
        done();
      }
    };
    setTimeout(step, 28);
  }

  async function send(text) {
    const content = (text ?? input).trim();
    if (!content || busy || typing !== null) return;
    setInput("");
    setShowForm(false);
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setBusy(true);
    const started = Date.now();
    let data = {};
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, savedEmail: lead?.email, page: window.location.pathname }),
      });
      data = await res.json();
      // Only confirm a hand-over that really went out.
      if (data.notify?.length && !(await deliver(data.notify))) {
        data = { reply: "Sorry, I couldn't pass your details on just now. Please email Bhavya directly at mandviyabhavya@gmail.com." };
      }
    } catch {
      data = { reply: "Hmm, I lost my connection for a second. Mind trying that again?" };
    }
    // A short, human pause before replying.
    const wait = Math.max(0, 700 - (Date.now() - started));
    setTimeout(() => {
      setBusy(false);
      const reply = data.reply || "Sorry, something went wrong. You can always email Bhavya at mandviyabhavya@gmail.com.";
      reveal(reply, () => {
        setMessages((m) => [...m, { role: "assistant", content: reply }]);
        if (data.lead?.email) setLead(data.lead);
        if (data.askContact && !lead && !data.lead) setShowForm(true);
      });
    }, wait);
  }

  const userTurns = messages.filter((m) => m.role === "user").length;

  return (
    <>
      {/* Launcher */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
        <AnimatePresence>
          {nudge && !open && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6 }}
              className="relative max-w-[260px] rounded-2xl rounded-br-md bg-white text-ink text-sm px-4 py-3 shadow-2xl shadow-black/50"
            >
              <button onClick={() => setNudge(false)} aria-label="Dismiss" className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-ink text-white/80 grid place-items-center text-xs border border-white/20">
                <FiX />
              </button>
              <button onClick={() => setOpen(true)} className="text-left">
                Hey! 👋 Building something? I can tell you about Bhavya&apos;s work, or pass him a message.
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        {!open && (
          <motion.button
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setOpen(true)}
            className="group flex items-center gap-3 rounded-full bg-ink/90 backdrop-blur-xl border border-white/15 pl-1.5 pr-5 py-1.5 shadow-2xl shadow-black/60 hover:border-accent/50 transition-colors"
            aria-label="Open chat"
          >
            <Avatar size={40} />
            <span className="text-left leading-tight">
              <span className="block text-sm font-semibold">Ask my assistant</span>
              <span className="block text-[11px] text-white/50">Answers about my work, instantly</span>
            </span>
          </motion.button>
        )}
      </div>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="fixed z-50 inset-0 sm:inset-auto sm:bottom-5 sm:right-5 sm:w-[400px] sm:h-[min(640px,calc(100vh-40px))] flex flex-col sm:rounded-3xl overflow-hidden bg-[#0a0f12] border border-white/10 shadow-2xl shadow-black/70"
            role="dialog"
            aria-label="Chat with Bhavya's assistant"
          >
            {/* Header */}
            <div className="relative flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.08] bg-gradient-to-b from-accent/[0.08] to-transparent">
              <Avatar size={40} />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">Bhavya&apos;s assistant</div>
                <div className="text-[11px] text-white/50 truncate">Automated assistant · Bhavya replies personally</div>
              </div>
              {!lead && (
                <button onClick={() => setShowForm((v) => !v)} className="w-9 h-9 rounded-full grid place-items-center text-white/70 hover:bg-white/10 hover:text-white transition" aria-label="Leave your details" title="Leave your details">
                  <FiMail />
                </button>
              )}
              <button onClick={() => setOpen(false)} className="w-9 h-9 rounded-full grid place-items-center text-white/70 hover:bg-white/10 hover:text-white transition" aria-label="Close chat">
                <FiX />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4 text-[14px] leading-relaxed">
              {messages.map((m, i) =>
                m.role === "assistant" ? (
                  <div key={i} className="flex gap-2.5 items-end max-w-[92%]">
                    <Avatar size={26} />
                    <div className="rounded-2xl rounded-bl-md bg-white/[0.06] border border-white/[0.06] px-3.5 py-2.5 text-white/85">
                      <Rich text={m.content} />
                    </div>
                  </div>
                ) : (
                  <div key={i} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-accent text-ink px-3.5 py-2.5 whitespace-pre-wrap break-words">{m.content}</div>
                  </div>
                )
              )}

              {typing !== null && (
                <div className="flex gap-2.5 items-end max-w-[92%]">
                  <Avatar size={26} />
                  <div className="rounded-2xl rounded-bl-md bg-white/[0.06] border border-white/[0.06] px-3.5 py-2.5 text-white/85">
                    <Rich text={typing || " "} />
                  </div>
                </div>
              )}

              {busy && (
                <div className="flex gap-2.5 items-end">
                  <Avatar size={26} />
                  <div className="rounded-2xl rounded-bl-md bg-white/[0.06] border border-white/[0.06] px-4 py-3.5 flex gap-1">
                    {[0, 1, 2].map((d) => (
                      <motion.span key={d} className="w-1.5 h-1.5 rounded-full bg-white/60" animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }} />
                    ))}
                  </div>
                </div>
              )}

              {lead && (
                <div className="flex justify-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 text-emerald-300 text-xs px-3 py-1.5">
                    <FiCheck /> Sent to Bhavya · he&apos;ll reply to {lead.email}
                  </span>
                </div>
              )}

              {showForm && !lead && (
                <LeadForm
                  transcript={messages.slice(1)}
                  onDone={(l) => {
                    setLead(l);
                    setShowForm(false);
                    setMessages((m) => [
                      ...m,
                      { role: "assistant", content: `Thanks${l.name ? `, ${l.name.split(" ")[0]}` : ""}! I've passed this to Bhavya, and he'll email you at ${l.email} soon. Anything else you'd like to know in the meantime?` },
                    ]);
                  }}
                />
              )}

              {userTurns === 0 && !busy && typing === null && (
                <div className="flex flex-wrap gap-2 pl-9">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:border-accent/60 hover:text-white transition">
                      {s}
                    </button>
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="p-3 border-t border-white/[0.08]"
            >
              <div className="flex items-end gap-2 rounded-2xl bg-white/[0.05] border border-white/10 focus-within:border-accent/50 transition-colors pl-4 pr-1.5 py-1.5">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  rows={1}
                  maxLength={2000}
                  placeholder="Type a message…"
                  className="flex-1 resize-none bg-transparent outline-none text-sm py-2 max-h-28 placeholder:text-white/35"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || busy || typing !== null}
                  className="w-9 h-9 rounded-xl bg-accent text-ink grid place-items-center disabled:opacity-30 disabled:bg-white/20 disabled:text-white transition"
                  aria-label="Send"
                >
                  <FiArrowUp />
                </button>
              </div>
              <p className="text-[10px] text-white/30 text-center mt-2 flex items-center justify-center gap-1">
                <FiMessageCircle /> Automated assistant · details you share go only to Bhavya
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
