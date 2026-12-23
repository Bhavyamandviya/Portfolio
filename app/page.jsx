"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { deliver } from "@/lib/web3forms";
import { tracer, pulse, huddle, evalboard, builtProjects, caseStudyPath } from "@/lib/builds";
import { motion } from "framer-motion";
import Swal from "sweetalert2";
import {
  FiDownload, FiArrowUpRight, FiArrowRight, FiMail, FiPhone, FiMapPin, FiCpu, FiZap, FiBarChart2, FiGithub, FiCheck,
} from "react-icons/fi";
import { FaLinkedin, FaGithub } from "react-icons/fa";

const fade = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.5, ease: "easeOut" },
};

const stats = [
  { num: "3.5+", label: "Years shipping SaaS" },
  { num: "15+", label: "Products shipped" },
  { num: "25k+", label: "Users served" },
  { num: "99.9%", label: "API uptime" },
];

const shippedFor = ["PollStream", "WurkForce", "WurkSafe", "WIRC of ICAI", "Baroda ICAI", "Tracer", "Pulse", "Huddle", "Evalboard"];

const services = [
  {
    icon: <FiCpu />,
    title: "AI features for your SaaS",
    text: "Chat with your data, AI assistants, multi-agent workflows and report generation, wired into your product with citations, usage tracking and guardrails.",
  },
  {
    icon: <FiZap />,
    title: "MVPs, end to end",
    text: "Next.js or React with Node or .NET, Postgres, auth, Stripe billing and an admin panel. From idea to a launched product in weeks, not months.",
  },
  {
    icon: <FiBarChart2 />,
    title: "Dashboards & real-time apps",
    text: "Live dashboards, team chat, scheduling and internal tools with role-based access, built to stay fast as your data grows.",
  },
];

const products = [
  {
    name: "PollStream",
    tag: "AI public-affairs intelligence platform · entire frontend + Siren backend",
    stack: ["React", "TypeScript", ".NET", "SignalR", "LLM agents"],
    live: "https://pollstream.ai/",
    company: "Softwurk Ltd.",
    caseStudy: "/work/pollstream",
    image: "/assets/projects/pollstream.jpg",
    points: [
      "AI answers from genuine survey data, with charts, maps and cited sources.",
      "Siren (frontend and backend) tracks live issues, scores narrative pressure and sends alerts.",
      "A report builder with brand kits, an AI writing assistant and PowerPoint export.",
      "Odin AI designs a survey through chat and publishes it to a live panel.",
    ],
  },
  {
    name: "WurkForce",
    company: "Softwurk Ltd.",
    tag: "Workforce management suite",
    stack: ["React", "Tailwind", "ASP.NET Core", "SignalR"],
    points: [
      "Time tracking, resourcing, HR and task management for research teams.",
      "Real-time team chat with mentions, voice notes and calls, plus meetings.",
      "Led the UI redesign with light and dark themes and a custom dashboard.",
    ],
  },
  {
    name: "WurkSafe",
    company: "Softwurk Ltd.",
    tag: "Secure data-intake platform",
    stack: ["Next.js", "PostgreSQL", "Prisma", "Stripe"],
    points: [
      "Built end to end: OTP-secured upload portals and a REST API.",
      "Validates, cleans and de-duplicates files, then delivers to Forsta, S3, Azure or SFTP.",
      "Keeps no copy of client data, only an audit log. Stripe subscription billing.",
    ],
  },
];

// Client portals built through an employer (see Experience). Live sites, owned by the client.
const clientPortals = [
  {
    name: "WIRC of ICAI",
    company: "Amitaujas LLP",
    text: "Portal for 15,000+ Chartered Accountants in Western India: a job portal with 200+ postings a month, 50+ events a year with ₹10+ lakhs in fees, and a helpdesk.",
    stack: ["React", "GraphQL", "PostgreSQL", "TypeScript"],
    image: "/assets/projects/client/wirc.jpg",
    live: "https://wirc-icai.org/",
  },
  {
    name: "Baroda Branch of ICAI",
    company: "Amitaujas LLP",
    text: "Regional portal for Vadodara CA members: member services, event registrations and fee payments, job listings and announcements.",
    stack: ["React", "Node", "PostgreSQL"],
    image: "/assets/projects/client/baroda.jpg",
    live: "https://baroda-icai.org/",
  },
];

