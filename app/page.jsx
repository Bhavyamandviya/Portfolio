"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import Swal from "sweetalert2";
import { FiDownload, FiArrowUpRight, FiMail, FiPhone, FiMapPin } from "react-icons/fi";
import { FaLinkedin, FaGithub } from "react-icons/fa";

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.5, ease: "easeOut" },
};

const stats = [
  { num: "3.5+", label: "Years experience" },
  { num: "15+", label: "Products shipped" },
  { num: "25k+", label: "Users served" },
  { num: "50+", label: "APIs built" },
];

const services = [
  {
    title: "AI features for your SaaS",
    text: "Chat-with-your-data, AI assistants, agent workflows, report generation and voice — wired into your existing product with usage tracking and guardrails.",
  },
  {
    title: "MVPs, end to end",
    text: "Next.js or React + Node/.NET, Postgres, auth, Stripe or Razorpay billing and an admin panel. From idea to a launched product in weeks.",
  },
  {
    title: "Dashboards & internal tools",
    text: "Real-time dashboards, admin panels, chat, scheduling and workflow tools with role-based access, built to stay fast as data grows.",
  },
];

const skills = {
  Frontend: ["React", "Next.js", "TypeScript", "React Native", "Tailwind CSS", "React Query", "Material-UI"],
  Backend: ["Node.js", "Express", "ASP.NET Core", "GraphQL", "REST", "SignalR / WebSockets", "Prisma"],
  "AI & Data": ["LLM integration", "AI agents", "LangChain", "PostgreSQL", "MongoDB", "SQL Server", "MySQL"],
  Platform: ["Docker", "GitHub Actions", "AWS S3", "Linux", "Stripe", "Razorpay"],
};

const experience = [
  {
    role: "Full-Stack Developer",
    company: "Softwurk Ltd.",
    period: "May 2026 – Present",
    points: [
      "Build PollStream (AI market research) and WurkForce (workforce management); created WurkSafe, a secure client data-intake platform.",
      "Own features end to end in React, Next.js and TypeScript with .NET and Node APIs: real-time chat, AI agent screens, dashboards and admin tools.",
      "Led the WurkForce UI redesign with a new colour theme and full light/dark mode.",
    ],
  },
  {
    role: "MERN Stack Developer",
    company: "Webbrains Technologies, Vadodara",
    period: "Apr 2024 – Apr 2026",
    points: [
      "Led full-stack development of 10+ web apps serving 25,000+ users across healthcare, defence and professional bodies.",
      "Built 50+ REST APIs handling 10,000+ daily requests at 99.9% uptime.",
      "Integrated Razorpay payments processing ₹20+ lakhs; 40% faster load times and 60% query optimisation.",
    ],
  },
  {
    role: "Software Developer",
    company: "Amitaujas LLP, Vadodara",
    period: "Feb 2023 – Feb 2024",
    points: [
      "Developed web and mobile apps with React, React Native and Expo, including a restaurant deals app and a student-coach platform.",
      "Built admin panels and merchant systems serving 300+ partners with secure payments.",
      "Built the WIRC of ICAI portal for 15,000+ CA members: job portal, event fees of ₹10+ lakhs and a helpdesk.",
    ],
  },
];

const products = [
  {
    name: "PollStream",
    tag: "AI market-research platform",
    stack: "React · TypeScript · .NET · SignalR · Stripe",
    points: [
      "Ask PollStream answers market questions from genuine survey data, with charts, maps and cited sources.",
      "Siren tracks live issues and breaks them into narratives, arguments and alerts, with daily digests and PDF reports.",
      "Odin AI study builder designs a survey through chat and publishes it to a live respondent panel.",
    ],
  },
  {
    name: "WurkForce",
    tag: "Workforce management suite",
    stack: "React · TypeScript · Tailwind · ASP.NET Core · SignalR",
    points: [
      "Time tracking, shift calendars, HR, recruitment, training and finance in one platform.",
      "Real-time team chat with mentions, files, voice notes and calls, plus WurkMeet meetings.",
      "Task boards, knowledge base, help-centre tickets and permission-based dashboard widgets.",
    ],
  },
  {
    name: "WurkSafe",
    tag: "Secure data-intake platform",
    stack: "Next.js · PostgreSQL · Prisma · Stripe",
    points: [
      "Clients upload survey data through OTP-verified portals with no account needed.",
      "Validates, cleans and de-duplicates each file, then delivers to Forsta, S3, Azure Blob or SFTP — keeping no copy.",
      "Staff dashboard with roles, audit log and Stripe subscription billing.",
    ],
  },
];

