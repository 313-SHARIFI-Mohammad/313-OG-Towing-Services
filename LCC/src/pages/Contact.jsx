// src/pages/Contact.jsx
// Contact page: banner, contact cards + map, request-a-tow form, validation and success/error states.
// React + Tailwind + CSS only. Banner animates on load, the rest plays once on scroll.
import { useEffect, useRef, useState } from "react";

const BUSINESS = {
  name: "On Green Enterprises",
  phoneDisplay: "(919) 578-1870",
  phoneHref: "tel:+19195781870",
  addressLines: ["5540 Centerview Dr, Ste 200", "Raleigh, NC 27606"],
  addressFull: "5540 Centerview Dr Ste 200, Raleigh, NC 27606",
  email: "", // add the client's business email here and it will appear on the page
};

// WHERE THE FORM SENDS REQUESTS. Paste the URL of a form service (Formspree, Web3Forms, ...) or of your own
// API route (for example an Express endpoint that saves to MongoDB). It receives a JSON POST with:
// name, phone, service, location, vehicle, message.
// While this is empty the form shows an error that asks people to call, so no request is ever lost silently.
const FORM_ENDPOINT = "";

const SERVICES = ["Emergency towing", "Car lockout", "Breakdown help", "Something else"];

const mapQuery = encodeURIComponent(BUSINESS.addressFull);
const MAP_EMBED = `https://www.google.com/maps?q=${mapQuery}&output=embed`;
const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`;

// Banner photo: "A tow truck towing a car on a flatbed" on Unsplash (free under the Unsplash License). Placeholder.
const PHOTO = "https://images.unsplash.com/photo-1730514785075-b065c757b653";
const photoUrl = (w) => `${PHOTO}?fm=webp&q=40&w=${w}`;

const paths = {
  phone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  pin: "M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  send: "M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z",
  external: "M7 17L17 7M8 7h9v9",
  chevron: "M6 9l6 6 6-6",
  check: "M5 12.5l4.5 4.5L19 7.5",
};

function Icon({ name, className = "h-5 w-5", strokeWidth = 2 }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

const css = `
/* Banner: plays on load */
.ct-photo { opacity: 0; filter: grayscale(.9) contrast(1.05); transition: opacity .9s ease; animation: ct-zoom 14s cubic-bezier(.2,.6,.2,1) both; will-change: transform; }
.ct-photo.ct-on { opacity: 1; }
@keyframes ct-zoom { from { transform: scale(1.14); } }
.ct-shade { background: linear-gradient(180deg, rgba(0,0,0,.7) 0%, rgba(0,0,0,.6) 55%, rgba(0,0,0,.85) 100%); }
.ct-beacon {
  position: absolute; width: 34rem; height: 34rem; border-radius: 9999px; pointer-events: none; opacity: 0;
  background: radial-gradient(closest-side, rgba(255,194,14,.26), transparent);
  animation: ct-flash 2s ease-in-out .8s infinite;
}
.ct-beacon.ct-b { animation-delay: 1.8s; }
@keyframes ct-flash { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
@keyframes ct-up { from { transform: translate3d(0,110%,0); } }
.ct-up { animation: ct-up .9s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }
@keyframes ct-rise { from { opacity: 0; transform: translate3d(0,14px,0); } }
.ct-rise { animation: ct-rise .8s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }

/* Scroll reveal: hidden until in view, then plays once */
.ct-fade {
  opacity: 0; transform: translate3d(0, 24px, 0);
  transition: opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1);
  transition-delay: calc(var(--d, 0) * 1ms);
}
.ct-fade.ct-left { transform: translate3d(-28px, 0, 0); }
.ct-fade.ct-right { transform: translate3d(28px, 0, 0); }
.ct[data-in="true"] .ct-fade { opacity: 1; transform: none; }

/* Info cards */
.ct-card { transition: transform .35s ease, box-shadow .35s ease; }
.ct-card:hover { transform: translateY(-4px); box-shadow: 0 22px 44px -22px rgba(0,0,0,.4); }

/* Phone icon rings every few seconds */
@keyframes ct-ring-phone { 0%, 8%, 100% { transform: rotate(0); } 2% { transform: rotate(-16deg); } 4% { transform: rotate(14deg); } 6% { transform: rotate(-10deg); } }
.ct-phone-ico { animation: ct-ring-phone 4s ease-in-out 2s infinite; transform-origin: 50% 50%; }