const experience = [
  {
    role: "Full-Stack Developer",
    company: "Softwurk Ltd.",
    period: "May 2026 – Present",
    points: [
      "Build PollStream (AI market research) and WurkForce (workforce management); created WurkSafe from scratch.",
      "Own features end to end in React, Next.js and TypeScript with .NET APIs: real-time chat, AI screens, dashboards and admin tools.",
      "Led the WurkForce UI redesign with a new theme and full light and dark modes.",
    ],
  },
  {
    role: "MERN Stack Developer",
    company: "Webbrains Technologies",
    period: "Apr 2024 – Apr 2026",
    points: [
      "Led full-stack development of 10+ web apps for 25,000+ users in healthcare, e-commerce and defence.",
      "Built 50+ REST APIs handling 10,000+ daily requests at 99.9% uptime.",
      "Integrated Razorpay payments processing ₹20+ lakhs; cut load times by 40% and query times by 60%.",
    ],
  },
  {
    role: "Software Developer",
    company: "Amitaujas LLP",
    period: "Feb 2023 – Feb 2024",
    points: [
      "Built web and mobile apps with React, React Native and Expo, plus merchant systems for 300+ partners.",
      "Built the WIRC of ICAI portal for 15,000+ CA members: job portal, event fees of ₹10+ lakhs and a helpdesk.",
    ],
  },
];

const process = [
  { step: "01", title: "Intro call", text: "15 minutes to understand what you're building and whether I'm the right fit." },
  { step: "02", title: "Fixed scope", text: "A short written plan with milestones, a timeline and a clear price. No surprises." },
  { step: "03", title: "Weekly demos", text: "Working software every week on a staging link, so you always see progress." },
  { step: "04", title: "Launch & handover", text: "Deployment, docs and a clean codebase your team can own. Support after launch." },
];

const skills = [
  "React", "Next.js", "TypeScript", "Node.js", "ASP.NET Core", "PostgreSQL", "Prisma", "MongoDB", "GraphQL",
  "SignalR / WebSockets", "Claude & OpenAI APIs", "AI agents", "LangChain", "Tailwind CSS", "React Native",
  "Docker", "GitHub Actions", "AWS S3", "Stripe", "Razorpay",
];

const Section = ({ id, eyebrow, title, intro, children }) => (
  <section id={id} className="scroll-mt-24 py-20 md:py-28">
    <div className="container mx-auto max-w-[1100px]">
      <motion.div {...fade} className="mb-12 max-w-[640px]">
        <p className="eyebrow mb-4">{eyebrow}</p>
        <h2 className="h2">{title}</h2>
        {intro && <p className="p mt-4 text-lg">{intro}</p>}
      </motion.div>
      {children}
    </div>
  </section>
);

// One open-source project: the screenshot (2560x1600, sharp on 2x screens) shown whole at 16:10,
// then the write-up in two columns below it.
const FeaturedBuild = ({ project, label, alt, note, className = "" }) => (
  <motion.div {...fade} className={`card overflow-hidden ${className}`}>
    <div className="border-b border-white/[0.07] bg-ink">
      <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/[0.07]">
        <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
        <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
        <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
        <span className="ml-3 font-mono text-[11px] text-white/35 truncate">{label}</span>
      </div>
      <Image src={project.image} alt={alt} width={2560} height={1600} sizes="(max-width: 1148px) 100vw, 1100px" className="w-full h-auto" />
    </div>
    <div className="grid lg:grid-cols-2 gap-10 p-7 md:p-10">
      <div>
        <h3 className="text-2xl font-semibold tracking-tight">{project.name}</h3>
        <p className="eyebrow mt-2 mb-4">{project.tag}</p>
        <p className="p">{project.text}</p>
        <div className="flex flex-wrap gap-2 mt-6">
          {project.stack.map((t) => <span key={t} className="chip">{t}</span>)}
        </div>
        <div className="flex flex-wrap gap-3 mt-8">
          {project.live && (
            <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Live demo <FiArrowUpRight />
            </a>
          )}
          <a href={project.github} target="_blank" rel="noopener noreferrer" className={project.live ? "btn-ghost" : "btn-primary"}>
            <FiGithub /> View on GitHub
          </a>
        </div>
        {caseStudyPath(project) && (
          <Link href={caseStudyPath(project)} className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover transition-colors">
            Read the case study <FiArrowRight />
          </Link>
        )}
        {project.live && note && <p className="mt-4 text-xs text-white/40">{note}</p>}
      </div>
      <ul className="flex flex-col gap-4">
        {project.points.map((pt) => (
          <li key={pt} className="flex gap-3 text-white/75">
            <span className="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-accent/15 text-accent grid place-items-center text-xs"><FiCheck /></span>
            {pt}
          </li>
        ))}
      </ul>
    </div>
  </motion.div>
);

