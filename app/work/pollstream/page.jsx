import Image from "next/image";
import Link from "next/link";
import {
  FiArrowLeft, FiArrowUpRight, FiArrowRight, FiMessageSquare, FiRadio, FiEdit3, FiSend, FiFileText, FiMic,
  FiLink2, FiUsers, FiShield, FiSliders, FiGlobe, FiLayers,
} from "react-icons/fi";

export const metadata = {
  title: "PollStream case study | Bhavya Mandviya",
  description:
    "How I built PollStream: an AI public-affairs intelligence platform with AI chat over survey data, issue tracking, an AI survey builder, a report builder and a voice assistant.",
};

const facts = [
  { label: "Role", value: "Built the whole frontend, plus the Siren backend" },
  { label: "Company", value: "Softwurk Ltd. (UK)" },
  { label: "Timeline", value: "2026 – present" },
  { label: "Status", value: "Live at pollstream.ai" },
];

const stats = [
  { num: "1,400+", label: "TypeScript files" },
  { num: "870+", label: "Commits by me" },
  { num: "216", label: "Country region & postcode maps" },
  { num: "8", label: "Product modules" },
];

const stack = [
  "React 19", "TypeScript", "Vite", "Tailwind CSS", "TanStack Query", "SignalR", "Syncfusion", "ECharts",
  "amCharts", "TipTap", "SurveyJS", "Stripe", "Gemini Live", "MCP", "Docker", "Nginx",
];

const deepDives = [
  {
    icon: <FiRadio />,
    name: "Siren",
    tag: "Live issue and narrative intelligence · frontend and backend",
    what: "Siren watches a public issue for a client, such as a government procurement debate, against the position the client holds. Every day it gathers items from news, social media, advertising and government, works out who is speaking and which side they are on (Base, Swing or Anti), pulls out the arguments for and against, and scores net narrative pressure from −100 to +100. When something shifts, the team is alerted, and a board-ready report is one click away.",
    groups: [
      {
        title: "Frontend",
        points: [
          "The Siren board: custom grids, compact tiles and feed tabs for each channel, with filters, lenses and bookmarks.",
          "Narrative pressure chart with lettered key-event markers, plus narrative tension, a position tracker and trend views.",
          "Arguments for and against (new or repeated), key figures and top voices ranked by influence and alignment.",
          "Alerts panel, notification times, analyst overrides, data export, AI usage and a countdown to the next run.",
        ],
      },
      {
        title: "Backend",
        points: [
          "Issue lifecycle APIs: create, edit, activate, pause, re-run and delete an issue, each with its own search plan.",
          "Daily data endpoints for news and day items, key events, key figures, strong arguments, sub-issues and the sentiment and pressure series.",
          "Voice classification as Base, Swing or Anti, with analyst reclassification, editable context and manual overrides.",
          "Change detection and alerts with read state, and scheduled notifications by email and WhatsApp.",
          "One-click reports: a structured brief (headline, bottom line, narrative pressure, channel coverage, voices by alignment, arguments, top voices, focus areas) that the report builder renders and exports.",
        ],
      },
    ],
  },
  {
    icon: <FiFileText />,
    name: "Report builder",
    tag: "Branded, data-driven reports · built by me",
    what: "Analysts turn live research into client-ready reports. The report builder is a full document editor on A4 pages where every chart is connected to real data, an AI assistant helps write, and the finished report goes out as a link, a PowerPoint deck or a Word file.",
    groups: [
      {
        title: "Editor",
        points: [
          "A TipTap block editor on A4 pages: cover pages, portrait or landscape, page headers and pagination.",
          "Chart widgets from live survey data, with field filters, label remapping and a dry-run preview before adding.",
          "Quotes, an image gallery, AI-written briefs and items sent straight from Siren with \"Add to report\".",
          "Calliope, an AI writing assistant: right-click any block and ask about it.",
        ],
      },
      {
        title: "Brand, versions & export",
        points: [
          "Brand kits per company (logos, colours and type) applied across the whole report.",
          "Version history: save, preview, restore and lock versions; a version is saved before every export.",
          "Sharing with three access levels and public links that recipients redeem.",
          "PowerPoint export where each page becomes a slide in three layers: the page as a picture, its text as editable text boxes, and its bar, line and pie charts as native PowerPoint charts. Word export too.",
        ],
      },
    ],
  },
];

