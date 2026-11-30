// src/pages/Hero.jsx
// Home page hero. React + Tailwind + CSS animation only. The navigation now lives in components/Navbar.jsx.
import { useEffect, useRef } from "react";

const BUSINESS = {
  name: "On Green Enterprises",
  phoneDisplay: ["(919)", "578-1870"],
  phoneHref: "tel:+19195781870",
  rating: "5.0",
};

// Online photo: "a red car is on a flatbed tow truck" by Usman Malik on Unsplash (free under the Unsplash License).
// q=40 keeps it low quality and small; the browser picks 800, 1600 or 2400 px wide to suit the screen.
const PHOTO = "https://images.unsplash.com/photo-1673187139211-1e7ec3dd60ec";
const photoUrl = (w) => `${PHOTO}?fm=webp&q=40&w=${w}`;

const css = `
.hx-base { background: radial-gradient(70rem 36rem at 50% 30%, #2b2b2b 0%, #151515 60%, #0b0b0b 100%); }
.hx-shade { background: linear-gradient(180deg, rgba(0,0,0,.66) 0%, rgba(0,0,0,.58) 50%, rgba(0,0,0,.82) 100%); }

/* Photo: grey like the reference, fades in when loaded, then settles with a slow zoom-out */
.hx-photo {
  opacity: 0; filter: grayscale(.9) contrast(1.05);
  transition: opacity .9s ease; animation: hx-zoom 14s cubic-bezier(.2,.6,.2,1) both; will-change: transform;
}
.hx-photo.hx-on { opacity: 1; }
@keyframes hx-zoom { from { transform: scale(1.14); } }

/* Tow-truck light bar: two amber glows flash in turn */
.hx-beacon {
  position: absolute; width: 42rem; height: 42rem; border-radius: 9999px; pointer-events: none; opacity: 0;
  background: radial-gradient(closest-side, rgba(255,194,14,.28), transparent);
  animation: hx-flash 2s ease-in-out 1.2s infinite;
}
.hx-beacon.hx-b { animation-delay: 2.2s; }
@keyframes hx-flash { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }

/* Load sequence */
@keyframes hx-up { from { transform: translate3d(0,110%,0); } }
.hx-up { animation: hx-up .9s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }
@keyframes hx-fade { from { opacity: 0; transform: translate3d(0,16px,0); } }
.hx-fade { animation: hx-fade .8s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }
@keyframes hx-strip { from { transform: translate3d(0,100%,0); } }
.hx-strip { animation: hx-strip .8s cubic-bezier(.2,.7,.2,1) 1s both; }

/* Ring pulse on the main button */
.hx-call { position: relative; }
.hx-call::after {
  content: ""; position: absolute; inset: 0; border-radius: 9999px; pointer-events: none;
  border: 2px solid #FFC20E; opacity: 0; animation: hx-ring 2.4s ease-out 2.6s infinite;
}
@keyframes hx-ring { 0% { opacity: .75; transform: scale(1); } 100% { opacity: 0; transform: scale(1.18); } }

/* Scroll cue */
@keyframes hx-wheel { 0% { opacity: 0; transform: translateY(0); } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(8px); } }
.hx-wheel { animation: hx-wheel 1.6s ease-in-out infinite; }

/* Slanted dark phone block (desktop) */
@media (min-width: 768px) { .hx-slant { clip-path: polygon(5% 0, 100% 0, 95% 100%, 0 100%); } }

@media (prefers-reduced-motion: reduce) {
  .hx-photo, .hx-up, .hx-fade, .hx-strip, .hx-beacon, .hx-call::after, .hx-wheel { animation: none; }
}
`;

const ico = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const PhoneIcon = ({ className = "h-5 w-5" }) => (
  <svg {...ico} className={className}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);