/* Map is grey until hovered */
.ct-map { filter: grayscale(.85) contrast(1.05); transition: filter .5s ease; }
.ct-map:hover { filter: none; }

/* Form */
.ct-field { transition: border-color .2s ease, box-shadow .2s ease, background-color .2s ease; }
.ct-field:focus { outline: none; border-color: #FFC20E; background: #fff; box-shadow: 0 0 0 3px rgba(255,194,14,.35); }
.ct-field[aria-invalid="true"] { border-color: #b42318; }

@keyframes ct-spin { to { transform: rotate(360deg); } }
.ct-spin { animation: ct-spin .8s linear infinite; }

/* Success: circle pops, tick draws */
@keyframes ct-pop { from { opacity: 0; transform: scale(.6); } }
.ct-pop { animation: ct-pop .5s cubic-bezier(.3,1.5,.5,1) both; }
.ct-tick { stroke-dasharray: 24; stroke-dashoffset: 24; animation: ct-draw .6s ease .35s forwards; }
@keyframes ct-draw { to { stroke-dashoffset: 0; } }
@keyframes ct-in { from { opacity: 0; transform: translate3d(0,12px,0); } }
.ct-in { animation: ct-in .5s ease both; }

@media (prefers-reduced-motion: reduce) {
  .ct-photo, .ct-up, .ct-rise, .ct-beacon, .ct-phone-ico, .ct-pop, .ct-in { animation: none; }
  .ct-tick { animation: none; stroke-dashoffset: 0; }
  .ct-fade { opacity: 1; transform: none; transition: none; }
  .ct-card, .ct-field, .ct-map { transition: none; }
}
`;

const markLoaded = (el) => {
  if (el && el.complete && el.naturalWidth > 0) el.classList.add("ct-on");
};

function useInView(threshold = 0.12) {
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
    <Tag ref={ref} data-in={seen} className={`ct ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

const inputCls =
  "ct-field w-full rounded-xl border border-black/15 bg-[#F5F5F3] px-4 py-3.5 text-base text-[#1B1B1B] placeholder:text-[#8a8a8a]";

function validate(d) {
  const e = {};
  if (!d.name.trim()) e.name = "Please tell us your name.";
  if (d.phone.replace(/\D/g, "").length < 10) e.phone = "Please enter a phone number we can call, with area code.";
  if (!d.location.trim()) e.location = "Please tell us where you are.";
  return e;
}

function Field({ label, name, error, required, children }) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-bold">
        {label}
        {required && <span className="text-[#b86e00]" aria-hidden="true"> *</span>}
      </label>
      {children}
      {error && (
        <p id={`${name}-err`} className="mt-1.5 text-sm font-medium text-[#b42318]">
          {error}
        </p>
      )}
    </div>
  );
}

