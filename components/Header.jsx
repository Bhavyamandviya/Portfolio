"use client";

import { useEffect, useState } from "react";
import { HiMenuAlt3, HiX } from "react-icons/hi";

const links = [
  { name: "Work", href: "/#work" },
  { name: "Services", href: "/#services" },
  { name: "Projects", href: "/#projects" },
  { name: "Client work", href: "/#client-work" },
  { name: "Experience", href: "/#experience" },
  { name: "Process", href: "/#process" },
];

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-4 pt-4">
      <div
        className={`mx-auto max-w-[1100px] h-14 flex items-center justify-between rounded-full px-5 transition-all duration-300 ${
          scrolled || open ? "bg-ink/75 backdrop-blur-xl border border-white/10 shadow-lg shadow-black/40" : "border border-transparent"
        }`}
      >
        <a href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="w-7 h-7 rounded-lg bg-accent text-ink grid place-items-center font-mono text-sm font-bold">B</span>
          Bhavya Mandviya
        </a>
        <nav className="hidden lg:flex items-center gap-7">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-white/60 hover:text-white transition-colors">
              {l.name}
            </a>
          ))}
        </nav>
        <a href="/#contact" className="hidden lg:inline-flex rounded-full bg-white text-ink text-sm font-semibold px-4 py-2 hover:bg-accent transition-colors">
          Book a call
        </a>
        <button className="lg:hidden text-2xl" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <HiX /> : <HiMenuAlt3 />}
        </button>
      </div>
      {open && (
        <nav className="lg:hidden mx-auto max-w-[1100px] mt-2 rounded-2xl bg-ink/95 backdrop-blur-xl border border-white/10 p-3 flex flex-col">
          {[...links, { name: "Contact", href: "/#contact" }].map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="px-3 py-3 rounded-lg hover:bg-white/5">
              {l.name}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Header;
