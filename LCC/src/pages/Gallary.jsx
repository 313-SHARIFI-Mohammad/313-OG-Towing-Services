// src/pages/Gallery.jsx
// Gallery page: dark banner, photo grid that opens in a lightbox, call band.
// React + Tailwind + CSS only. Banner animates on load, the grid plays once on scroll.
import { useCallback, useEffect, useRef, useState } from "react";

const BUSINESS = {
  city: "Springfield, IL",
  phoneDisplay: "(555) 010-0137",
  phoneHref: "tel:+15550100137",
};

// PLACEHOLDER PHOTOS: free stock photos from Unsplash (Unsplash License, no attribution required).
// Replace them with photos of the client's real trucks and jobs before launch.
// To use your own files, put them in /public/gallery and set `src` instead of `id` on an item.
const U = "https://images.unsplash.com/";
const photoSrc = (p, w, q = 45) => (p.src ? p.src : `${U}${p.id}?fm=webp&q=${q}&w=${w}`);

// `span` controls the tile size on the grid (full class names, so Tailwind can see them).
const PHOTOS = [
  { id: "photo-1673187139211-1e7ec3dd60ec", alt: "Red car loaded on a flatbed tow truck", caption: "Flatbed towing", span: "col-span-2 row-span-2" },
  { id: "photo-1742069029207-0aacf8fa4401", alt: "Tow truck driving on a street", caption: "On the road", span: "" },
  { id: "photo-1686966933735-305bd8fe0a77", alt: "Blue car being loaded onto a flatbed truck", caption: "Loading a vehicle", span: "" },
  { id: "photo-1730514784243-f0e7f09c9f50", alt: "Tow truck towing a car on the road", caption: "Towing on the road", span: "col-span-2" },
  { id: "photo-1730514785075-b065c757b653", alt: "Tow truck carrying a car on a flatbed", caption: "Flatbed transport", span: "row-span-2" },
  { id: "photo-1706130576686-d1a24ca0a8ea", alt: "White car being towed by a tow truck", caption: "Hook and tow", span: "col-span-2 row-span-2" },
  { id: "photo-1698998882426-39a6609ab10a", alt: "Truck being towed on a flatbed trailer", caption: "Truck on a flatbed", span: "row-span-2" },
];

const BANNER = PHOTOS[3];

const paths = {
  phone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",
  close: "M6 6l12 12M18 6L6 18",
  prev: "M15 18l-6-6 6-6",
  next: "M9 18l6-6-6-6",
  expand: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7",
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

const css = `
/* Banner: plays on load */
.gl-photo { opacity: 0; filter: grayscale(.9) contrast(1.05); transition: opacity .9s ease; animation: gl-zoom 14s cubic-bezier(.2,.6,.2,1) both; will-change: transform; }
.gl-photo.gl-on { opacity: 1; }
@keyframes gl-zoom { from { transform: scale(1.14); } }
.gl-shade { background: linear-gradient(180deg, rgba(0,0,0,.7) 0%, rgba(0,0,0,.6) 55%, rgba(0,0,0,.85) 100%); }
.gl-beacon {
  position: absolute; width: 34rem; height: 34rem; border-radius: 9999px; pointer-events: none; opacity: 0;
  background: radial-gradient(closest-side, rgba(255,194,14,.26), transparent);
  animation: gl-flash 2s ease-in-out .8s infinite;
}
.gl-beacon.gl-b { animation-delay: 1.8s; }
@keyframes gl-flash { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
@keyframes gl-up { from { transform: translate3d(0,110%,0); } }
.gl-up { animation: gl-up .9s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }
@keyframes gl-rise { from { opacity: 0; transform: translate3d(0,14px,0); } }
.gl-rise { animation: gl-rise .8s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }

/* Scroll reveal: hidden until in view, then plays once */
.gl-fade {
  opacity: 0; transform: translate3d(0, 24px, 0);
  transition: opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1);
  transition-delay: calc(var(--d, 0) * 1ms);
}
.gl[data-in="true"] .gl-fade { opacity: 1; transform: none; }

/* Tiles */
.gl-tile { position: relative; display: block; width: 100%; height: 100%; overflow: hidden; border-radius: 1rem; background: #2a2a2a; cursor: zoom-in; }
.gl-img { opacity: 0; transition: opacity .6s ease, transform .9s cubic-bezier(.2,.7,.2,1); }
.gl-img.gl-on { opacity: 1; }
.gl-tile:hover .gl-img, .gl-tile:focus-visible .gl-img { transform: scale(1.07); }
.gl-tile::after { content: ""; position: absolute; inset: 0; border-radius: 1rem; box-shadow: inset 0 0 0 3px #FFC20E; opacity: 0; transition: opacity .3s ease; pointer-events: none; }
.gl-tile:hover::after, .gl-tile:focus-visible::after { opacity: 1; }
.gl-cap-wrap { background: linear-gradient(180deg, transparent 40%, rgba(0,0,0,.78)); opacity: 0; transition: opacity .35s ease; }
.gl-cap { transform: translateY(8px); transition: transform .35s ease; }
.gl-tile:hover .gl-cap-wrap, .gl-tile:focus-visible .gl-cap-wrap { opacity: 1; }
.gl-tile:hover .gl-cap, .gl-tile:focus-visible .gl-cap { transform: none; }
@media (hover: none) { .gl-cap-wrap { opacity: 1; } .gl-cap { transform: none; } }

/* Lightbox */
@keyframes gl-overlay { from { opacity: 0; } }
.gl-overlay { animation: gl-overlay .25s ease both; }
@keyframes gl-pop { from { opacity: 0; transform: scale(.96); } }
.gl-pop { animation: gl-pop .35s cubic-bezier(.2,.7,.2,1) both; }

.gl-call { position: relative; }
.gl-call::after {
  content: ""; position: absolute; inset: 0; border-radius: 9999px; pointer-events: none;
  border: 2px solid #FFC20E; opacity: 0; animation: gl-ring 2.4s ease-out 1.5s infinite;
}
@keyframes gl-ring { 0% { opacity: .75; transform: scale(1); } 100% { opacity: 0; transform: scale(1.18); } }

@media (prefers-reduced-motion: reduce) {
  .gl-photo, .gl-up, .gl-rise, .gl-beacon, .gl-call::after, .gl-overlay, .gl-pop { animation: none; }
  .gl-fade { opacity: 1; transform: none; transition: none; }
  .gl-img, .gl-cap, .gl-cap-wrap, .gl-tile::after { transition: none; }
  .gl-tile:hover .gl-img, .gl-tile:focus-visible .gl-img { transform: none; }
}
`;

// Marks an image as loaded (also covers images that were already cached)
const markLoaded = (el) => {
  if (el && el.complete && el.naturalWidth > 0) el.classList.add("gl-on");
};
const onLoaded = (e) => e.currentTarget.classList.add("gl-on");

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
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, seen];
}

