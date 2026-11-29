// src/pages/Reviews.jsx
// Reviews page: dark banner, rating summary, review cards, call band.
// React + Tailwind + CSS only. Banner animates on load, the rest plays once on scroll.
import { useEffect, useRef, useState } from "react";

const BUSINESS = {
  name: "On Green Enterprises",
  city: "Raleigh, NC",
  phoneDisplay: "(919) 578-1870",
  phoneHref: "tel:+19195781870",
  rating: 5.0,
  reviewCount: 9,
};

// Opens the business on Google Maps. Replace with the exact "see all reviews" link from the client's Google profile when you have it.
const GOOGLE_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  "On Green Enterprises LLC 5540 Centerview Dr Ste 200 Raleigh NC 27606"
)}`;

// Banner photo: "a blue car being loaded onto a flatbed truck" on Unsplash (free under the Unsplash License). Placeholder.
const PHOTO = "https://images.unsplash.com/photo-1686966933735-305bd8fe0a77";
const photoUrl = (w) => `${PHOTO}?fm=webp&q=40&w=${w}`;

// Real Google reviews from the client's listing, shown with first name and last initial.
// Get the owner's OK (and ideally the reviewers') before publishing. Some may be cut short on Google ("More"), so check the full text.
// To add more, copy the same shape into this list.
const REVIEWS = [
  {
    name: "Vicki N.",
    text: "Great experience! We were stuck in the middle of the road at 2:30 in the morning and needed a tow, and he was the only guy that would respond to us and got us out of a difficult spot. Super fast, super friendly and reasonably priced. Highly recommend.",
  },
  {
    name: "Shanese J.",
    text: "Great experience! I was locked out of my vehicle and contacted On Green Enterprises. They were able to get someone to me quickly. The service and rates were amazing. 10/10 recommend!!",
    reply: "Thank you for choosing On Green Enterprises!",
  },
  {
    name: "Corey P.",
    tag: "Local Guide",
    text: "I broke down on the Interstate and Rob was able to get me quickly and safely to a garage. I had my dog with me and some luggage and he was super supportive and helpful. Highly recommend them.",
    reply: "Thank you for giving us a chance! Happy to help anytime!",
  },
];

// What customers mention most, taken from the reviews above.
const HIGHLIGHTS = ["Fast response", "Friendly service", "Fair prices"];

const paths = {
  phone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",
  external: "M7 17L17 7M8 7h9v9",
  star: "m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z",
  check: "M5 12.5l4.5 4.5L19 7.5",
};

function Icon({ name, className = "h-5 w-5", fill = "none", strokeWidth = 2 }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={fill} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

const css = `
/* Banner: plays on load */
.rv-photo { opacity: 0; filter: grayscale(.9) contrast(1.05); transition: opacity .9s ease; animation: rv-zoom 14s cubic-bezier(.2,.6,.2,1) both; will-change: transform; }
.rv-photo.rv-on { opacity: 1; }
@keyframes rv-zoom { from { transform: scale(1.14); } }
.rv-shade { background: linear-gradient(180deg, rgba(0,0,0,.7) 0%, rgba(0,0,0,.6) 55%, rgba(0,0,0,.85) 100%); }
.rv-beacon {
  position: absolute; width: 34rem; height: 34rem; border-radius: 9999px; pointer-events: none; opacity: 0;
  background: radial-gradient(closest-side, rgba(255,194,14,.26), transparent);
  animation: rv-flash 2s ease-in-out .8s infinite;
}
.rv-beacon.rv-b { animation-delay: 1.8s; }
@keyframes rv-flash { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
@keyframes rv-up { from { transform: translate3d(0,110%,0); } }
.rv-up { animation: rv-up .9s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }
@keyframes rv-rise { from { opacity: 0; transform: translate3d(0,14px,0); } }
.rv-rise { animation: rv-rise .8s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }

/* Scroll reveal: hidden until in view, then plays once */
.rv-fade {
  opacity: 0; transform: translate3d(0, 24px, 0);
  transition: opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1);
  transition-delay: calc(var(--d, 0) * 1ms);
}
.rv[data-in="true"] .rv-fade { opacity: 1; transform: none; }