const modules = [
  {
    icon: <FiMessageSquare />,
    name: "Ask PollStream",
    tag: "AI chat over real survey data",
    points: [
      "Chat that answers from genuine polling data instead of web guesses, with a sources panel showing where every number came from.",
      "Answers render as live charts: 13 chart types, from grouped columns and box plots to word clouds and drill-down pies.",
      "216 region and postcode maps, so a result can be shown by state, region or postcode for dozens of countries.",
      "Threads, tabs and split view, filters by country, audience and dataset, file attachments and per-answer feedback.",
    ],
  },
  {
    icon: <FiEdit3 />,
    name: "Odin",
    tag: "AI survey and study builder",
    points: [
      "Design a survey by chatting with AI; Odin turns the conversation into an editable study blueprint.",
      "Feasibility checks with trend charts, a channel plan and study details before anything goes live.",
      "Test a survey against AI personas and see their results before fielding it to real people.",
      "Snapshots, attachments, a survey tester and one-step publishing to a live respondent panel.",
    ],
  },
  {
    icon: <FiSend />,
    name: "Pulse Polls",
    tag: "Fast polls and distribution",
    points: [
      "Launch a custom poll in minutes and send it to your own contacts.",
      "Contact import, connectors and a distribution page with message editors.",
      "Public and direct survey pages, including unsubscribe flows, plus WhatsApp delivery and reports.",
    ],
  },
  {
    icon: <FiMic />,
    name: "Eddy",
    tag: "In-app AI voice assistant",
    points: [
      "A real-time voice assistant built on Gemini Live that can see and drive the app.",
      "16 tools: navigate, highlight parts of the screen, read page content, take screenshots, start studies, act on Siren issues and answer billing questions.",
      "Guided walkthroughs, tips and a setup wizard for new users.",
    ],
  },
  {
    icon: <FiLink2 />,
    name: "MCP connector",
    tag: "PollStream inside other AI assistants",
    points: [
      "A setup page that connects PollStream's data to ChatGPT, Claude, Gemini and Grok through the Model Context Protocol.",
      "Step-by-step instructions for each assistant, so users can ask PollStream questions from the tools they already use.",
    ],
  },
  {
    icon: <FiLayers />,
    name: "Dashboard & briefings",
    tag: "A home for daily intelligence",
    points: [
      "Tracking cards with sparklines, recent updates and the latest briefings.",
      "An interactive 3D globe, an expert directory and a compact dashboard mode.",
      "Briefing pages with a sidebar, detail views and release management.",
    ],
  },
];

const platform = [
  { icon: <FiUsers />, title: "Workspaces & billing", text: "Workspaces with members, invites and permissions. Stripe billing with plans, a wallet and usage charts per product." },
  { icon: <FiShield />, title: "Sign-in & security", text: "Email OTP, WhatsApp sign-in and passkeys, automatic token refresh and a terms-of-use gate." },
  { icon: <FiSliders />, title: "Admin panel", text: "20+ admin pages: AI usage and cost logs, agent and persona management, data and weights management, billing plans and error logs." },
  { icon: <FiGlobe />, title: "Real-time & global", text: "SignalR for live updates with reconnect handling, automatic translation into the user's language, and light and dark themes." },
];

const engineering = [
  "A typed API layer: one Axios client with token refresh and workspace headers, and api → queries → mutations modules for every feature on TanStack Query.",
  "Real-time updates over SignalR, wired into React Query so screens refresh without reloading.",
  "Route-level code splitting with lazy routes, keeping a very large app fast to load.",
  "One Docker image that runs on many hosts: runtime config is injected at container start, so the same build serves every region.",
  "A separate MCP app bundle and a chart layout checker, built from the same codebase.",
  "Small touches that make waiting feel short: mini games (Chess, Snake, Pong and more) while long AI jobs run.",
];

const Eyebrow = ({ children }) => <p className="eyebrow mb-4">{children}</p>;

