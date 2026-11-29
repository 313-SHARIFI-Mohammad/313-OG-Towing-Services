// src/components/Navbar.jsx
// Shared top navigation. Rendered once in App.jsx, so it shows on every page.
import { useEffect, useState } from "react";

const BUSINESS = { name: "On Green Enterprises" };

const NAV_LEFT = [["Home", "home"], ["About", "about"], ["Services", "services"]];
const NAV_RIGHT = [["Gallery", "gallery"], ["Reviews", "reviews"], ["Contact", "contact"]];
const SECTIONS = [...NAV_LEFT, ...NAV_RIGHT].map(([, id]) => id);

const linkCls = (active) =>
  `text-[15px] font-semibold transition hover:text-[#FFC20E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFC20E] ${
    active ? "text-[#FFC20E]" : "text-white"
  }`;

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const update = () => {
      const offset = 120;
      let current = "home";
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) current = id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const scrollTo = (id) => (e) => {
    e.preventDefault();
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  const renderLinks = (links) =>
    links.map(([label, id]) => (
      <a key={id} href={`#${id}`} onClick={scrollTo(id)} className={linkCls(active === id)}>
        {label}
      </a>
    ));

  return (
    <header className="sticky top-0 z-50 bg-[#2a2a2a] text-white">
      <div className="mx-auto flex h-[84px] max-w-[1400px] items-center justify-between px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-10">
        <nav aria-label="Main" className="hidden items-center justify-around gap-6 lg:flex">
          {renderLinks(NAV_LEFT)}
        </nav>

        <a
          href="#home"
          aria-label={BUSINESS.name}
          onClick={scrollTo("home")}
          className="flex items-center gap-3 lg:mx-14 lg:justify-self-center"
        >
          <span className="grid h-11 w-11 place-items-center rounded-md bg-[#FFC20E] text-xl font-extrabold italic text-[#1B1B1B]">
            OG
          </span>
          <span className="leading-none">
            <span className="block text-2xl font-extrabold italic text-[#FFC20E]">ON GREEN</span>
            <span className="mt-1 block text-[10px] tracking-[0.3em] text-white/70">TOWING SERVICES</span>
          </span>
        </a>

        <nav aria-label="Secondary" className="hidden items-center justify-around gap-6 lg:flex">
          {renderLinks(NAV_RIGHT)}
        </nav>

        <button
          type="button"
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className="grid h-11 w-11 place-items-center rounded-md border border-white/20 lg:hidden"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <nav aria-label="Mobile" className="flex flex-col gap-4 border-t border-white/10 px-6 py-5 lg:hidden">
          {renderLinks(NAV_LEFT)}
          {renderLinks(NAV_RIGHT)}
        </nav>
      )}
    </header>
  );
}