/* Stars pop in one after another */
.rv-star { opacity: 0; transform: scale(.4) rotate(-20deg); transition: opacity .4s ease, transform .5s cubic-bezier(.3,1.5,.5,1); transition-delay: calc(var(--d, 0) * 1ms); }
.rv[data-in="true"] .rv-star { opacity: 1; transform: none; }

/* Cards */
.rv-card { position: relative; overflow: hidden; transition: transform .35s ease, box-shadow .35s ease; }
.rv-card:hover { transform: translateY(-6px); box-shadow: 0 24px 50px -22px rgba(0,0,0,.4); }
.rv-card::before {
  content: ""; position: absolute; left: 0; right: 0; top: 0; height: 4px; background: #FFC20E;
  transform: scaleX(0); transform-origin: left; transition: transform .45s ease;
}
.rv-card:hover::before { transform: scaleX(1); }

.rv-call { position: relative; }
.rv-call::after {
  content: ""; position: absolute; inset: 0; border-radius: 9999px; pointer-events: none;
  border: 2px solid #FFC20E; opacity: 0; animation: rv-ring 2.4s ease-out 1.5s infinite;
}
@keyframes rv-ring { 0% { opacity: .75; transform: scale(1); } 100% { opacity: 0; transform: scale(1.18); } }

@media (prefers-reduced-motion: reduce) {
  .rv-photo, .rv-up, .rv-rise, .rv-beacon, .rv-call::after { animation: none; }
  .rv-fade, .rv-star { opacity: 1; transform: none; transition: none; }
  .rv-card, .rv-card::before { transition: none; }
}
`;

const markLoaded = (el) => {
  if (el && el.complete && el.naturalWidth > 0) el.classList.add("rv-on");
};

function useInView(threshold = 0.15) {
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
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return [ref, seen];
}

function Reveal({ as: Tag = "div", className = "", children, ...rest }) {
  const [ref, seen] = useInView();
  return (
    <Tag ref={ref} data-in={seen} className={`rv ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

// Counts from 0 up to the rating when it scrolls into view (shows the final number if motion is reduced)
function CountUp({ to, decimals = 1, duration = 1400 }) {
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [ref, seen] = useInView(0.4);
  const [value, setValue] = useState(reduced ? to : 0);

  useEffect(() => {
    if (!seen || reduced) return undefined;
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / duration, 1);
      setValue(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, reduced, to, duration]);

  return <span ref={ref}>{value.toFixed(decimals)}</span>;
}

const Stars = ({ className = "h-6 w-6", baseDelay = 0 }) => (
  <span className="inline-flex gap-1 text-[#FFC20E]" aria-hidden="true">
    {[0, 1, 2, 3, 4].map((i) => (
      <span key={i} className="rv-star" style={{ "--d": baseDelay + i * 110 }}>
        <Icon name="star" fill="currentColor" strokeWidth={1} className={className} />
      </span>
    ))}
  </span>
);

