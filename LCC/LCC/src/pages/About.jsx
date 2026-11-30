// src/pages/About.jsx
// About section: photo on the left, text and checklist on the right.
// React + Tailwind + CSS only. Animations play once when the section scrolls into view.
import { useEffect, useRef, useState } from "react";

const BUSINESS = {
  name: "On Green Enterprises",
  city: "Raleigh, NC",
  phoneDisplay: "(919) 578-1870",
  phoneHref: "tel:+19195781870",
  rating: "5.0",
  reviewCount: 9,
};

// Online photo: "A tow truck is driving on a street" by Zoshua Colah on Unsplash (free under the Unsplash License).
// Placeholder: replace it with a photo of the client's own truck when you have one.
// q=45 keeps it small; the browser picks the width that suits the screen.
const PHOTO = "https://images.unsplash.com/photo-1742069029207-0aacf8fa4401";
const photoUrl = (w) => `${PHOTO}?fm=webp&q=45&w=${w}`;

// Only claims that come from the Google listing and customer reviews. Confirm with the client before launch.
const POINTS = [
  ["Quick response", ", day or night"],
  ["Open 24 hours", " for towing emergencies"],
  ["Fair, reasonable prices", " that customers mention"],
  ["Friendly, careful drivers", " who help with luggage and pets"],
  ["Towing and car lockouts", " from one phone call"],
];

const css = `
/* Scroll reveal: hidden until the section is in view, then plays once */
.ab-fade {
  opacity: 0; transform: translate3d(0, 18px, 0);
  transition: opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1);
  transition-delay: calc(var(--d, 0) * 1ms);
}
.ab[data-in="true"] .ab-fade { opacity: 1; transform: none; }

/* Photo: yellow panel wipes away while the photo settles */
.ab-wipe {
  position: absolute; inset: 0; z-index: 2; background: #FFC20E; transform-origin: right center;
  transition: transform .95s cubic-bezier(.7,0,.2,1) .15s;
}
.ab[data-in="true"] .ab-wipe { transform: scaleX(0); }
.ab-photo { transform: scale(1.12); transition: transform 1.6s cubic-bezier(.2,.7,.2,1) .15s; will-change: transform; }
.ab[data-in="true"] .ab-photo { transform: none; }

/* Offset yellow frame and the rating badge */
.ab-frame { opacity: 0; transform: translate3d(14px, 14px, 0); transition: opacity .7s ease .5s, transform .7s cubic-bezier(.2,.7,.2,1) .5s; }
.ab[data-in="true"] .ab-frame { opacity: 1; transform: none; }
.ab-badge { opacity: 0; transform: scale(.88); transition: opacity .6s ease 1.1s, transform .6s cubic-bezier(.3,1.4,.5,1) 1.1s; }
.ab[data-in="true"] .ab-badge { opacity: 1; transform: none; }

/* Check marks draw themselves, one after another */
.ab-tick { stroke-dasharray: 24; stroke-dashoffset: 24; transition: stroke-dashoffset .5s ease; transition-delay: calc(var(--d, 0) * 1ms); }
.ab[data-in="true"] .ab-tick { stroke-dashoffset: 0; }

.ab-dash { height: 4px; width: 56px; background: repeating-linear-gradient(90deg, #FFC20E 0 6px, transparent 6px 10px); }

@media (prefers-reduced-motion: reduce) {
  .ab-fade, .ab-frame, .ab-badge, .ab-photo { opacity: 1; transform: none; transition: none; }
  .ab-wipe { display: none; }
  .ab-tick { stroke-dashoffset: 0; transition: none; }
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
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, seen];
}

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

export default function About() {
  const [ref, seen] = useInView();

  return (
    <section
      id="about"
      ref={ref}
      data-in={seen}
      className="ab scroll-mt-[84px] overflow-hidden bg-white px-6 py-20 text-[#1B1B1B] sm:py-28"
    >
      <style>{css}</style>

      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-2 lg:gap-20">
        {/* Photo */}
        <div className="relative mx-auto w-full max-w-xl pb-6 pr-0 sm:pr-6 lg:max-w-none">
          <div aria-hidden="true" className="ab-frame absolute -left-4 -top-4 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] rounded-2xl border-[3px] border-[#FFC20E] sm:-left-5 sm:-top-5" />

          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#2a2a2a] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.45)] sm:aspect-[5/4] lg:aspect-[4/5]">
            <img
              src={photoUrl(900)}
              srcSet={`${photoUrl(600)} 600w, ${photoUrl(900)} 900w, ${photoUrl(1300)} 1300w`}
              sizes="(min-width: 1024px) 560px, 100vw"
              alt="Tow truck on the road"
              loading="lazy"
              decoding="async"
              className="ab-photo h-full w-full object-cover"
            />
            <div aria-hidden="true" className="ab-wipe" />
          </div>

          <div className="ab-badge absolute -bottom-0 right-0 rounded-xl bg-[#1B1B1B] px-6 py-4 text-white shadow-xl">
            <p className="text-[#FFC20E]" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</p>
            <p className="text-xl font-extrabold">{BUSINESS.rating} on Google</p>
            <p className="text-sm text-white/70">from {BUSINESS.reviewCount} reviews</p>
          </div>
        </div>

        {/* Text */}
        <div>
          <div className="ab-fade ab-dash" style={{ "--d": 100 }} aria-hidden="true" />

          <h2 className="ab-fade mt-5 text-4xl uppercase leading-[1.05] tracking-tight sm:text-5xl" style={{ "--d": 180 }}>
            <span className="block font-light">About</span>
            <span className="block font-extrabold">{BUSINESS.name}</span>
          </h2>

          <p className="ab-fade mt-3 text-sm uppercase tracking-wide text-[#5a5a5a]" style={{ "--d": 260 }}>
            Towing and roadside assistance in {BUSINESS.city}
          </p>

          <p className="ab-fade mt-6 max-w-xl text-lg leading-relaxed text-[#4a4a4a]" style={{ "--d": 340 }}>
            When your car breaks down or you&rsquo;re locked out, you need someone who
            picks up and shows up. {BUSINESS.name} is a towing and roadside service
            in {BUSINESS.city}, open 24 hours a day. Customers describe us as fast,
            friendly and fairly priced, and that is the standard we work to.
          </p>

          <ul className="mt-8 max-w-xl divide-y divide-black/10 border-y border-black/10">
            {POINTS.map(([strong, rest], i) => (
              <li key={strong} className="ab-fade flex items-center gap-4 py-3.5" style={{ "--d": 450 + i * 90 }}>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#FFC20E]">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#1B1B1B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path className="ab-tick" d="M5 12.5l4.5 4.5L19 7.5" style={{ "--d": 650 + i * 90 }} />
                  </svg>
                </span>
                <span className="text-base sm:text-lg">
                  <strong className="font-bold">{strong}</strong>
                  {rest}
                </span>
              </li>
            ))}
          </ul>

          <div className="ab-fade mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8" style={{ "--d": 950 }}>
            <a
              href={BUSINESS.phoneHref}
              className="inline-flex items-center justify-center gap-3 rounded-full bg-[#FFC20E] px-8 py-4 text-lg font-bold text-[#1B1B1B] transition hover:bg-[#FFD24D] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B1B1B]"
            >
              <PhoneIcon />
              Call {BUSINESS.phoneDisplay}
            </a>
            <a
              href="#services"
              className="text-lg font-semibold underline decoration-black/30 underline-offset-8 transition hover:decoration-[#FFC20E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFC20E]"
            >
              See our services
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
