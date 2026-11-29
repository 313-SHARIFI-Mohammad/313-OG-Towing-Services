// src/pages/Services.jsx
// Services page: dark banner, three service cards, emergency call band.
// React + Tailwind + CSS only. Banner animates on load, the rest plays once on scroll.
import { useEffect, useRef, useState } from "react";

const BUSINESS = {
  name: "On Green Enterprises",
  city: "Raleigh, NC",
  phoneDisplay: "(919) 578-1870",
  phoneHref: "tel:+19195781870",
};

// Banner photo: "A tow truck is driving on a street" by Zoshua Colah on Unsplash (free under the Unsplash License).
// Placeholder: replace it with a photo of the client's own truck when you have one.
const PHOTO = "https://images.unsplash.com/photo-1742069029207-0aacf8fa4401";
const photoUrl = (w) => `${PHOTO}?fm=webp&q=40&w=${w}`;

// Only services the Google listing and reviews support: towing, car lockouts, roadside breakdown help.
// Confirm with the client. Add more (jump starts, tire changes, flatbed, long distance...) only if they offer them.
const SERVICES = [
  {
    icon: "key",
    title: "Car lockouts",
    text: "Locked your keys inside? We send someone to you to get you back in your car.",
    points: ["Quick response to your location", "Available around the clock", "Rates customers call reasonable"],
  },
  {
    icon: "truck",
    title: "Emergency towing",
    text: "Broken down or can't drive? We get your vehicle safely to a garage so you are not stuck.",
    points: ["Day and night, 24 hours", "Roadside and interstate breakdowns", "Careful handling of your vehicle"],
    featured: true,
  },
  {
    icon: "wrench",
    title: "Breakdown help",
    text: "Stranded and not sure what to do? Call us and we will help you get off the roadside and on your way.",
    points: ["Friendly, calm help", "Help with luggage and pets", "Day or night"],
  },
];