export default function Reviews() {
  return (
    <main id="reviews" className="scroll-mt-[84px] text-[#1B1B1B]">
      <style>{css}</style>

      {/* Dark banner */}
      <section className="relative isolate overflow-hidden bg-[#151515] px-6 py-20 text-center text-white sm:py-28">
        <img
          ref={markLoaded}
          src={photoUrl(1600)}
          srcSet={`${photoUrl(800)} 800w, ${photoUrl(1600)} 1600w, ${photoUrl(2400)} 2400w`}
          sizes="100vw"
          alt=""
          decoding="async"
          onLoad={(e) => e.currentTarget.classList.add("rv-on")}
          className="rv-photo absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div aria-hidden="true" className="rv-shade absolute inset-0 -z-10" />
        <div aria-hidden="true" className="absolute inset-0 -z-[5] overflow-hidden">
          <div className="rv-beacon -left-32 -top-40" />
          <div className="rv-beacon rv-b -bottom-48 -right-32" />
        </div>

        <h1 className="mx-auto max-w-4xl text-5xl uppercase leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          <span className="block overflow-hidden pb-[0.12em]">
            <span className="rv-up block font-light" style={{ "--d": 80 }}>Customer</span>
          </span>
          <span className="block overflow-hidden pb-[0.12em]">
            <span className="rv-up block font-extrabold text-[#FFC20E]" style={{ "--d": 220 }}>Reviews</span>
          </span>
        </h1>

        <p className="rv-rise mx-auto mt-5 max-w-xl text-lg text-white/80" style={{ "--d": 450 }}>
          What drivers say after we have helped them on the road.
        </p>

        <nav aria-label="Breadcrumb" className="rv-rise mt-6 text-sm text-white/70" style={{ "--d": 600 }}>
          <a href="#home" className="transition hover:text-[#FFC20E]">Home</a>
          <span className="mx-2" aria-hidden="true">/</span>
          <span className="text-[#FFC20E]">Reviews</span>
        </nav>
      </section>

      {/* Summary + review cards */}
      <Reveal as="section" className="bg-[#F5F5F3] px-6 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl">
          {/* Rating summary */}
          <div className="rv-fade grid items-center gap-10 rounded-3xl bg-[#1B1B1B] p-8 text-white sm:p-12 md:grid-cols-[auto_1fr] md:gap-16" style={{ "--d": 0 }}>
            <div className="text-center md:text-left">
              <p className="text-8xl font-extrabold leading-none tracking-tight text-[#FFC20E] sm:text-9xl">
                <CountUp to={BUSINESS.rating} />
              </p>
              <div className="mt-4 flex justify-center md:justify-start">
                <Stars baseDelay={500} />
              </div>
              <p className="mt-3 text-white/70">
                from {BUSINESS.reviewCount} Google reviews
              </p>
            </div>

            <div className="text-center md:text-left">
              <p className="text-xl font-semibold">Customers mention</p>
              <ul className="mt-4 flex flex-wrap justify-center gap-3 md:justify-start">
                {HIGHLIGHTS.map((h) => (
                  <li key={h} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 font-semibold">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-[#FFC20E] text-[#1B1B1B]">
                      <Icon name="check" className="h-3 w-3" strokeWidth={3.5} />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
              <a
                href={GOOGLE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 font-bold text-[#FFC20E] underline decoration-[#FFC20E]/40 underline-offset-8 transition hover:decoration-[#FFC20E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFC20E]"
              >
                See all reviews on Google Maps
                <Icon name="external" className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Review cards */}
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((r, i) => (
              <div key={r.name} className="rv-fade" style={{ "--d": 200 + i * 140 }}>
                <figure className="rv-card flex h-full flex-col rounded-2xl bg-white p-8 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.25)]">
                  <Stars className="h-5 w-5" baseDelay={500 + i * 140} />

                  <blockquote className="mt-5 flex-1 text-lg leading-relaxed text-[#2f2f2f]">
                    <span aria-hidden="true" className="mr-1 text-4xl font-extrabold leading-none text-[#FFC20E]">&ldquo;</span>
                    {r.text}
                  </blockquote>

                  {r.reply && (
                    <div className="mt-6 rounded-xl bg-[#F5F5F3] p-4 text-sm leading-relaxed">
                      <p className="font-bold">Reply from the owner</p>
                      <p className="mt-1 text-[#4a4a4a]">{r.reply}</p>
                    </div>
                  )}

                  <figcaption className="mt-6 flex items-center gap-3 border-t border-black/10 pt-5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#FFC20E] text-lg font-extrabold">
                      {r.name.charAt(0)}
                    </span>
                    <span className="leading-tight">
                      <span className="block font-bold">{r.name}</span>
                      <span className="block text-sm text-[#5a5a5a]">
                        Google review{r.tag ? `, ${r.tag}` : ""}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Call band */}
      <Reveal as="section" className="bg-[#2a2a2a] px-6 py-20 text-center text-white sm:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="rv-fade text-3xl uppercase leading-[1.1] tracking-tight sm:text-5xl" style={{ "--d": 0 }}>
            <span className="block font-light">Need help on the road</span>
            <span className="block font-extrabold text-[#FFC20E]">right now?</span>
          </h2>
          <p className="rv-fade mx-auto mt-5 max-w-xl text-lg text-white/75" style={{ "--d": 120 }}>
            {BUSINESS.name} is open 24 hours. Call and tell us where you are.
          </p>

          <div className="rv-fade mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row" style={{ "--d": 240 }}>
            <a
              href={BUSINESS.phoneHref}
              className="rv-call inline-flex items-center justify-center gap-3 rounded-full bg-[#FFC20E] px-9 py-4 text-lg font-bold text-[#1B1B1B] transition hover:bg-[#FFD24D] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <Icon name="phone" />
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