const clientWork = [
  { title: "Deal Finder", text: "Restaurant discovery platform for Australia with merchant and admin panels, mobile APIs and Stripe subscriptions.", stack: ["React", "Node", "MongoDB", "React Native"], image: "/assets/projects/Deal-Finder.png", live: "https://dealfinderapp.com/" },
  { title: "The Big Picture", text: "Student-coach platform with real-time chat, drag-and-drop calendar and scrum boards.", stack: ["React", "Node", "Socket.io", "Stripe"], image: "/assets/projects/big-picture.png", live: "https://app.thebigpicture.net.au/big-picture-front/" },
  { title: "TATA Defence Inventory", text: "Tool inventory for defence aircraft manufacturing with QR scanning and shift reports.", stack: ["React", "Node", "PostgreSQL"], image: "/assets/projects/tata-defense.png", live: "https://tataadmin.anyproject.tech" },
  { title: "Cure and Care", text: "Healthcare platform with doctor appointments, lab booking and e-commerce.", stack: ["React", "Node", "Razorpay", "WhatsApp API"], image: "/assets/projects/cure-care.png", live: "https://curemall.in" },
  { title: "Jivan Oil World", text: "E-commerce admin with Tally integration and WhatsApp ordering.", stack: ["React", "Node", "Firebase"], image: "/assets/projects/jivan-oil.png", live: "https://admin.jivanoilworld.com/" },
  { title: "WIRC of ICAI", text: "Members portal for 15,000+ Chartered Accountants: jobs, events and payments.", stack: ["React", "GraphQL", "PostgreSQL", "TypeScript"], image: "/assets/projects/wirc.png", live: "https://wirc-icai.org/" },
];

const Section = ({ id, eyebrow, title, children }) => (
  <section id={id} className="scroll-mt-24 py-20 xl:py-28 border-t border-white/5">
    <div className="container mx-auto max-w-[1100px]">
      <motion.div {...fade} className="mb-12">
        <p className="text-accent text-sm uppercase tracking-[0.2em] mb-3">{eyebrow}</p>
        <h2 className="h2">{title}</h2>
      </motion.div>
      {children}
    </div>
  </section>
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
      Swal.fire({ title: "Sent!", text: "Thanks — I'll get back to you within a day.", icon: "success" });
      formRef.current.reset();
    } catch {
      Swal.fire({ title: "Error", text: "Something went wrong. Please email me directly.", icon: "error" });
    }
  }

  const field = "w-full rounded-lg bg-primary border border-white/10 px-4 py-3 text-sm outline-none focus:border-accent transition-colors";
  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-4 p-6 xl:p-8 bg-secondary/60 rounded-2xl border border-white/5">
      <input name="name" placeholder="Your name" className={field} required />
      <input name="email" type="email" placeholder="Your email" className={field} required />
      <textarea name="message" rows={6} placeholder="What are you building?" className={field} required />
      <button type="submit" className="self-start rounded-lg bg-accent text-primary font-semibold px-6 py-3 hover:bg-accent-hover transition-colors">
        Send message
      </button>
    </form>
  );
}