const ICONS = {
  truck: (
    <>
      <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
      <path d="M15 18H9" />
      <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
      <circle cx="17" cy="18" r="2" />
      <circle cx="7" cy="18" r="2" />
    </>
  ),
  key: (
    <path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4" />
  ),
  wrench: (
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  ),
  phone: (
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

function Icon({ name, className = "h-7 w-7", strokeWidth = 2 }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const css = `
/* Banner: plays on load */
.sv-photo { opacity: 0; filter: grayscale(.9) contrast(1.05); transition: opacity .9s ease; animation: sv-zoom 14s cubic-bezier(.2,.6,.2,1) both; will-change: transform; }
.sv-photo.sv-on { opacity: 1; }
@keyframes sv-zoom { from { transform: scale(1.14); } }
.sv-shade { background: linear-gradient(180deg, rgba(0,0,0,.7) 0%, rgba(0,0,0,.6) 55%, rgba(0,0,0,.85) 100%); }
.sv-beacon {
  position: absolute; width: 34rem; height: 34rem; border-radius: 9999px; pointer-events: none; opacity: 0;
  background: radial-gradient(closest-side, rgba(255,194,14,.26), transparent);
  animation: sv-flash 2s ease-in-out .8s infinite;
}
.sv-beacon.sv-b { animation-delay: 1.8s; }
@keyframes sv-flash { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
@keyframes sv-up { from { transform: translate3d(0,110%,0); } }
.sv-up { animation: sv-up .9s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }
@keyframes sv-rise { from { opacity: 0; transform: translate3d(0,14px,0); } }
.sv-rise { animation: sv-rise .8s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }

/* Scroll reveal: hidden until the block is in view, then plays once */
.sv-fade {
  opacity: 0; transform: translate3d(0, 22px, 0);
  transition: opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1);
  transition-delay: calc(var(--d, 0) * 1ms);
}
.sv[data-in="true"] .sv-fade { opacity: 1; transform: none; }

/* Cards: lift, bar slides in, icon tilts */
.sv-card { position: relative; overflow: hidden; transition: transform .35s ease, box-shadow .35s ease; }
.sv-card:hover { transform: translateY(-6px); box-shadow: 0 24px 50px -22px rgba(0,0,0,.4); }
.sv-card::before {
  content: ""; position: absolute; left: 0; right: 0; top: 0; height: 4px; background: #FFC20E;
  transform: scaleX(0); transform-origin: left; transition: transform .45s ease;
}
.sv-card.sv-feat::before { background: #1B1B1B; }
.sv-card:hover::before { transform: scaleX(1); }
.sv-ico { transition: transform .35s ease; }
.sv-card:hover .sv-ico { transform: rotate(-8deg) scale(1.08); }

.sv-dash { height: 4px; width: 56px; background: repeating-linear-gradient(90deg, #FFC20E 0 6px, transparent 6px 10px); }

/* Call button ring */
.sv-call { position: relative; }
.sv-call::after {
  content: ""; position: absolute; inset: 0; border-radius: 9999px; pointer-events: none;
  border: 2px solid #FFC20E; opacity: 0; animation: sv-ring 2.4s ease-out 1.5s infinite;
}
@keyframes sv-ring { 0% { opacity: .75; transform: scale(1); } 100% { opacity: 0; transform: scale(1.18); } }

@media (prefers-reduced-motion: reduce) {
  .sv-photo, .sv-up, .sv-rise, .sv-beacon, .sv-call::after { animation: none; }
  .sv-fade { opacity: 1; transform: none; transition: none; }
  .sv-card, .sv-ico, .sv-card::before { transition: none; }
}
`;

function useInView() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(
    () => typeof window !== "undefined" && !("IntersectionObserver" in window)
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, seen];
}

// Wrapper that flips data-in once it scrolls into view; children with .sv-fade then animate
function Reveal({ as: Tag = "div", className = "", children, ...rest }) {
  const [ref, seen] = useInView();
  return (
    <Tag ref={ref} data-in={seen} className={`sv ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export default function Services() {
  const photoRef = useRef(null);

  useEffect(() => {
    const img = photoRef.current;
    if (img && img.complete && img.naturalWidth > 0) img.classList.add("sv-on");
  }, []);

  return (
    <main id="services" className="scroll-mt-[84px] text-[#1B1B1B]">
      <style>{css}</style>

      {/* Dark banner */}
      <section className="relative isolate overflow-hidden bg-[#151515] px-6 py-20 text-center text-white sm:py-28">
        <img
          ref={photoRef}
          src={photoUrl(1600)}
          srcSet={`${photoUrl(800)} 800w, ${photoUrl(1600)} 1600w, ${photoUrl(2400)} 2400w`}
          sizes="100vw"
          alt=""
          decoding="async"
          onLoad={(e) => e.currentTarget.classList.add("sv-on")}
          className="sv-photo absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div aria-hidden="true" className="sv-shade absolute inset-0 -z-10" />
        <div aria-hidden="true" className="absolute inset-0 -z-[5] overflow-hidden">
          <div className="sv-beacon -left-32 -top-40" />
          <div className="sv-beacon sv-b -bottom-48 -right-32" />
        </div>

        <h1 className="mx-auto max-w-4xl text-5xl uppercase leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          <span className="block overflow-hidden pb-[0.12em]">
            <span className="sv-up block font-light" style={{ "--d": 80 }}>Our</span>
          </span>
          <span className="block overflow-hidden pb-[0.12em]">
            <span className="sv-up block font-extrabold text-[#FFC20E]" style={{ "--d": 220 }}>Services</span>
          </span>
        </h1>

        <p className="sv-rise mx-auto mt-5 max-w-xl text-lg text-white/80" style={{ "--d": 450 }}>
          Towing, car lockouts and breakdown help in {BUSINESS.city}. Call any hour.
        </p>

        <nav aria-label="Breadcrumb" className="sv-rise mt-6 text-sm text-white/70" style={{ "--d": 600 }}>
          <a href="#home" className="transition hover:text-[#FFC20E]">Home</a>
          <span className="mx-2" aria-hidden="true">/</span>
          <span className="text-[#FFC20E]">Services</span>
        </nav>
      </section>

      {/* Service cards */}
      <Reveal as="section" className="bg-[#F5F5F3] px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <div className="sv-fade sv-dash" style={{ "--d": 0 }} aria-hidden="true" />
            <h2 className="sv-fade mt-5 text-4xl uppercase leading-[1.05] tracking-tight sm:text-5xl" style={{ "--d": 80 }}>
              <span className="block font-light">What we</span>
              <span className="block font-extrabold">can do for you</span>
            </h2>
            <p className="sv-fade mt-5 text-lg leading-relaxed text-[#4a4a4a]" style={{ "--d": 160 }}>
              Whatever went wrong, start with one phone call. {BUSINESS.name} is open
              24 hours a day.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {SERVICES.map((s, i) => (
              <div key={s.title} className="sv-fade" style={{ "--d": 250 + i * 130 }}>
                <article
                  className={`sv-card flex h-full flex-col rounded-2xl p-8 ${
                    s.featured
                      ? "sv-feat bg-[#FFC20E] shadow-[0_24px_50px_-26px_rgba(0,0,0,0.45)]"
                      : "bg-white shadow-[0_10px_40px_-20px_rgba(0,0,0,0.25)]"
                  }`}
                >
                  <span
                    className={`sv-ico grid h-14 w-14 place-items-center rounded-xl ${
                      s.featured ? "bg-[#1B1B1B] text-[#FFC20E]" : "bg-[#FFC20E] text-[#1B1B1B]"
                    }`}
                  >
                    <Icon name={s.icon} />
                  </span>

                  <h3 className="mt-6 text-2xl font-extrabold tracking-tight">{s.title}</h3>
                  <p className={`mt-3 leading-relaxed ${s.featured ? "text-[#1B1B1B]/80" : "text-[#4a4a4a]"}`}>{s.text}</p>

                  <ul className="mt-6 space-y-3">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-start gap-3">
                        <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${s.featured ? "bg-[#1B1B1B] text-[#FFC20E]" : "bg-[#FFC20E] text-[#1B1B1B]"}`}>
                          <Icon name="check" className="h-3 w-3" strokeWidth={3.5} />
                        </span>
                        <span className="font-medium">{p}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={BUSINESS.phoneHref}
                    className="mt-8 inline-flex items-center gap-2 pt-2 font-bold underline decoration-black/30 underline-offset-8 transition hover:decoration-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B1B1B]"
                  >
                    <Icon name="phone" className="h-4 w-4" />
                    Call {BUSINESS.phoneDisplay}
                  </a>
                </article>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Emergency band */}
      <Reveal as="section" className="bg-[#2a2a2a] px-6 py-20 text-center text-white sm:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="sv-fade text-3xl uppercase leading-[1.1] tracking-tight sm:text-5xl" style={{ "--d": 0 }}>
            <span className="block font-light">Broken down in the</span>
            <span className="block font-extrabold text-[#FFC20E]">middle of the night?</span>
          </h2>
          <p className="sv-fade mx-auto mt-5 max-w-xl text-lg text-white/75" style={{ "--d": 120 }}>
            We are open 24 hours. Call, tell us where you are, and we will send help.
          </p>

          <div className="sv-fade mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row" style={{ "--d": 240 }}>
            <a
              href={BUSINESS.phoneHref}
              className="sv-call inline-flex items-center justify-center gap-3 rounded-full bg-[#FFC20E] px-9 py-4 text-lg font-bold text-[#1B1B1B] transition hover:bg-[#FFD24D] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <Icon name="phone" className="h-5 w-5" />
              Call {BUSINESS.phoneDisplay}
            </a>
            <a
              href="#contact"
              className="inline-flex items-center justify-center rounded-full border border-white/25 px-8 py-4 text-lg font-semibold transition hover:border-[#FFC20E] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFC20E]"
            >
              Request a tow online
            </a>
          </div>
        </div>
      </Reveal>
    </main>
  );
}