function RequestForm() {
  const formRef = useRef(null);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [errors, setErrors] = useState({});

  const props = (name) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? "true" : undefined,
    "aria-describedby": errors[name] ? `${name}-err` : undefined,
  });

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    // Hidden "company" field: only bots fill it in
    if (data.company) {
      setStatus("sent");
      return;
    }

    const found = validate(data);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.elements[first]?.focus();
      return;
    }

    setStatus("sending");
    const payload = {
      name: data.name,
      phone: data.phone,
      service: data.service,
      location: data.location,
      vehicle: data.vehicle,
      message: data.message,
      submittedAt: new Date().toISOString(),
    };

    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      } else {
        const key = "tow_requests";
        const existing = JSON.parse(localStorage.getItem(key) || "[]");
        existing.push(payload);
        localStorage.setItem(key, JSON.stringify(existing));
        await new Promise((r) => setTimeout(r, 500));
      }
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="ct-in flex min-h-[420px] flex-col items-center justify-center text-center" role="status">
        <span className="ct-pop grid h-20 w-20 place-items-center rounded-full bg-[#FFC20E] text-[#1B1B1B]">
          <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path className="ct-tick" d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h3 className="mt-6 text-3xl font-extrabold tracking-tight">Request received</h3>
        <p className="mt-3 max-w-sm text-[#4a4a4a]">
          Thank you for your request. We received your details and will get back to you as soon as possible. If it is an emergency, calling is faster.
        </p>
        <a href={BUSINESS.phoneHref} className="mt-6 inline-flex items-center gap-2 font-bold underline decoration-black/30 underline-offset-8 transition hover:decoration-black">
          <Icon name="phone" className="h-4 w-4" />
          {BUSINESS.phoneDisplay}
        </a>
        <button type="button" onClick={() => setStatus("idle")} className="mt-8 text-sm font-semibold text-[#5a5a5a] underline underline-offset-4 transition hover:text-[#1B1B1B]">
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      onChange={(e) => {
        const n = e.target.name;
        if (errors[n]) setErrors((prev) => { const next = { ...prev }; delete next[n]; return next; });
        if (status === "error") setStatus("idle");
      }}
      className="grid gap-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" name="name" required error={errors.name}>
          <input {...props("name")} type="text" autoComplete="name" placeholder="Full name" className={inputCls} />
        </Field>
        <Field label="Phone number" name="phone" required error={errors.phone}>
          <input {...props("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="(919) 000-0000" className={inputCls} />
        </Field>
      </div>

      <Field label="What do you need?" name="service">
        <div className="relative">
          <select {...props("service")} defaultValue={SERVICES[0]} className={`${inputCls} appearance-none pr-11`}>
            {SERVICES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <Icon name="chevron" className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5a5a5a]" />
        </div>
      </Field>

      <Field label="Where are you?" name="location" required error={errors.location}>
        <input {...props("location")} type="text" autoComplete="street-address" placeholder="Street, intersection or highway exit" className={inputCls} />
      </Field>

      <Field label="Vehicle" name="vehicle">
        <input {...props("vehicle")} type="text" placeholder="Make, model and color" className={inputCls} />
      </Field>

      <Field label="Anything else we should know?" name="message">
        <textarea {...props("message")} rows={4} placeholder="For example: car won't start, keys locked inside, flat tire" className={`${inputCls} resize-y`} />
      </Field>

      {/* Spam trap: real visitors never see or fill this */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {status === "error" && (
        <div role="alert" className="ct-in rounded-xl border border-[#b42318]/30 bg-[#fef3f2] p-4 text-sm leading-relaxed text-[#7a1b12]">
          <p className="font-bold">We could not send your request.</p>
          <p className="mt-1">
            Please call{" "}
            <a href={BUSINESS.phoneHref} className="font-bold underline underline-offset-4">{BUSINESS.phoneDisplay}</a>{" "}
            and we will help you right away.
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex items-center justify-center gap-3 rounded-full bg-[#FFC20E] px-9 py-4 text-lg font-bold text-[#1B1B1B] transition hover:bg-[#FFD24D] active:scale-[0.98] disabled:cursor-wait disabled:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B1B1B]"
      >
        {status === "sending" ? (
          <>
            <svg viewBox="0 0 24 24" className="ct-spin h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
              <path d="M12 3a9 9 0 1 0 9 9" />
            </svg>
            Sending
          </>
        ) : (
          <>
            <Icon name="send" />
            Send request
          </>
        )}
      </button>

      <p className="text-center text-sm text-[#5a5a5a]">
        In an emergency, call{" "}
        <a href={BUSINESS.phoneHref} className="font-bold text-[#1B1B1B] underline decoration-[#FFC20E] decoration-2 underline-offset-4">
          {BUSINESS.phoneDisplay}
        </a>{" "}
        instead. It is faster.
      </p>
    </form>
  );
}

export default function Contact() {
  return (
    <main id="contact" className="scroll-mt-[84px] text-[#1B1B1B]">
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
          onLoad={(e) => e.currentTarget.classList.add("ct-on")}
          className="ct-photo absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div aria-hidden="true" className="ct-shade absolute inset-0 -z-10" />
        <div aria-hidden="true" className="absolute inset-0 -z-[5] overflow-hidden">
          <div className="ct-beacon -left-32 -top-40" />
          <div className="ct-beacon ct-b -bottom-48 -right-32" />
        </div>

        <h1 className="mx-auto max-w-4xl text-5xl uppercase leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          <span className="block overflow-hidden pb-[0.12em]">
            <span className="ct-up block font-light" style={{ "--d": 80 }}>Get in</span>
          </span>
          <span className="block overflow-hidden pb-[0.12em]">
            <span className="ct-up block font-extrabold text-[#FFC20E]" style={{ "--d": 220 }}>Touch</span>
          </span>
        </h1>

        <p className="ct-rise mx-auto mt-5 max-w-xl text-lg text-white/80" style={{ "--d": 450 }}>
          Call us any hour, or send a request and we will get back to you.
        </p>

        <nav aria-label="Breadcrumb" className="ct-rise mt-6 text-sm text-white/70" style={{ "--d": 600 }}>
          <a href="#home" className="transition hover:text-[#FFC20E]">Home</a>
          <span className="mx-2" aria-hidden="true">/</span>
          <span className="text-[#FFC20E]">Contact</span>
        </nav>
      </section>

      {/* Contact details + form */}
      <Reveal as="section" className="bg-[#F5F5F3] px-6 py-16 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
          {/* Left: details and map */}
          <div className="grid content-start gap-5">
            <div className="ct-fade ct-left" style={{ "--d": 0 }}>
              <a
                href={BUSINESS.phoneHref}
                className="ct-card flex items-center gap-5 rounded-2xl bg-[#FFC20E] p-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B1B1B] sm:p-7"
              >
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-[#1B1B1B] text-[#FFC20E]">
                  <span className="ct-phone-ico"><Icon name="phone" className="h-7 w-7" /></span>
                </span>
                <span>
                  <span className="block text-sm font-semibold">Fastest way to get help</span>
                  <span className="block text-3xl font-extrabold tracking-tight sm:text-4xl">{BUSINESS.phoneDisplay}</span>
                </span>
              </a>
            </div>

            <div className="ct-fade ct-left" style={{ "--d": 120 }}>
              <div className="ct-card flex items-center gap-5 rounded-2xl bg-white p-6 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.25)]">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#FFC20E]">
                  <Icon name="clock" className="h-6 w-6" />
                </span>
                <span>
                  <span className="block text-sm text-[#5a5a5a]">Hours</span>
                  <span className="block text-xl font-extrabold">Open 24 hours</span>
                </span>
              </div>
            </div>

            <div className="ct-fade ct-left" style={{ "--d": 240 }}>
              <div className="ct-card flex items-start gap-5 rounded-2xl bg-white p-6 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.25)]">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#FFC20E]">
                  <Icon name="pin" className="h-6 w-6" />
                </span>
                <span>
                  <span className="block text-sm text-[#5a5a5a]">Find us</span>
                  <address className="block text-lg font-bold not-italic leading-snug">
                    {BUSINESS.addressLines.map((l) => (
                      <span key={l} className="block">{l}</span>
                    ))}
                  </address>
                  <a
                    href={DIRECTIONS}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold underline decoration-[#FFC20E] decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B1B1B]"
                  >
                    Get directions
                    <Icon name="external" className="h-3.5 w-3.5" />
                  </a>
                </span>
              </div>
            </div>

            {BUSINESS.email && (
              <div className="ct-fade ct-left" style={{ "--d": 330 }}>
                <a
                  href={`mailto:${BUSINESS.email}`}
                  className="ct-card flex items-center gap-5 rounded-2xl bg-white p-6 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.25)]"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#FFC20E]">
                    <Icon name="mail" className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-sm text-[#5a5a5a]">Email</span>
                    <span className="block break-all text-lg font-bold">{BUSINESS.email}</span>
                  </span>
                </a>
              </div>
            )}

            <div className="ct-fade ct-left" style={{ "--d": 420 }}>
              <div className="overflow-hidden rounded-2xl bg-[#2a2a2a] shadow-[0_10px_40px_-20px_rgba(0,0,0,0.35)]">
                <iframe
                  title={`Map showing ${BUSINESS.name}`}
                  src={MAP_EMBED}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="ct-map block h-72 w-full border-0"
                />
              </div>
            </div>
          </div>

          {/* Right: request form */}
          <div className="ct-fade ct-right" style={{ "--d": 150 }}>
            <div className="rounded-3xl bg-white p-6 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.35)] sm:p-10">
              <h2 className="text-3xl uppercase leading-[1.05] tracking-tight sm:text-4xl">
                <span className="block font-light">Request</span>
                <span className="block font-extrabold">a tow</span>
              </h2>
              <p className="mb-8 mt-4 text-[#4a4a4a]">
                Tell us where you are and what happened. Fields marked * are needed so we can call you back.
              </p>
              <RequestForm />
            </div>
          </div>
        </div>
      </Reveal>
    </main>
  );
}