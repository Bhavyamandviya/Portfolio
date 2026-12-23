import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiArrowUpRight, FiArrowRight, FiGithub, FiCheck } from "react-icons/fi";
import { builtProjects } from "@/lib/builds";

// Case studies for my own open-source builds. Every project in builtProjects with a `study` gets a page here.
// (PollStream has its own hand-written page at /work/pollstream, which takes precedence over this route.)
const withStudy = builtProjects.filter((p) => p.study);

export const dynamicParams = false;

export function generateStaticParams() {
  return withStudy.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }) {
  const p = withStudy.find((x) => x.slug === params.slug);
  if (!p) return {};
  return {
    metadataBase: new URL("https://portfolio-bhavya.vercel.app"),
    title: p.study.title,
    description: p.study.description,
    openGraph: { title: p.study.title, description: p.study.description, images: [p.study.gallery[0]?.image || p.image] },
  };
}

const Eyebrow = ({ children }) => <p className="eyebrow mb-4">{children}</p>;

const host = (url) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

export default function BuildCaseStudy({ params }) {
  const idx = withStudy.findIndex((x) => x.slug === params.slug);
  if (idx < 0) notFound();
  const p = withStudy[idx];
  const s = p.study;
  const next = withStudy[(idx + 1) % withStudy.length];
  const [lead, accent, rest] = s.headline;

  return (
    <main className="relative overflow-x-clip">
      {/* HERO */}
      <section className="relative pt-32 md:pt-40 pb-12">
        <div className="absolute inset-0 bg-grid pointer-events-none" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-accent/15 blur-[120px] pointer-events-none" />
        <div className="container relative mx-auto max-w-[1100px]">
          <Link href="/#projects" className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors mb-10">
            <FiArrowLeft /> Back to projects
          </Link>
          <Eyebrow>Case study · Open-source build</Eyebrow>
          <h1 className="text-[40px] sm:text-[56px] md:text-[64px] font-semibold tracking-[-0.04em] leading-[1.02] mb-6 max-w-[900px]">
            {lead} <span className="text-gradient">{accent}</span> {rest}
          </h1>
          <p className="text-lg text-white/60 leading-relaxed max-w-[680px] mb-10">{s.summary}</p>
          <div className="flex flex-wrap gap-3">
            <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Try the live demo <FiArrowUpRight />
            </a>
            <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <FiGithub /> View on GitHub
            </a>
          </div>
          {s.liveNote && <p className="mt-4 text-xs text-white/40 max-w-[620px]">{s.liveNote}</p>}

          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden border border-white/[0.07] bg-white/[0.07]">
            {s.facts.map((f) => (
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
              <span className="ml-3 font-mono text-[11px] text-white/35 truncate">{host(p.live)}</span>
            </div>
            <Image src={p.image} alt={`${p.name}: ${s.gallery[0]?.title || "screenshot"}`} width={2560} height={1600} priority
              sizes="(max-width: 1148px) 100vw, 1100px" className="w-full h-auto" />
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="py-12">
        <div className="container mx-auto max-w-[1100px] grid grid-cols-2 md:grid-cols-4 gap-4">
          {s.stats.map((st) => (
            <div key={st.label} className="card p-6">
              <div className="text-3xl md:text-4xl font-semibold tracking-tight">{st.num}</div>
              <div className="text-sm text-white/50 mt-1">{st.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* PROBLEM */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto max-w-[1100px] grid lg:grid-cols-[1fr_1.3fr] gap-10 lg:gap-12">
          <div>
            <Eyebrow>The problem</Eyebrow>
            <h2 className="h2">What it solves</h2>
          </div>
          <div className="flex flex-col gap-5">
            {s.problem.map((para) => <p key={para} className="text-white/70 text-lg leading-relaxed">{para}</p>)}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto max-w-[1100px]">
          <div className="max-w-[640px] mb-12">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="h2">The architecture, in plain words</h2>
          </div>
          <div className={`grid sm:grid-cols-2 ${s.how.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"} gap-4`}>
            {s.how.map((h, i) => (
              <div key={h.title} className="card p-6">
                <div className="font-mono text-sm text-accent mb-6">{String(i + 1).padStart(2, "0")}</div>
                <h3 className="font-semibold mb-2">{h.title}</h3>
                <p className="text-sm text-white/55 leading-relaxed">{h.text}</p>
              </div>
            ))}
          </div>
          {s.howNote && <p className="p mt-8 max-w-[820px]">{s.howNote}</p>}
        </div>
      </section>

      {/* GALLERY */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto max-w-[1100px]">
          <div className="max-w-[640px] mb-12">
            <Eyebrow>Key features</Eyebrow>
            <h2 className="h2">A tour of the live app</h2>
            <p className="p mt-4 text-lg">Real screenshots of the live demo. Click any one to open it full size.</p>
          </div>
          <div className="flex flex-col gap-10 md:gap-14">
            {s.gallery.map((g, i) => (
              <figure key={g.image} className="grid lg:grid-cols-[1.7fr_1fr] gap-6 lg:gap-10 items-center">
                <a href={g.image} target="_blank" rel="noopener noreferrer"
                  className={`card overflow-hidden block hover:border-white/20 transition-colors ${i % 2 ? "lg:order-2" : ""}`}>
                  <Image src={g.image} alt={`${p.name}: ${g.title}`} width={2560} height={1600}
                    sizes="(max-width: 960px) 100vw, 680px" className="w-full h-auto" />
                </a>
                <figcaption className={i % 2 ? "lg:order-1" : ""}>
                  <div className="font-mono text-xs text-accent mb-3">{String(i + 1).padStart(2, "0")}</div>
                  <h3 className="text-xl font-semibold mb-3">{g.title}</h3>
                  <p className="text-white/60 leading-relaxed">{g.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="card p-7 md:p-10 mt-14">
            <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-white/40 pb-3 mb-6 border-b border-white/[0.07]">Everything it does</h3>
            <ul className="grid md:grid-cols-2 gap-x-10 gap-y-4">
              {s.features.map((f) => (
                <li key={f} className="flex gap-3 text-white/75 leading-relaxed">
                  <span className="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-accent/15 text-accent grid place-items-center text-xs"><FiCheck /></span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* STACK & HARD PARTS */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto max-w-[1100px] grid lg:grid-cols-[1fr_1.3fr] gap-12">
          <div>
            <Eyebrow>Engineering</Eyebrow>
            <h2 className="h2 mb-5">Tech stack and the hard parts</h2>
            <p className="p">The parts that took the most thought, and how each one was solved.</p>
            <div className="flex flex-wrap gap-2 mt-8">
              {s.stackDetail.map((t) => <span key={t} className="chip">{t}</span>)}
            </div>
          </div>
          <ul className="flex flex-col">
            {s.hard.map((h, i) => (
              <li key={h} className="flex gap-5 py-5 border-t border-white/[0.07] first:border-t-0 first:pt-0">
                <span className="font-mono text-sm text-accent pt-0.5">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-white/70 leading-relaxed">{h}</span>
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
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-3">Want something like {p.name} in your product?</h2>
              <p className="p">Try the demo, read the code, then tell me what you&apos;re building. I can build it for your team.</p>
            </div>
            <div className="relative flex flex-wrap gap-3 shrink-0">
              <Link href="/#contact" className="btn-primary">Book a free call <FiArrowRight /></Link>
              <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn-ghost">Live demo <FiArrowUpRight /></a>
            </div>
          </div>
          {next && next.slug !== p.slug && (
            <Link href={`/work/${next.slug}`} className="group mt-6 card p-6 md:p-7 flex items-center justify-between gap-6 hover:border-white/15 transition-colors">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/35 mb-1">Next case study</div>
                <div className="text-lg font-semibold">{next.name}</div>
                <div className="text-sm text-white/50">{next.tag.replace(/^Open source · /, "")}</div>
              </div>
              <FiArrowRight className="text-xl text-white/50 group-hover:text-accent group-hover:translate-x-1 transition" />
            </Link>
          )}
        </div>
      </section>

      <footer className="border-t border-white/[0.07] py-8">
        <div className="container mx-auto max-w-[1100px] flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-white/40">
          <span>© {new Date().getFullYear()} Bhavya Mandviya</span>
          <a href={p.github} target="_blank" rel="noopener noreferrer" className="font-mono text-xs hover:text-white transition-colors">{host(p.github)}</a>
        </div>
      </footer>
    </main>
  );
}
