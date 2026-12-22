"use client";

import { useEffect, useState } from "react";
import { HiMenuAlt3, HiX } from "react-icons/hi";

const links = [
  { name: "Services", href: "#services" },
  { name: "Work", href: "#work" },
  { name: "Projects", href: "#projects" },
  { name: "Experience", href: "#experience" },
  { name: "Skills", href: "#skills" },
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
    <header className={`fixed top-0 inset-x-0 z-40 transition-all ${scrolled || open ? "bg-[#000807]/85 backdrop-blur border-b border-white/5" : ""}`}>
      <div className="container mx-auto max-w-[1100px] h-20 flex items-center justify-between">
        <a href="#home" className="text-2xl font-extrabold tracking-tighter">
          Bhavya<span className="text-accent">.dev</span>
        </a>
        <nav className="hidden xl:flex items-center gap-8">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-white/70 hover:text-accent transition-colors">{l.name}</a>
          ))}
          <a href="#contact" className="rounded-lg bg-accent text-primary text-sm font-semibold px-5 py-2.5 hover:bg-accent-hover transition-colors">Hire me</a>
        </nav>
        <button className="xl:hidden text-3xl" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <HiX /> : <HiMenuAlt3 />}
        </button>
      </div>
      {open && (
        <nav className="xl:hidden container mx-auto flex flex-col gap-1 pb-6">
          {[...links, { name: "Contact", href: "#contact" }].map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 text-lg border-b border-white/5">{l.name}</a>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Header;