export default function Home() {
  return (
    <main>
      {/* HERO */}
      <section id="home" className="min-h-[calc(100vh-80px)] flex items-center pt-28 pb-16">
        <div className="container mx-auto max-w-[1100px] flex flex-col-reverse xl:flex-row items-center gap-12 xl:gap-20">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="flex-1 text-center xl:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs text-accent mb-6">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" /> Available for freelance projects
            </span>
            <h1 className="text-[40px] xl:text-[60px] font-extrabold leading-[1.05] mb-6">
              AI Full-Stack Engineer<br />
              <span className="text-white/40">building SaaS that ships.</span>
            </h1>
            <p className="p text-white/70 max-w-[560px] mx-auto xl:mx-0 mb-8">
              I&apos;m Bhavya — 3.5+ years building production SaaS with React, Next.js, Node and .NET. I build AI agent
              interfaces, real-time apps and payment-ready MVPs for founders and teams worldwide.
            </p>
            <div className="flex flex-wrap gap-4 justify-center xl:justify-start items-center">
              <a href="#contact" className="rounded-lg bg-accent text-primary font-semibold px-6 py-3 hover:bg-accent-hover transition-colors">
                Start a project
              </a>
              <a href="/assets/Resume.pdf" download className="rounded-lg border border-white/20 px-6 py-3 inline-flex items-center gap-2 hover:border-white transition-colors">
                Resume <FiDownload />
              </a>
              <a href="https://www.linkedin.com/in/bhavya2617" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="w-12 h-12 rounded-lg border border-white/20 flex items-center justify-center text-xl hover:border-accent hover:text-accent transition-colors"><FaLinkedin /></a>
              <a href="https://github.com/Bhavyamandviya" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="w-12 h-12 rounded-lg border border-white/20 flex items-center justify-center text-xl hover:border-accent hover:text-accent transition-colors"><FaGithub /></a>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="relative w-[240px] h-[240px] xl:w-[360px] xl:h-[360px] shrink-0">
            <div className="absolute inset-0 rounded-full bg-accent/20 blur-3xl" />
            <div className="relative w-full h-full rounded-full overflow-hidden border border-white/10 bg-secondary">
              <Image src="/assets/photo.png" alt="Bhavya Mandviya" fill priority sizes="360px" className="object-cover" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <div className="container mx-auto max-w-[1100px] pb-16">
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((s) => (
            <motion.div {...fade} key={s.label} className="rounded-2xl bg-secondary/50 border border-white/5 p-6 text-center">
              <div className="text-3xl xl:text-4xl font-extrabold text-accent">{s.num}</div>
              <div className="text-sm text-white/60 mt-1">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* SERVICES */}
      <Section id="services" eyebrow="What I do" title="How I can help">
        <div className="grid md:grid-cols-3 gap-6">
          {services.map((s, i) => (
            <motion.div {...fade} transition={{ ...fade.transition, delay: i * 0.1 }} key={s.title}
              className="rounded-2xl bg-secondary/50 border border-white/5 p-7 hover:border-accent/40 transition-colors">
              <div className="text-accent font-bold mb-4">0{i + 1}</div>
              <h3 className="text-xl font-bold mb-3">{s.title}</h3>
              <p className="p">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* PRODUCTS */}
      <Section id="work" eyebrow="Recent work" title="AI products I build">
        <div className="flex flex-col gap-6">
          {products.map((p) => (
            <motion.div {...fade} key={p.name} className="rounded-2xl bg-secondary/50 border border-white/5 p-7 xl:p-9 grid xl:grid-cols-[280px_1fr] gap-6">
              <div>
                <h3 className="text-2xl font-extrabold">{p.name}</h3>
                <p className="text-accent text-sm mt-1">{p.tag}</p>
                <p className="text-xs text-white/40 mt-4 leading-relaxed">{p.stack}</p>
              </div>
              <ul className="flex flex-col gap-3">
                {p.points.map((pt) => (
                  <li key={pt} className="p flex gap-3"><span className="text-accent mt-1">▹</span>{pt}</li>
                ))}
              </ul>
            </motion.div>
          ))}
          <p className="text-xs text-white/40">Built at Softwurk Ltd. Shown with descriptions only.</p>
        </div>
      </Section>

      {/* CLIENT PROJECTS */}
      <Section id="projects" eyebrow="Shipped & live" title="Client projects">
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {clientWork.map((p, i) => (
            <motion.a {...fade} transition={{ ...fade.transition, delay: (i % 3) * 0.08 }} key={p.title} href={p.live} target="_blank" rel="noopener noreferrer"
              className="group rounded-2xl bg-secondary/50 border border-white/5 overflow-hidden hover:border-accent/40 transition-colors flex flex-col">
              <div className="relative h-44 bg-primary">
                <Image src={p.image} alt={p.title} fill sizes="(max-width: 1200px) 50vw, 360px" className="object-cover object-top group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg">{p.title}</h3>
                  <FiArrowUpRight className="text-white/40 group-hover:text-accent transition-colors" />
                </div>
                <p className="p text-sm flex-1">{p.text}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  {p.stack.map((t) => (
                    <span key={t} className="text-[11px] rounded-full bg-white/5 px-2.5 py-1 text-white/60">{t}</span>
                  ))}
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      </Section>

      {/* EXPERIENCE */}
      <Section id="experience" eyebrow="Career" title="Experience">
        <div className="relative border-l border-white/10 ml-2 flex flex-col gap-12">
          {experience.map((e) => (
            <motion.div {...fade} key={e.company} className="pl-8 relative">
              <span className="absolute -left-[7px] top-2 w-3 h-3 rounded-full bg-accent" />
              <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-1 mb-3">
                <h3 className="text-xl font-bold">{e.role} <span className="text-white/50 font-normal">· {e.company}</span></h3>
                <span className="text-sm text-white/40">{e.period}</span>
              </div>
              <ul className="flex flex-col gap-2">
                {e.points.map((pt) => (
                  <li key={pt} className="p flex gap-3"><span className="text-accent mt-1">▹</span>{pt}</li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* SKILLS */}
      <Section id="skills" eyebrow="Toolbox" title="Skills">
        <div className="grid md:grid-cols-2 gap-6">
          {Object.entries(skills).map(([group, items]) => (
            <motion.div {...fade} key={group} className="rounded-2xl bg-secondary/50 border border-white/5 p-6">
              <h3 className="text-sm uppercase tracking-widest text-white/50 mb-4">{group}</h3>
              <div className="flex flex-wrap gap-2">
                {items.map((s) => (
                  <span key={s} className="rounded-lg border border-white/10 px-3 py-1.5 text-sm">{s}</span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* CONTACT */}
      <Section id="contact" eyebrow="Contact" title="Let's build something">
        <div className="grid xl:grid-cols-2 gap-10">
          <motion.div {...fade} className="flex flex-col gap-6">
            <p className="p text-white/70 text-lg">
              Have a product idea, an AI feature to add, or a codebase that needs a hand? Tell me about it — I usually reply within a day.
            </p>
            {[
              { icon: <FiMail />, label: "mandviyabhavya@gmail.com", href: "mailto:mandviyabhavya@gmail.com" },
              { icon: <FiPhone />, label: "+91 92842 44459", href: "tel:+919284244459" },
              { icon: <FiMapPin />, label: "Vadodara, India · working with clients worldwide" },
            ].map((c) => {
              const inner = (
                <>
                  <span className="w-11 h-11 rounded-lg bg-secondary flex items-center justify-center text-accent text-lg">{c.icon}</span>
                  <span className="text-white/80">{c.label}</span>
                </>
              );
              return c.href ? (
                <a key={c.label} href={c.href} className="flex items-center gap-4 hover:text-accent">{inner}</a>
              ) : (
                <div key={c.label} className="flex items-center gap-4">{inner}</div>
              );
            })}
          </motion.div>
          <motion.div {...fade}><ContactForm /></motion.div>
        </div>
      </Section>

      <footer className="border-t border-white/5 py-8 text-center text-sm text-white/40">
        © {new Date().getFullYear()} Bhavya Mandviya
      </footer>
    </main>
  );
}