function Reveal({ as: Tag = "div", className = "", children, ...rest }) {
  const [ref, seen] = useInView();
  return (
    <Tag ref={ref} data-in={seen} className={`gl ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

function Lightbox({ index, onClose, onPrev, onNext }) {
  const closeRef = useRef(null);
  const touchX = useRef(null);
  const p = PHOTOS[index];

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, onPrev, onNext]);

  const arrowCls =
    "absolute top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#FFC20E] hover:text-[#1B1B1B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC20E]";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      className="gl-overlay fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 sm:p-8"
      onClick={onClose}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (dx > 60) onPrev();
        else if (dx < -60) onNext();
      }}
    >
      <button ref={closeRef} type="button" aria-label="Close" onClick={onClose}
        className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-[#FFC20E] hover:text-[#1B1B1B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC20E]">
        <Icon name="close" />
      </button>

      <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); onPrev(); }} className={`${arrowCls} left-3 sm:left-6`}>
        <Icon name="prev" className="h-6 w-6" />
      </button>
      <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); onNext(); }} className={`${arrowCls} right-3 sm:right-6`}>
        <Icon name="next" className="h-6 w-6" />
      </button>

      <figure key={index} className="gl-pop max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <img
          src={photoSrc(p, 1600, 60)}
          srcSet={p.src ? undefined : `${photoSrc(p, 900, 60)} 900w, ${photoSrc(p, 1600, 60)} 1600w, ${photoSrc(p, 2400, 60)} 2400w`}
          sizes="100vw"
          alt={p.alt}
          decoding="async"
          className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain"
        />
        <figcaption className="mt-4 text-center text-white/85">
          {p.caption}
          <span className="ml-3 text-sm text-white/50">{index + 1} / {PHOTOS.length}</span>
        </figcaption>
      </figure>
    </div>
  );
}

export default function Gallery() {
  const [active, setActive] = useState(null);
  const lastTile = useRef(null);

  const close = useCallback(() => {
    setActive(null);
    lastTile.current?.focus();
  }, []);
  const prev = useCallback(() => setActive((i) => (i === null ? i : (i + PHOTOS.length - 1) % PHOTOS.length)), []);
  const next = useCallback(() => setActive((i) => (i === null ? i : (i + 1) % PHOTOS.length)), []);

  return (
    <main id="gallery" className="scroll-mt-[84px] text-[#1B1B1B]">
      <style>{css}</style>

      {/* Dark banner */}
      <section className="relative isolate overflow-hidden bg-[#151515] px-6 py-20 text-center text-white sm:py-28">
        <img
          ref={markLoaded}
          src={photoSrc(BANNER, 1600, 40)}
          srcSet={`${photoSrc(BANNER, 800, 40)} 800w, ${photoSrc(BANNER, 1600, 40)} 1600w, ${photoSrc(BANNER, 2400, 40)} 2400w`}
          sizes="100vw"
          alt=""
          decoding="async"
          onLoad={onLoaded}
          className="gl-photo absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div aria-hidden="true" className="gl-shade absolute inset-0 -z-10" />
        <div aria-hidden="true" className="absolute inset-0 -z-[5] overflow-hidden">
          <div className="gl-beacon -left-32 -top-40" />
          <div className="gl-beacon gl-b -bottom-48 -right-32" />
        </div>

        <h1 className="mx-auto max-w-4xl text-5xl uppercase leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          <span className="block overflow-hidden pb-[0.12em]">
            <span className="gl-up block font-light" style={{ "--d": 80 }}>Our</span>
          </span>
          <span className="block overflow-hidden pb-[0.12em]">
            <span className="gl-up block font-extrabold text-[#FFC20E]" style={{ "--d": 220 }}>Gallery</span>
          </span>
        </h1>

        <p className="gl-rise mx-auto mt-5 max-w-xl text-lg text-white/80" style={{ "--d": 450 }}>
          Towing and roadside help in {BUSINESS.city}.
        </p>

        <nav aria-label="Breadcrumb" className="gl-rise mt-6 text-sm text-white/70" style={{ "--d": 600 }}>
          <a href="#home" className="transition hover:text-[#FFC20E]">Home</a>
          <span className="mx-2" aria-hidden="true">/</span>
          <span className="text-[#FFC20E]">Gallery</span>
        </nav>
      </section>

      {/* Photo grid */}
      <Reveal as="section" className="bg-[#F5F5F3] px-6 py-16 sm:py-24">
        <div className="mx-auto grid max-w-6xl auto-rows-[150px] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[190px] sm:gap-4 lg:auto-rows-[210px] lg:grid-cols-4">
          {PHOTOS.map((p, i) => (
            <div key={p.id || p.src} className={`gl-fade ${p.span}`} style={{ "--d": i * 90 }}>
              <button
                type="button"
                aria-label={`Open photo: ${p.alt}`}
                onClick={(e) => {
                  lastTile.current = e.currentTarget;
                  setActive(i);
                }}
                className="gl-tile focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFC20E]"
              >
                <img
                  ref={markLoaded}
                  src={photoSrc(p, 700)}
                  srcSet={p.src ? undefined : `${photoSrc(p, 500)} 500w, ${photoSrc(p, 900)} 900w, ${photoSrc(p, 1300)} 1300w`}
                  sizes="(min-width: 1024px) 40vw, 80vw"
                  alt={p.alt}
                  loading={i < 3 ? "eager" : "lazy"}
                  decoding="async"
                  onLoad={onLoaded}
                  className="gl-img h-full w-full object-cover"
                />
                <span className="gl-cap-wrap absolute inset-0 flex items-end justify-between p-4 text-left text-white">
                  <span className="gl-cap font-bold">{p.caption}</span>
                  <span className="gl-cap grid h-9 w-9 place-items-center rounded-full bg-[#FFC20E] text-[#1B1B1B]">
                    <Icon name="expand" className="h-4 w-4" />
                  </span>
                </span>
              </button>
            </div>
          ))}
        </div>
      </Reveal>

      {/* Call band */}
      <Reveal as="section" className="bg-[#2a2a2a] px-6 py-20 text-center text-white sm:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="gl-fade text-3xl uppercase leading-[1.1] tracking-tight sm:text-5xl" style={{ "--d": 0 }}>
            <span className="block font-light">Need a tow or</span>
            <span className="block font-extrabold text-[#FFC20E]">lockout help now?</span>
          </h2>
          <p className="gl-fade mx-auto mt-5 max-w-xl text-lg text-white/75" style={{ "--d": 120 }}>
            We are open 24 hours. Call and tell us where you are.
          </p>

          <div className="gl-fade mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row" style={{ "--d": 240 }}>
            <a
              href={BUSINESS.phoneHref}
              className="gl-call inline-flex items-center justify-center gap-3 rounded-full bg-[#FFC20E] px-9 py-4 text-lg font-bold text-[#1B1B1B] transition hover:bg-[#FFD24D] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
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

      {active !== null && <Lightbox index={active} onClose={close} onPrev={prev} onNext={next} />}
    </main>
  );
}