export default function PollStreamCaseStudy() {
  return (
    <main className="relative overflow-x-clip">
      {/* HERO */}
      <section className="relative pt-32 md:pt-40 pb-12">
        <div className="absolute inset-0 bg-grid pointer-events-none" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-[#6b5bff]/20 blur-[120px] pointer-events-none" />
        <div className="container relative mx-auto max-w-[1100px]">
          <Link href="/#client-work" className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors mb-10">
            <FiArrowLeft /> Back to client work
          </Link>
          <Eyebrow>Case study · AI product</Eyebrow>
          <h1 className="text-[40px] sm:text-[56px] md:text-[64px] font-semibold tracking-[-0.04em] leading-[1.02] mb-6 max-w-[900px]">
            PollStream: <span className="text-gradient">public-affairs intelligence</span>, built end to end.
          </h1>
          <p className="text-lg text-white/60 leading-relaxed max-w-[680px] mb-10">
            PollStream gives public-affairs teams instant access to public opinion: AI answers from real survey data, live issue
            tracking, AI-designed polls and branded reports. I built the entire web app, every screen and every interaction, and worked on the Siren backend.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="https://pollstream.ai/" target="_blank" rel="noopener noreferrer" className="btn-primary">
              Visit pollstream.ai <FiArrowUpRight />
            </a>
            <Link href="/#contact" className="btn-ghost">Build something like this</Link>
          </div>

          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden border border-white/[0.07] bg-white/[0.07]">
            {facts.map((f) => (
              <div key={f.label} className="p-5 md:p-6 bg-ink">
                <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/35 mb-2">{f.label}</div>
                <div className="text-sm text-white/85">{f.value}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 card overflow-hidden">
            <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/[0.07]">
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
              <span className="ml-3 font-mono text-[11px] text-white/35">pollstream.ai</span>
            </div>
            <Image src="/assets/projects/pollstream.jpg" alt="PollStream website" width={1053} height={653} priority className="w-full h-auto" />
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="py-12">
        <div className="container mx-auto max-w-[1100px] grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="card p-6">
              <div className="text-3xl md:text-4xl font-semibold tracking-tight">{s.num}</div>
              <div className="text-sm text-white/50 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* MODULES */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto max-w-[1100px]">
          <div className="max-w-[640px] mb-12">
            <Eyebrow>What I built</Eyebrow>
            <h2 className="h2">Eight products in one app</h2>
            <p className="p mt-4 text-lg">Each module is a product of its own, sharing one design system, one data layer and one real-time connection. Two of them go deepest.</p>
          </div>
          <div className="flex flex-col gap-4 mb-4">
            {deepDives.map((d) => (
              <div key={d.name} className="card p-7 md:p-10">
                <div className="grid lg:grid-cols-[1fr_1.6fr] gap-8 lg:gap-12">
                  <div>
                    <div className="flex items-center gap-3 mb-5">
                      <span className="w-11 h-11 rounded-xl bg-accent/10 text-accent grid place-items-center text-xl">{d.icon}</span>
                      <h3 className="text-2xl font-semibold">{d.name}</h3>
                    </div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-accent mb-4">{d.tag}</p>
                    <p className="text-white/65 leading-relaxed">{d.what}</p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-8">
                    {d.groups.map((g) => (
                      <div key={g.title}>
                        <h4 className="font-mono text-xs uppercase tracking-[0.15em] text-white/40 pb-3 mb-4 border-b border-white/[0.07]">{g.title}</h4>
                        <ul className="flex flex-col gap-3">
                          {g.points.map((pt) => (
                            <li key={pt} className="text-sm text-white/65 leading-relaxed flex gap-2.5">
                              <span className="mt-2 w-1 h-1 rounded-full bg-accent/70 shrink-0" />{pt}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {modules.map((m) => (
              <div key={m.name} className="card p-7 hover:border-white/15 transition-colors">
                <div className="flex items-center gap-3 mb-5">
                  <span className="w-10 h-10 rounded-xl bg-accent/10 text-accent grid place-items-center text-lg">{m.icon}</span>
                  <div>
                    <h3 className="font-semibold text-lg leading-tight">{m.name}</h3>
                    <p className="text-sm text-white/45">{m.tag}</p>
                  </div>
                </div>
                <ul className="flex flex-col gap-3">
                  {m.points.map((pt) => (
                    <li key={pt} className="text-sm text-white/65 leading-relaxed flex gap-2.5">
                      <span className="mt-2 w-1 h-1 rounded-full bg-accent/70 shrink-0" />{pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLATFORM */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto max-w-[1100px]">
          <div className="max-w-[640px] mb-12">
            <Eyebrow>The platform underneath</Eyebrow>
            <h2 className="h2">Everything a SaaS needs to run</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {platform.map((p) => (
              <div key={p.title} className="card p-6">
                <span className="w-10 h-10 rounded-xl bg-white/5 text-white/80 grid place-items-center text-lg mb-6">{p.icon}</span>
                <h3 className="font-semibold mb-2">{p.title}</h3>
                <p className="text-sm text-white/55 leading-relaxed">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ENGINEERING */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto max-w-[1100px] grid lg:grid-cols-[1fr_1.3fr] gap-12">
          <div>
            <Eyebrow>Engineering</Eyebrow>
            <h2 className="h2 mb-5">How it holds together</h2>
            <p className="p">A codebase this size only stays fast and maintainable with firm patterns. These are the ones I set and followed.</p>
            <div className="flex flex-wrap gap-2 mt-8">
              {stack.map((t) => <span key={t} className="chip">{t}</span>)}
            </div>
          </div>
          <ul className="flex flex-col">
            {engineering.map((e, i) => (
              <li key={e} className="flex gap-5 py-5 border-t border-white/[0.07] first:border-t-0 first:pt-0">
                <span className="font-mono text-sm text-accent pt-0.5">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-white/70 leading-relaxed">{e}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto max-w-[1100px]">
          <div className="relative card overflow-hidden p-8 md:p-12 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div className="absolute -top-32 -right-32 w-[420px] h-[420px] rounded-full bg-accent/15 blur-[100px] pointer-events-none" />
            <div className="relative max-w-[560px]">
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-3">Need an AI product built like this?</h2>
              <p className="p">AI chat over your data, real-time dashboards, report builders and billing. I can build it for your team.</p>
            </div>
            <Link href="/#contact" className="btn-primary relative shrink-0">Book a free call <FiArrowRight /></Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.07] py-8">
        <div className="container mx-auto max-w-[1100px] flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-white/40">
          <span>© {new Date().getFullYear()} Bhavya Mandviya</span>
          <span className="font-mono text-xs">PollStream is a product of Softwurk Ltd.</span>
        </div>
      </footer>
    </main>
  );
}