const ClockIcon = () => (
  <svg {...ico} className="h-5 w-5">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
const StarIcon = () => (
  <svg {...ico} className="h-5 w-5" fill="currentColor" strokeWidth="1">
    <path d="m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z" />
  </svg>
);

export default function Hero() {
  const photoRef = useRef(null);

  // Handles a photo that is already cached before React attaches onLoad
  useEffect(() => {
    const img = photoRef.current;
    if (img && img.complete && img.naturalWidth > 0) img.classList.add("hx-on");
  }, []);

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[calc(100svh-84px)] scroll-mt-[84px] flex-col overflow-hidden bg-[#111] text-white"
    >
      <style>{css}</style>

      {/* Background: dark base, online photo, shade, flashing glows */}
      <div aria-hidden="true" className="hx-base absolute inset-0 -z-30" />
      <img
        ref={photoRef}
        src={photoUrl(1600)}
        srcSet={`${photoUrl(800)} 800w, ${photoUrl(1600)} 1600w, ${photoUrl(2400)} 2400w`}
        sizes="100vw"
        alt=""
        decoding="async"
        onLoad={(e) => e.currentTarget.classList.add("hx-on")}
        className="hx-photo absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div aria-hidden="true" className="hx-shade absolute inset-0 -z-10" />
      <div aria-hidden="true" className="absolute inset-0 -z-[5] overflow-hidden">
        <div className="hx-beacon -left-40 -top-40" />
        <div className="hx-beacon hx-b -bottom-60 -right-40" />
      </div>

      {/* Center message */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="max-w-5xl text-4xl uppercase leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          <span className="block overflow-hidden pb-[0.12em]">
            <span className="hx-up block font-light" style={{ "--d": 100 }}>
              Stuck in Raleigh?
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.12em]">
            <span className="hx-up block font-extrabold text-[#FFC20E]" style={{ "--d": 260 }}>
              We&rsquo;ll get you moving.
            </span>
          </span>
        </h1>

        <p className="hx-fade mt-6 max-w-2xl text-lg text-white/80 sm:text-xl" style={{ "--d": 500 }}>
          Towing, car lockouts and breakdown help, day or night. Fast arrival, fair
          prices, and a driver who treats you and your car with care.
        </p>

        <div className="hx-fade mt-10 flex flex-col items-center gap-4 sm:flex-row" style={{ "--d": 650 }}>
          <a
            href="#contact"
            className="hx-call inline-flex items-center justify-center rounded-full bg-[#FFC20E] px-9 py-4 text-lg font-bold text-[#1B1B1B] transition hover:bg-[#FFD24D] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Request a tow
          </a>
          <a
            href={BUSINESS.phoneHref}
            className="inline-flex items-center justify-center gap-3 rounded-full border border-white/20 bg-[#1B1B1B]/90 px-8 py-4 text-lg font-semibold transition hover:border-[#FFC20E] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFC20E]"
          >
            <PhoneIcon />
            Call {BUSINESS.phoneDisplay.join(" ")}
          </a>
        </div>

        <a
          href="#about"
          aria-label="About us"
          className="hx-fade mt-14 hidden flex-col items-center gap-2 text-sm text-white/60 transition hover:text-white sm:flex"
          style={{ "--d": 900 }}
        >
          <svg viewBox="0 0 24 32" className="h-8 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="3" y="2" width="18" height="28" rx="9" />
            <line className="hx-wheel" x1="12" y1="8" x2="12" y2="13" strokeLinecap="round" />
          </svg>
          ABOUT US
        </a>
      </div>

      {/* Info strip: yellow sides, slanted dark phone block */}
      <div className="hx-strip relative z-10 bg-[#FFC20E] text-[#1B1B1B]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-2 md:grid-cols-[1fr_auto_1fr]">
          <a
            href={BUSINESS.phoneHref}
            className="hx-slant col-span-2 flex items-center justify-center bg-[#1B1B1B] px-8 py-5 text-2xl text-[#FFC20E] md:order-2 md:col-span-1 md:px-24 md:text-3xl"
          >
            <span className="font-light">{BUSINESS.phoneDisplay[0]}</span>
            &nbsp;
            <span className="font-extrabold">{BUSINESS.phoneDisplay[1]}</span>
          </a>

          <div className="flex items-center gap-3 px-5 py-4 md:order-1 md:px-10">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-black/10">
              <ClockIcon />
            </span>
            <p className="text-sm uppercase leading-tight sm:text-base">
              <strong className="font-extrabold">Open 24 hours</strong>
            </p>
          </div>

          <div className="flex items-center gap-3 px-5 py-4 md:order-3 md:justify-end md:px-10">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-black/10">
              <StarIcon />
            </span>
            <p className="text-sm uppercase leading-tight sm:text-base">
              <strong className="font-extrabold">{BUSINESS.rating} rating</strong> on Google
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}