function ContactForm() {
  const formRef = useRef(null);

  async function handleSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = fd.get("name"), email = fd.get("email"), message = fd.get("message");
    if (!name || !email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Swal.fire({ title: "Check the form", text: "Please fill in every field with a valid email.", icon: "error" });
      return;
    }
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.error);
      if (result.notify?.length && !(await deliver(result.notify))) throw new Error("delivery failed");
      Swal.fire({ title: "Sent!", text: "Thanks, I'll get back to you within a day.", icon: "success" });
      formRef.current.reset();
    } catch {
      Swal.fire({ title: "Error", text: "Something went wrong. Please email me directly.", icon: "error" });
    }
  }

  const field = "w-full rounded-xl bg-ink/60 border border-white/10 px-4 py-3 text-sm outline-none placeholder:text-white/30 focus:border-accent/60 transition-colors";
  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <input name="name" placeholder="Your name" className={field} required />
        <input name="email" type="email" placeholder="Work email" className={field} required />
      </div>
      <textarea name="message" rows={5} placeholder="What are you building, and when do you need it?" className={field} required />
      <button type="submit" className="btn-primary self-start mt-1">
        Send message <FiArrowRight />
      </button>
    </form>
  );
}

export default function Home() {
  return (
    <main className="relative overflow-x-clip">
      {/* HERO */}
      <section id="home" className="relative pt-36 md:pt-44 pb-16">
        <div className="absolute inset-0 bg-grid pointer-events-none" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-accent/15 blur-[120px] pointer-events-none" />
        <div className="container relative mx-auto max-w-[1100px] grid lg:grid-cols-[1fr_340px] gap-14 items-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-white/70 mb-8">
              <span className="relative flex w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-accent animate-ping opacity-60" />
                <span className="relative w-2 h-2 rounded-full bg-accent" />
              </span>
              Available for new projects
            </span>
            <h1 className="text-[42px] sm:text-[56px] md:text-[68px] font-semibold tracking-[-0.04em] leading-[1.02] mb-7">
              I build <span className="text-gradient">AI products</span> and SaaS that ship.
            </h1>
            <p className="text-lg text-white/60 leading-relaxed max-w-[560px] mb-10">
              I&apos;m Bhavya, a full-stack engineer with 3.5+ years in React, Next.js, Node and .NET. I help founders add AI
              features, launch MVPs and build real-time products, without a full-time hire.
            </p>
            <div className="flex flex-wrap gap-3 items-center">
              <a href="#contact" className="btn-primary">Book a free call <FiArrowRight /></a>
              <a href="#work" className="btn-ghost">See my work</a>
              <a href="/assets/Resume.pdf" download className="btn-ghost">Resume <FiDownload /></a>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}
            className="card p-3 max-w-[340px] w-full mx-auto lg:mx-0 backdrop-blur">
            <div className="relative aspect-square rounded-xl overflow-hidden bg-white/5">
              <Image src="/assets/photo.png" alt="Bhavya Mandviya" fill priority sizes="340px" className="object-cover" />
            </div>
            <div className="p-4 pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Bhavya Mandviya</div>
                  <div className="text-sm text-white/50">AI Full-Stack Engineer</div>
                </div>
                <div className="flex gap-2">
                  <a href="https://www.linkedin.com/in/bhavya2617" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="w-9 h-9 rounded-lg border border-white/10 grid place-items-center text-white/70 hover:text-accent hover:border-accent/50 transition"><FaLinkedin /></a>
                  <a href="https://github.com/Bhavyamandviya" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="w-9 h-9 rounded-lg border border-white/10 grid place-items-center text-white/70 hover:text-accent hover:border-accent/50 transition"><FaGithub /></a>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-white/[0.07] flex items-center gap-2 text-xs text-white/50 font-mono">
                <FiMapPin className="text-accent" /> Vadodara, India · remote worldwide
              </div>
            </div>
          </motion.div>
        </div>

        {/* STATS */}
        <div className="container relative mx-auto max-w-[1100px] mt-20">
          <motion.div {...fade} className="grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden border border-white/[0.07] bg-white/[0.07]">
            {stats.map((s) => (
              <div key={s.label} className="p-6 md:p-8 bg-ink">
                <div className="text-3xl md:text-4xl font-semibold tracking-tight">{s.num}</div>
                <div className="text-sm text-white/50 mt-1">{s.label}</div>
              </div>
            ))}
          </motion.div>
          <motion.div {...fade} className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/30">Built</span>
            {shippedFor.map((c) => (
              <span key={c} className="text-white/45 font-medium">{c}</span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FEATURED */}
      <Section id="work" eyebrow="Featured builds" title="Open-source AI builds"
        intro="My latest open-source projects. They show how I build AI products: agents that do real work, a UI that makes it visible, and checks that keep the answers honest.">
        <FeaturedBuild project={tracer} label="tracer · finished run" alt="Tracer: agent graph, tool-call trace and a cited report" />
        <FeaturedBuild project={pulse} label="pulse · revenue dashboard" alt="Pulse: MRR, KPIs and churn by plan" className="mt-6" />
        <FeaturedBuild project={huddle} label="huddle · live spec board" alt="Huddle: the AI drafting acceptance criteria live while a teammate's cursor moves across the board" className="mt-6"
          note="Open the demo in two tabs. The realtime server is on a free tier that sleeps, so the first connect can take up to a minute." />
        <FeaturedBuild project={evalboard} label="evalboard · llm observability" alt="Evalboard: LLM spend, latency, errors and feedback with a prompt rollout marked" className="mt-6"
          note="The demo runs on a free instance that sleeps when idle, so the first visit can take about a minute."/>

      </Section>

      {/* SERVICES */}
      <Section id="services" eyebrow="Services" title="How I can help"
        intro="Senior, hands-on engineering as a contractor. You get one person who designs, builds and ships.">
        <div className="grid md:grid-cols-3 gap-4">
          {services.map((s, i) => (
            <motion.div {...fade} transition={{ ...fade.transition, delay: i * 0.08 }} key={s.title}
              className="card p-7 group hover:border-accent/30 transition-colors">
              <div className="w-11 h-11 rounded-xl bg-accent/10 text-accent grid place-items-center text-xl mb-6 group-hover:bg-accent group-hover:text-ink transition-colors">
                {s.icon}
              </div>
              <h3 className="text-lg font-semibold mb-3">{s.title}</h3>
              <p className="text-sm text-white/60 leading-relaxed">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* PROJECTS */}
      <Section id="projects" eyebrow="Built & live" title="Projects"
        intro="Products I designed and built end to end. All open source, all with live demos you can try.">
        <div className="grid sm:grid-cols-2 gap-4">
          {builtProjects.map((p, i) => (
            <motion.div {...fade} transition={{ ...fade.transition, delay: (i % 2) * 0.08 }} key={p.name}
              className="group card overflow-hidden hover:border-white/15 transition-colors flex flex-col">
              <Link href={caseStudyPath(p) || p.live || p.github} className="relative aspect-[16/10] bg-white/5 overflow-hidden block">
                <Image src={p.image} alt={`${p.name} screenshot`} fill sizes="(max-width: 640px) 100vw, 540px" className="object-cover object-left-top group-hover:scale-[1.04] transition-transform duration-700" />
              </Link>
              <div className="p-6 flex flex-col flex-1">
                <h3 className="font-semibold text-lg">{p.name}</h3>
                <p className="text-accent text-sm mt-1 mb-4">{p.tag.replace(/^Open source · /, "")}</p>
                {caseStudyPath(p) && p.study.gallery.length > 1 && (
                  <Link href={caseStudyPath(p)} aria-label={`More screenshots of ${p.name}`} className="grid grid-cols-3 gap-1.5 mb-5">
                    {p.study.gallery.slice(1, 4).map((g) => (
                      <span key={g.image} className="relative aspect-[16/10] rounded-md overflow-hidden border border-white/[0.07] bg-white/5">
                        <Image src={g.image} alt="" fill sizes="120px" className="object-cover object-left-top opacity-80 hover:opacity-100 transition-opacity" />
                      </span>
                    ))}
                  </Link>
                )}
                <div className="flex flex-wrap gap-1.5 mt-auto">
                  {p.stack.slice(0, 5).map((t) => <span key={t} className="chip">{t}</span>)}
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                  {caseStudyPath(p) && (
                    <Link href={caseStudyPath(p)} className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover transition-colors">
                      Read more <FiArrowRight />
                    </Link>
                  )}
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-accent transition-colors">
                      Live demo <FiArrowUpRight />
                    </a>
                  )}
                  <a href={p.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/60 hover:text-accent transition-colors">
                    GitHub <FiArrowUpRight />
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* CLIENT WORK */}
      <Section id="client-work" eyebrow="Built for clients" title="Client work"
        intro="Products I built as an employee, through the companies I worked for. They belong to those companies and their clients, so the code isn't public, but the live ones are linked below.">
        {products.filter((p) => p.live).map((p) => (
          <motion.div {...fade} key={p.name}
            className="group card overflow-hidden grid lg:grid-cols-[1.25fr_1fr] mb-4 hover:border-white/15 transition-colors">
            <Link href={p.caseStudy} className="relative aspect-[1053/653] bg-white/5 overflow-hidden border-b lg:border-b-0 lg:border-r border-white/[0.07]">
              <Image src={p.image} alt={`${p.name} website`} fill sizes="(max-width: 960px) 100vw, 600px" className="object-cover object-left-top group-hover:scale-[1.03] transition-transform duration-700" />
            </Link>
            <div className="p-7 md:p-9 flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="text-2xl font-semibold">{p.name}</h4>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 text-accent text-[11px] font-mono px-2 py-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" /> Live
                </span>
              </div>
              <p className="text-accent text-sm mb-1">{p.tag}</p>
              <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/40 mb-5">Built at {p.company}</p>
              <ul className="flex flex-col gap-3 flex-1">
                {p.points.map((pt) => (
                  <li key={pt} className="text-sm text-white/65 leading-relaxed flex gap-2.5">
                    <span className="mt-2 w-1 h-1 rounded-full bg-white/40 shrink-0" />{pt}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-1.5 mt-6">
                {p.stack.map((t) => <span key={t} className="chip">{t}</span>)}
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href={p.caseStudy} className="btn-primary !px-5 !py-2.5">Read the case study <FiArrowRight /></Link>
                <a href={p.live} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-white/70 hover:text-accent transition-colors">
                  pollstream.ai <FiArrowUpRight />
                </a>
              </div>
            </div>
          </motion.div>
        ))}
        <div className="grid md:grid-cols-2 gap-4">
          {clientPortals.map((c, i) => (
            <motion.div {...fade} transition={{ ...fade.transition, delay: i * 0.08 }} key={c.name}
              className="group card overflow-hidden hover:border-white/15 transition-colors flex flex-col">
              <a href={c.live} target="_blank" rel="noopener noreferrer" className="relative aspect-[16/10] bg-white/5 overflow-hidden block border-b border-white/[0.07]">
                <Image src={c.image} alt={`${c.name} website`} fill sizes="(max-width: 768px) 100vw, 540px" className="object-cover object-left-top group-hover:scale-[1.03] transition-transform duration-700" />
              </a>
              <div className="p-7 flex flex-col flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-xl font-semibold">{c.name}</h4>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 text-accent text-[11px] font-mono px-2 py-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent" /> Live
                  </span>
                </div>
                <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/40 mt-2 mb-4">Client portal · built at {c.company}</p>
                <p className="text-sm text-white/65 leading-relaxed flex-1">{c.text}</p>
                <div className="flex flex-wrap gap-1.5 mt-6">
                  {c.stack.map((t) => <span key={t} className="chip">{t}</span>)}
                </div>
                <a href={c.live} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-accent transition-colors self-start">
                  {c.live.replace(/^https?:\/\//, "").replace(/\/$/, "")} <FiArrowUpRight />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          {products.filter((p) => !p.live).map((p, i) => (
            <motion.div {...fade} transition={{ ...fade.transition, delay: i * 0.08 }} key={p.name}
              className="card p-7 flex flex-col hover:border-white/15 transition-colors">
              <h4 className="text-xl font-semibold">{p.name}</h4>
              <p className="text-accent text-sm mt-1">{p.tag}</p>
              <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/40 mt-1 mb-5">Built at {p.company} · internal, no public site</p>
              <ul className="flex flex-col gap-3 flex-1">
                {p.points.map((pt) => (
                  <li key={pt} className="text-sm text-white/60 leading-relaxed flex gap-2.5">
                    <span className="mt-2 w-1 h-1 rounded-full bg-white/40 shrink-0" />{pt}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-1.5 mt-6">
                {p.stack.map((t) => <span key={t} className="chip">{t}</span>)}
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* EXPERIENCE */}
      <Section id="experience" eyebrow="Career" title="Experience">
        <div className="flex flex-col">
          {experience.map((e) => (
            <motion.div {...fade} key={e.company} className="grid md:grid-cols-[240px_1fr] gap-3 md:gap-10 py-8 border-t border-white/[0.07] first:border-t-0 first:pt-0">
              <div>
                <div className="font-mono text-xs text-white/40 mb-2">{e.period}</div>
                <div className="font-semibold">{e.company}</div>
                <div className="text-sm text-accent">{e.role}</div>
              </div>
              <ul className="flex flex-col gap-2.5">
                {e.points.map((pt) => (
                  <li key={pt} className="text-white/65 leading-relaxed flex gap-3">
                    <span className="mt-2.5 w-1 h-1 rounded-full bg-white/40 shrink-0" />{pt}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
        <motion.div {...fade} className="mt-12 flex flex-wrap gap-2">
          {skills.map((s) => (
            <span key={s} className="rounded-full border border-white/10 bg-white/[0.02] px-3.5 py-1.5 text-sm text-white/70">{s}</span>
          ))}
        </motion.div>
      </Section>

      {/* PROCESS */}
      <Section id="process" eyebrow="Process" title="How we'd work together">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {process.map((p, i) => (
            <motion.div {...fade} transition={{ ...fade.transition, delay: i * 0.08 }} key={p.step} className="card p-6">
              <div className="font-mono text-sm text-accent mb-8">{p.step}</div>
              <h3 className="font-semibold mb-2">{p.title}</h3>
              <p className="text-sm text-white/55 leading-relaxed">{p.text}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* CONTACT */}
      <section id="contact" className="scroll-mt-24 py-20 md:py-28">
        <div className="container mx-auto max-w-[1100px]">
          <motion.div {...fade} className="relative card overflow-hidden p-7 md:p-12">
            <div className="absolute -top-32 -right-32 w-[420px] h-[420px] rounded-full bg-accent/15 blur-[100px] pointer-events-none" />
            <div className="relative grid lg:grid-cols-[1fr_1.1fr] gap-12">
              <div>
                <p className="eyebrow mb-4">Contact</p>
                <h2 className="h2 mb-5">Let&apos;s build something.</h2>
                <p className="p text-lg mb-8">
                  Have a product idea, an AI feature to add, or a codebase that needs a hand? Tell me about it. I usually reply within a day.
                </p>
                <div className="flex flex-col gap-4">
                  {[
                    { icon: <FiMail />, label: "mandviyabhavya@gmail.com", href: "mailto:mandviyabhavya@gmail.com" },
                    { icon: <FiPhone />, label: "+91 92842 44459", href: "tel:+919284244459" },
                    { icon: <FaLinkedin />, label: "linkedin.com/in/bhavya2617", href: "https://www.linkedin.com/in/bhavya2617" },
                  ].map((c) => (
                    <a key={c.label} href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
                      className="flex items-center gap-3 text-white/75 hover:text-white transition-colors">
                      <span className="w-9 h-9 rounded-lg border border-white/10 grid place-items-center text-accent">{c.icon}</span>
                      {c.label}
                    </a>
                  ))}
                </div>
              </div>
              <ContactForm />
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-white/[0.07] py-8">
        <div className="container mx-auto max-w-[1100px] flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-white/40">
          <span>© {new Date().getFullYear()} Bhavya Mandviya</span>
          <span className="font-mono text-xs">Built with Next.js & Tailwind</span>
        </div>
      </footer>
    </main>
  );
}
