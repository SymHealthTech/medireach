"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CalendarCheck, Clock, Moon, Sun, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { articleId, minutes, paragraphs, type Article } from "@/templates/clinic/journal";
import { SERVICE_ICONS } from "@/templates/clinic/service-icons";

/** Rounded to 2 places, so the server's and the browser's trig give the same markup. */
const r2 = (n: number) => Math.round(n * 100) / 100;

/* ------------------------------------------------------- Five elements */

const ELEMENTS = [
  { key: "space", name: "Space", dev: "आकाश", sanskrit: "Akasha", colour: "#8f84d0", text: "The spaces in the body: the mouth, chest, gut and joints." },
  { key: "air", name: "Air", dev: "वायु", sanskrit: "Vayu", colour: "#5b6bc0", text: "All movement: breath, heartbeat, nerves and the gut." },
  { key: "fire", name: "Fire", dev: "अग्नि", sanskrit: "Agni", colour: "#e8731c", text: "Heat and change: digestion, warmth and sight." },
  { key: "water", name: "Water", dev: "जल", sanskrit: "Jala", colour: "#2f86a6", text: "Fluids that hold the body together: blood, saliva, lymph." },
  { key: "earth", name: "Earth", dev: "पृथ्वी", sanskrit: "Prithvi", colour: "#3f7a55", text: "Structure and steadiness: bone, muscle, form." },
] as const;

const DOSHAS = [
  {
    key: "vata",
    name: "Vata",
    dev: "वात",
    of: ["space", "air"],
    qualities: ["Dry", "Light", "Cold", "Mobile"],
    governs: "Movement of every kind: breathing, circulation, the nerves, speech and the passing of waste.",
    imbalance: "Dry skin, gas and bloating, aches, worry and broken sleep.",
    helps: "Regular, warm, freshly cooked meals; a steady routine; oil massage; rest.",
  },
  {
    key: "pitta",
    name: "Pitta",
    dev: "पित्त",
    of: ["fire", "water"],
    qualities: ["Hot", "Sharp", "Light", "Oily"],
    governs: "Heat and transformation: digestion and appetite, body temperature, the skin's colour and sight.",
    imbalance: "Acidity and heartburn, rashes, feeling hot, irritability.",
    helps: "Meals on time, not skipped; less spicy, sour and fried food; shade in the heat.",
  },
  {
    key: "kapha",
    name: "Kapha",
    dev: "कफ",
    of: ["water", "earth"],
    qualities: ["Heavy", "Slow", "Cool", "Steady"],
    governs: "Structure and moisture: the body's build, the joints' lubrication, strength and calm.",
    imbalance: "Heaviness and sluggishness, congestion, weight gain, oversleeping.",
    helps: "Lighter, warm meals; regular exercise; waking early; less daytime sleep.",
  },
] as const;

/** A small drawn sign for each element. */
function ElementSign({ k }: { k: string }) {
  const p = { fill: "none", stroke: "#fff", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (k === "space") return <g {...p}><circle r="11" /><circle r="2.5" fill="#fff" /></g>;
  if (k === "air") return <g {...p}><path d="M-12 -5 H6 a4 4 0 1 0 -4 -4" /><path d="M-12 3 H10 a4 4 0 1 1 -4 4" /></g>;
  if (k === "fire") return <g {...p}><path d="M0 -13 C 8 -5 10 2 6 8 C 3 12 -3 12 -6 8 C -10 2 -6 -4 0 -13 Z" /><path d="M0 1 C 3 4 3 7 0 9" /></g>;
  if (k === "water") return <g {...p}><path d="M0 -13 C 7 -3 10 2 10 6 A10 10 0 0 1 -10 6 C -10 2 -7 -3 0 -13 Z" /></g>;
  return <g {...p}><path d="M-13 10 L-3 -8 L3 2 L6 -3 L13 10 Z" /></g>;
}

/**
 * The five elements in a ring, and the three doshas each made of two of
 * them: choosing a dosha lights its two elements and draws threads to the
 * centre. Every dosha's text is in the page; only the chosen one is shown.
 */
export function Elements() {
  const [active, setActive] = useState(0);
  const d = DOSHAS[active]!;
  const at = (i: number, r: number) => {
    const a = ((-90 + i * 72) * Math.PI) / 180;
    return { x: r2(r * Math.cos(a)), y: r2(r * Math.sin(a)) };
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") setActive((a) => (a + 1) % DOSHAS.length);
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") setActive((a) => (a - 1 + DOSHAS.length) % DOSHAS.length);
  };

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
      <div className="relative mx-auto w-full max-w-[460px]">
        <svg viewBox="-235 -205 470 400" className="w-full overflow-visible" role="img" aria-label={`${d.name} is made of ${d.of.map((k) => ELEMENTS.find((e) => e.key === k)!.name.toLowerCase()).join(" and ")}`}>
          <circle r="140" fill="none" stroke="#e7e1d6" strokeWidth="1.5" strokeDasharray="2 8" strokeLinecap="round" className="ks-orbit" style={{ transformOrigin: "0 0" }} />
          <circle r="182" fill="none" stroke="#e7e1d6" strokeWidth="1" />
          {ELEMENTS.map((e, i) => {
            const on = (d.of as readonly string[]).includes(e.key);
            const p = at(i, 140);
            return (
              <line
                key={`l${e.key}`}
                x1={p.x}
                y1={p.y}
                x2="0"
                y2="0"
                stroke={e.colour}
                strokeWidth="2.5"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={on ? 0 : 1}
                className="ks-link"
              />
            );
          })}
          {ELEMENTS.map((e, i) => {
            const on = (d.of as readonly string[]).includes(e.key);
            const p = at(i, 140);
            const below = p.y > 0;
            const side = i === 1 ? "start" : i === 4 ? "end" : "middle";
            const lx = i === 1 ? p.x + 46 : i === 4 ? p.x - 46 : p.x;
            const ly = below ? p.y + 56 : i === 0 ? p.y - 48 : p.y + 5;
            return (
              <g key={e.key}>
                <g className="ks-node" style={{ transform: `translate(${p.x}px, ${p.y}px) scale(${on ? 1.12 : 1})`, opacity: on ? 1 : 0.4 }}>
                  <circle r="30" fill={e.colour} />
                  {on && <circle r="37" fill="none" stroke={e.colour} strokeWidth="1.5" opacity=".5" />}
                  <ElementSign k={e.key} />
                </g>
                <text
                  x={lx}
                  y={ly}
                  textAnchor={side}
                  fontSize="13"
                  fontWeight="800"
                  fill={on ? "#1f2350" : "#5f6178"}
                >
                  {e.name}
                </text>
              </g>
            );
          })}
          <circle r="62" fill="#1f2350" />
          <circle r="54" fill="none" stroke="#e8731c" strokeWidth="1" strokeDasharray="1 4" />
          <text y="-2" textAnchor="middle" fontSize="26" fontWeight="700" fill="#f6a865">
            {d.dev}
          </text>
          <text y="24" textAnchor="middle" fontSize="12" fontWeight="800" letterSpacing="3" fill="#fff">
            {d.name.toUpperCase()}
          </text>
        </svg>
      </div>

      <div className="min-w-0">
        <div role="tablist" aria-label="The three doshas" className="inline-flex rounded-full bg-ks-paper p-1.5 shadow-ks ring-1 ring-ks-line" onKeyDown={onKey}>
          {DOSHAS.map((x, i) => (
            <button
              key={x.key}
              type="button"
              role="tab"
              id={`ks-dosha-${x.key}`}
              aria-selected={i === active}
              aria-controls={`ks-dosha-panel-${x.key}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className="ks-tab rounded-full px-5 py-2.5 text-sm font-extrabold text-ks-ink transition sm:px-7"
            >
              {x.name}
            </button>
          ))}
        </div>
        {DOSHAS.map((x, i) => (
          <div key={x.key} id={`ks-dosha-panel-${x.key}`} role="tabpanel" aria-labelledby={`ks-dosha-${x.key}`} hidden={i !== active} className="ks-in mt-7">
            <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-ks-saffron-2">
              {x.of.map((k) => ELEMENTS.find((e) => e.key === k)!.name).join(" + ")}
            </p>
            <h3 className="mt-2 flex items-baseline gap-3 text-[34px] font-extrabold tracking-[-0.02em] text-ks-ink">
              {x.name}
              <span aria-hidden className="text-[24px] font-bold text-ks-crocus">
                {x.dev}
              </span>
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {x.qualities.map((q) => (
                <li key={q} className="rounded-full bg-ks-crocus-soft px-3.5 py-1 text-sm font-bold text-ks-ink">
                  {q}
                </li>
              ))}
            </ul>
            <dl className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                ["Governs", x.governs],
                ["Out of balance, Ayurveda describes", x.imbalance],
                ["What generally helps", x.helps],
              ].map(([t, v]) => (
                <div key={t} className="rounded-[22px] bg-ks-paper p-5 ring-1 ring-ks-line">
                  <dt className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-ks-muted">{t}</dt>
                  <dd className="mt-2 text-[15px] leading-relaxed text-ks-text">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
        <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          {ELEMENTS.map((e) => (
            <li key={e.key} className="flex gap-2.5 text-[13px] leading-snug text-ks-muted">
              <span aria-hidden className="mt-1 size-2.5 shrink-0 rounded-full" style={{ background: e.colour }} />
              <span>
                <span className="font-bold text-ks-ink">
                  {e.name} ({e.sanskrit})
                </span>{" "}
                {e.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- Six tastes */

const TASTES = [
  { key: "sweet", name: "Sweet", sanskrit: "Madhura", dev: "मधुर", of: "Earth + water", foods: ["Rice", "Wheat", "Milk", "Ghee", "Dates", "Ripe fruit"], calms: "Vata and Pitta", adds: "Kapha", colour: "#f2c46b" },
  { key: "sour", name: "Sour", sanskrit: "Amla", dev: "अम्ल", of: "Earth + fire", foods: ["Lemon", "Curd", "Tamarind", "Kokum", "Amla"], calms: "Vata", adds: "Pitta and Kapha", colour: "#d9d24a" },
  { key: "salty", name: "Salty", sanskrit: "Lavana", dev: "लवण", of: "Water + fire", foods: ["Rock salt", "Sea salt", "Pickles", "Papad"], calms: "Vata", adds: "Pitta and Kapha", colour: "#c9d6e3" },
  { key: "pungent", name: "Pungent", sanskrit: "Katu", dev: "कटु", of: "Fire + air", foods: ["Ginger", "Black pepper", "Chilli", "Garlic", "Mustard"], calms: "Kapha", adds: "Pitta and Vata", colour: "#e0461e" },
  { key: "bitter", name: "Bitter", sanskrit: "Tikta", dev: "तिक्त", of: "Air + space", foods: ["Methi", "Karela", "Neem", "Turmeric"], calms: "Pitta and Kapha", adds: "Vata", colour: "#5e8a4a" },
  { key: "astringent", name: "Astringent", sanskrit: "Kashaya", dev: "कषाय", of: "Air + earth", foods: ["Moong", "Chana", "Pomegranate", "Raw banana"], calms: "Pitta and Kapha", adds: "Vata", colour: "#a36a8c" },
] as const;

/**
 * The six tastes as bowls on a thali: choosing a bowl lifts it and shows
 * the taste's elements, everyday foods and what it does to each dosha.
 */
export function Tastes() {
  const [active, setActive] = useState(0);
  const at = (i: number, r: number) => {
    const a = ((-90 + i * 60) * Math.PI) / 180;
    return { x: r2(200 + r * Math.cos(a)), y: r2(200 + r * Math.sin(a)) };
  };
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
      <div className="relative mx-auto w-full max-w-[480px]">
        <svg viewBox="0 0 400 400" className="w-full drop-shadow-[0_30px_40px_rgba(31,35,80,0.18)]" aria-hidden>
          <defs>
            <radialGradient id="ks-brass" cx="40%" cy="35%" r="75%">
              <stop offset="0" stopColor="#f3e3c4" />
              <stop offset="0.7" stopColor="#d8bd8c" />
              <stop offset="1" stopColor="#b99659" />
            </radialGradient>
          </defs>
          <circle cx="200" cy="200" r="192" fill="url(#ks-brass)" />
          <circle cx="200" cy="200" r="176" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
          <circle cx="200" cy="200" r="54" fill="#fbf7f0" stroke="#b99659" strokeWidth="2" />
          <text x="200" y="198" textAnchor="middle" fontSize="18" fontWeight="700" fill="#b4520b">
            षड्रस
          </text>
          <text x="200" y="218" textAnchor="middle" fontSize="10" fontWeight="800" letterSpacing="2" fill="#1f2350">
            SIX TASTES
          </text>
          {TASTES.map((t, i) => {
            const p = at(i, 122);
            const on = i === active;
            return (
              <g key={t.key} onClick={() => setActive(i)} className="ks-node cursor-pointer" style={{ transform: `translate(${p.x}px, ${p.y}px) scale(${on ? 1.14 : 1})` }}>
                <circle r="46" fill="#f7efe0" stroke={on ? "#e8731c" : "#b99659"} strokeWidth={on ? 3 : 2} />
                <circle r="36" fill={t.colour} />
                <circle r="36" fill="url(#ks-brass)" opacity=".18" />
                <text y="4" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1f2350">
                  {t.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="min-w-0">
        <div role="group" aria-label="Choose a taste" className="ks-noscroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {TASTES.map((t, i) => (
            <button
              key={t.key}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className="ks-pick inline-flex shrink-0 items-center gap-2 rounded-full bg-ks-paper px-4 py-2 text-sm font-extrabold text-ks-ink ring-1 ring-ks-line transition"
            >
              <span aria-hidden className="size-3 rounded-full" style={{ background: t.colour }} />
              {t.name}
            </button>
          ))}
        </div>
        {TASTES.map((t, i) => (
          <div key={t.key} hidden={i !== active} className="ks-in mt-7 rounded-[28px] bg-ks-paper p-7 shadow-ks ring-1 ring-ks-line sm:p-9">
            <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-ks-saffron-2">{t.of}</p>
            <h3 className="mt-2 flex flex-wrap items-baseline gap-x-3 text-[32px] font-extrabold tracking-[-0.02em] text-ks-ink">
              {t.name}
              <span className="font-display text-[22px] font-medium italic text-ks-muted">{t.sanskrit}</span>
              <span aria-hidden className="text-[20px] font-bold text-ks-crocus">
                {t.dev}
              </span>
            </h3>
            <p className="mt-5 text-[12px] font-extrabold uppercase tracking-[0.14em] text-ks-muted">In everyday food</p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {t.foods.map((f) => (
                <li key={f} className="rounded-full bg-ks-sand px-3.5 py-1.5 text-sm font-semibold text-ks-ink">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <p className="rounded-[18px] bg-ks-leaf-soft px-4 py-3 text-[15px] text-ks-ink">
                <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-ks-leaf">Calms</span>
                {t.calms}
              </p>
              <p className="rounded-[18px] bg-ks-saffron-soft px-4 py-3 text-[15px] text-ks-ink">
                <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-ks-saffron-2">Adds to</span>
                {t.adds}
              </p>
            </div>
          </div>
        ))}
        <p className="mt-5 text-[14px] leading-relaxed text-ks-muted">
          Ayurveda suggests a little of all six in most meals, with the balance set for you and the season. Diet advice from your other doctors, for diabetes, blood pressure or kidney disease, comes first.
        </p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- Day clock */

export interface DayStep {
  hour: number;
  time: string;
  title: string;
  text: string;
}

/** The dosha hours of the day: Kapha 6–10, Pitta 10–2, Vata 2–6, morning and evening. */
const PERIODS = [
  { from: 6, to: 10, dosha: "Kapha", colour: "#3f7a55" },
  { from: 10, to: 14, dosha: "Pitta", colour: "#e8731c" },
  { from: 14, to: 18, dosha: "Vata", colour: "#8f84d0" },
  { from: 18, to: 22, dosha: "Kapha", colour: "#3f7a55" },
  { from: 22, to: 26, dosha: "Pitta", colour: "#e8731c" },
  { from: 2, to: 6, dosha: "Vata", colour: "#8f84d0" },
];
const periodAt = (h: number) => PERIODS.find((p) => (h >= p.from && h < p.to) || (h + 24 >= p.from && h + 24 < p.to))!;
/** The angle of an hour on the dial, with noon at the top and midnight at the bottom. */
const deg = (h: number) => ((h - 12) / 24) * 360;
const point = (h: number, r: number) => {
  const a = ((deg(h) - 90) * Math.PI) / 180;
  return { x: r2(r * Math.cos(a)), y: r2(r * Math.sin(a)) };
};
const arc = (from: number, to: number, r: number) => {
  const a = point(from, r);
  const b = point(to, r);
  return `M${a.x} ${a.y} A${r} ${r} 0 0 1 ${b.x} ${b.y}`;
};
const indiaHour = () => {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 9) % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h + m / 60;
};

/**
 * A 24-hour dial ringed with the dosha hours: the hand turns to the step
 * chosen in the day's routine, and a saffron mark shows the time now in
 * India (added in the browser).
 */
export function DayClock({ steps }: { steps: DayStep[] }) {
  const [active, setActive] = useState(3);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const h = indiaHour();
    setNow(h);
    let i = steps.findLastIndex((s) => s.hour <= h);
    if (i < 0) i = steps.length - 1;
    setActive(i);
  }, [steps]);

  const step = steps[active] ?? steps[0]!;
  const period = periodAt(step.hour);
  const night = step.hour >= 19 || step.hour < 6;

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
      <div className="mx-auto w-full max-w-[440px]">
        <svg viewBox="-190 -190 380 380" className="w-full overflow-visible" aria-hidden>
          <circle r="170" fill="#fff" stroke="#e7e1d6" />
          {PERIODS.map((p) => (
            <path key={`${p.from}`} d={arc(p.from, p.to, 140)} fill="none" stroke={p.colour} strokeWidth="18" strokeOpacity={p === period ? 1 : 0.28} />
          ))}
          {PERIODS.map((p) => {
            const mid = (p.from + p.to) / 2;
            const m = point(mid, 140);
            // Along the ring, turned so it never reads upside down.
            let turn = ((((deg(mid) + 180) % 360) + 360) % 360) - 180;
            if (Math.abs(turn) > 90) turn -= 180 * Math.sign(turn);
            return (
              <text key={`t${p.from}`} x={m.x} y={m.y + 3.5} transform={`rotate(${r2(turn)} ${m.x} ${m.y})`} textAnchor="middle" fontSize="9" fontWeight="800" letterSpacing="1" fill={p === period ? "#fff" : "#1f2350"}>
                {p.dosha.toUpperCase()}
              </text>
            );
          })}
          {Array.from({ length: 24 }, (_, h) => {
            const a = point(h, 124);
            const b = point(h, h % 6 === 0 ? 114 : 119);
            return <line key={h} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#1f2350" strokeOpacity={h % 6 === 0 ? 0.6 : 0.2} strokeWidth={h % 6 === 0 ? 2 : 1} />;
          })}
          {[
            [12, "Noon"],
            [18, "6 pm"],
            [0, "Midnight"],
            [6, "6 am"],
          ].map(([h, l]) => {
            const p = point(Number(h), 100);
            return (
              <text key={String(l)} x={p.x} y={p.y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#5f6178">
                {l}
              </text>
            );
          })}
          {steps.map((s, i) => {
            const p = point(s.hour, 160);
            return (
              <g key={s.hour} onClick={() => setActive(i)} className="cursor-pointer">
                <circle cx={p.x} cy={p.y} r="12" fill="transparent" />
                <circle cx={p.x} cy={p.y} r={i === active ? 7 : 4.5} fill={i === active ? "#1f2350" : "#fff"} stroke="#1f2350" strokeWidth="2" style={{ transition: "r 300ms ease" }} />
              </g>
            );
          })}
          {now !== null && (
            <g style={{ transform: `rotate(${deg(now)}deg)` }}>
              <path d="M0 -172 L-6 -183 L6 -183 Z" fill="#c2361b" />
            </g>
          )}
          <g className="ks-hand" style={{ transform: `rotate(${deg(step.hour)}deg)` }}>
            <line x1="0" y1="14" x2="0" y2="-104" stroke="#1f2350" strokeWidth="4" strokeLinecap="round" />
            <circle cy="-104" r="5" fill="#e8731c" />
          </g>
          <circle r="54" fill="#1f2350" />
          <circle r="7" fill="#e8731c" />
          <text y="-18" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">
            {step.time}
          </text>
          <text y="28" textAnchor="middle" fontSize="10" fontWeight="800" letterSpacing="1.5" fill="#f6a865">
            {`${period.dosha.toUpperCase()} HOURS`}
          </text>
        </svg>
        <p className="mt-4 flex items-center justify-center gap-2 text-[13px] font-semibold text-ks-muted">
          {night ? <Moon aria-hidden className="size-4 text-ks-crocus" /> : <Sun aria-hidden className="size-4 text-ks-saffron" />}
          <span>
            {step.time}: {period.dosha} hours{now !== null && <span className="text-ks-red"> · ▲ marks the time now in India</span>}
          </span>
        </p>
      </div>

      <div className="min-w-0">
        <ol className="space-y-2">
          {steps.map((s, i) => (
            <li key={s.hour}>
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className="ks-pick grid w-full grid-cols-[76px_minmax(0,1fr)] gap-4 rounded-[22px] px-5 py-4 text-left transition hover:bg-ks-paper"
              >
                <span className="ks-pick-sub pt-0.5 text-[14px] font-extrabold tabular-nums text-ks-saffron-2">{s.time}</span>
                <span>
                  <span className="block text-[17px] font-extrabold tracking-[-0.01em]">{s.title}</span>
                  <span className="mt-1 block text-[14px] leading-relaxed opacity-75">{s.text}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- Treatments */

export interface TreatmentGroup {
  group: string;
  items: { name: string; text?: string; icon: string }[];
}

/**
 * Treatment groups as tabs: a list of groups (side by side on laptops, a
 * row of chips on phones) and the chosen group's treatments as cards.
 * Every group's treatments are in the page.
 */
export function TreatmentTabs({ groups }: { groups: TreatmentGroup[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent) => {
    const next = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!next) return;
    e.preventDefault();
    const i = (active + next + groups.length) % groups.length;
    setActive(i);
    tabs.current[i]?.focus();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,9fr)] lg:gap-10">
      <div role="tablist" aria-label="Treatment groups" aria-orientation="vertical" onKeyDown={onKey} className="ks-noscroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:self-start lg:overflow-visible lg:px-0 lg:pb-0">
        {groups.map((g, i) => (
          <button
            key={g.group}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`ks-tg-${i}`}
            aria-selected={i === active}
            aria-controls={`ks-tp-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="ks-tab flex shrink-0 items-center gap-3 rounded-full bg-ks-paper px-5 py-3 text-left text-ks-ink ring-1 ring-ks-line transition hover:ring-ks-ink/30 lg:rounded-[22px] lg:px-6 lg:py-5"
          >
            <span className="ks-tab-n text-[13px] font-extrabold tabular-nums text-ks-saffron-2">{String(i + 1).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1 whitespace-nowrap text-[15px] font-extrabold lg:whitespace-normal lg:text-[18px]">{g.group}</span>
            <span className="hidden rounded-full bg-current/10 px-2.5 py-0.5 text-xs font-bold opacity-70 lg:inline">{g.items.length}</span>
          </button>
        ))}
      </div>
      {groups.map((g, i) => (
        <div key={g.group} id={`ks-tp-${i}`} role="tabpanel" aria-labelledby={`ks-tg-${i}`} hidden={i !== active} className="ks-in">
          <h3 className="sr-only">{g.group}</h3>
          <ul className="grid gap-4 sm:grid-cols-2">
            {g.items.map((it, k) => {
              const Icon = SERVICE_ICONS[it.icon as keyof typeof SERVICE_ICONS] ?? SERVICE_ICONS.stethoscope;
              return (
                <li key={it.name} className="group flex gap-4 rounded-[24px] bg-ks-paper p-5 ring-1 ring-ks-line transition hover:-translate-y-0.5 hover:shadow-ks sm:p-6">
                  <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", k % 3 === 0 ? "bg-ks-saffron-soft text-ks-saffron-2" : k % 3 === 1 ? "bg-ks-crocus-soft text-ks-ink" : "bg-ks-leaf-soft text-ks-leaf")}>
                    <Icon aria-hidden className="size-5" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[16px] font-extrabold leading-snug text-ks-ink">{it.name}</span>
                    {it.text && <span className="mt-1 block text-[14px] leading-relaxed text-ks-muted">{it.text}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* --------------------------------------------------------------- Notes */

/**
 * The clinic's notes: the first as a large feature, the rest on a shelf
 * that scrolls sideways. Each opens in a reader that rises from the bottom
 * of the screen, with an address of its own (#t-…) and the next and
 * previous notes.
 */
export function NotesShelf({ items, clinic }: { items: Article[]; clinic: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const shelf = useRef<HTMLUListElement>(null);

  const show = useCallback(
    (i: number) => {
      setOpen(i);
      if (!dialog.current?.open) dialog.current?.showModal();
      body.current?.scrollTo({ top: 0 });
      window.history.replaceState(window.history.state, "", `#${articleId(items[i]!, i)}`);
    },
    [items],
  );
  const close = () => dialog.current?.close();

  useEffect(() => {
    const fromHash = () => {
      const i = items.findIndex((a, j) => `#${articleId(a, j)}` === window.location.hash);
      if (i >= 0) show(i);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [items, show]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => {
      setOpen(null);
      if (window.location.hash.startsWith("#t-")) window.history.replaceState(window.history.state, "", "#guides");
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const scroll = (dir: number) => {
    const el = shelf.current;
    if (el) el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 680), behavior: "smooth" });
  };

  const cur = open !== null ? items[open] : undefined;
  const [first, ...rest] = items;

  return (
    <>
      {first && (
        <article id={articleId(first, 0)} className="ks-card cm-reveal group grid items-center gap-8 rounded-[36px] bg-ks-paper p-4 shadow-ks ring-1 ring-ks-line sm:p-6 md:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] md:gap-12 md:p-7">
          <button type="button" onClick={() => show(0)} aria-label={`Read: ${first.name}`} className="ks-leaf relative aspect-[4/3] w-full overflow-hidden bg-ks-sand">
            <Image src={first.photo.url} alt={first.photo.alt} fill sizes="(min-width:768px) 540px, 92vw" className="object-cover" />
          </button>
          <div className="min-w-0 px-2 pb-4 md:px-0 md:pb-0 md:pr-6">
            <p className="flex items-center gap-3 text-[12px] font-extrabold uppercase tracking-[0.16em] text-ks-saffron-2">
              Note 01 <span aria-hidden className="h-px w-10 bg-ks-saffron/50" />
              <span className="inline-flex items-center gap-1 normal-case tracking-normal text-ks-muted">
                <Clock aria-hidden className="size-3.5" /> {minutes(first.description)} min read
              </span>
            </p>
            <h3 className="mt-4 text-[28px] font-extrabold leading-[1.12] tracking-[-0.02em] text-ks-ink sm:text-[38px]">{first.name}</h3>
            <p className="mt-4 line-clamp-4 text-[16px] leading-relaxed text-ks-muted">{paragraphs(first.description).join(" ")}</p>
            <button type="button" onClick={() => show(0)} className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-ks-ink px-6 text-sm font-extrabold text-white transition hover:bg-ks-saffron hover:text-ks-ink">
              <BookOpen aria-hidden className="size-4" /> Read the note
            </button>
          </div>
        </article>
      )}

      {rest.length > 0 && (
        <div className="cm-reveal mt-8">
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-ks-muted">More notes · {rest.length}</p>
            {rest.length > 2 && (
              <div className="hidden gap-2 sm:flex">
                <button type="button" onClick={() => scroll(-1)} aria-label="Previous notes" className="flex size-11 items-center justify-center rounded-full bg-ks-paper text-ks-ink ring-1 ring-ks-line transition hover:bg-ks-ink hover:text-white">
                  <ArrowLeft aria-hidden className="size-4" />
                </button>
                <button type="button" onClick={() => scroll(1)} aria-label="More notes" className="flex size-11 items-center justify-center rounded-full bg-ks-paper text-ks-ink ring-1 ring-ks-line transition hover:bg-ks-ink hover:text-white">
                  <ArrowRight aria-hidden className="size-4" />
                </button>
              </div>
            )}
          </div>
          <ul ref={shelf} className="ks-noscroll -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
            {rest.map((a, k) => {
              const i = k + 1;
              return (
                <li key={`${a.name}-${i}`} id={articleId(a, i)} className="w-[82%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]">
                  <article className="ks-card group flex h-full flex-col rounded-[30px] bg-ks-paper p-3 ring-1 ring-ks-line transition hover:shadow-ks">
                    <button type="button" onClick={() => show(i)} aria-label={`Read: ${a.name}`} className={cn("relative aspect-[16/11] w-full overflow-hidden bg-ks-sand", k % 2 ? "ks-leaf-2" : "ks-leaf")}>
                      <Image src={a.photo.url} alt={a.photo.alt} fill sizes="(min-width:1024px) 380px, (min-width:640px) 45vw, 82vw" className="object-cover" />
                    </button>
                    <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
                      <p className="flex items-center gap-2 text-xs font-bold text-ks-muted">
                        <span className="font-extrabold uppercase tracking-[0.14em] text-ks-saffron-2">Note {String(i + 1).padStart(2, "0")}</span>· {minutes(a.description)} min
                      </p>
                      <h3 className="mt-2 text-[20px] font-extrabold leading-snug tracking-[-0.01em] text-ks-ink">{a.name}</h3>
                      <p className="mt-2 line-clamp-3 flex-1 text-[14px] leading-relaxed text-ks-muted">{paragraphs(a.description).join(" ")}</p>
                      <button type="button" onClick={() => show(i)} className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-extrabold text-ks-ink underline decoration-ks-saffron decoration-2 underline-offset-4 transition hover:text-ks-saffron-2">
                        Read the note <ArrowRight aria-hidden className="size-4" />
                      </button>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <dialog
        ref={dialog}
        aria-label={cur?.name ?? "Note from the clinic"}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="ks-sheet mx-auto mb-0 mt-auto h-[94dvh] max-h-[94dvh] w-full max-w-[900px] overflow-hidden rounded-t-[32px] bg-transparent p-0"
      >
        {cur && open !== null && (
          <div className="flex h-full flex-col bg-ks-ivory">
            <div className="flex items-center justify-between gap-4 bg-ks-ink px-5 py-3 text-white sm:px-7">
              <p className="min-w-0 truncate text-[13px] font-bold">
                <span className="text-ks-saffron">
                  Note {open + 1} of {items.length}
                </span>{" "}
                · {clinic}
              </p>
              <button type="button" onClick={close} aria-label="Close" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 transition hover:bg-ks-saffron hover:text-ks-ink">
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <div ref={body} className="flex-1 overflow-y-auto">
              <div key={open} className="ks-in mx-auto max-w-[680px] px-6 pb-12 pt-8 sm:px-8">
                <div className="ks-leaf relative aspect-[16/9] w-full overflow-hidden bg-ks-sand">
                  <Image src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:700px) 680px, 100vw" className="object-cover" />
                </div>
                <p className="mt-8 inline-flex items-center gap-1.5 text-[13px] font-bold text-ks-muted">
                  <Clock aria-hidden className="size-3.5" /> {minutes(cur.description)} min read
                </p>
                <h2 className="mt-2 text-[30px] font-extrabold leading-[1.1] tracking-[-0.02em] text-ks-ink sm:text-[40px]">{cur.name}</h2>
                <div className="ks-dropcap mt-7 space-y-5 text-[17px] leading-[1.8] text-ks-text/90">
                  {paragraphs(cur.description).map((p, k) => (
                    <p key={k}>{p}</p>
                  ))}
                </div>
                <div className="mt-10 flex flex-col gap-4 rounded-[26px] bg-ks-saffron-soft p-7 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-lg font-extrabold text-ks-ink">Questions about this?</p>
                    <p className="mt-1 text-sm text-ks-muted">Ask at your visit; the physician will explain what suits you.</p>
                  </div>
                  <a href="#appointment" onClick={close} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ks-ink px-6 text-sm font-extrabold text-white transition hover:bg-ks-ink-2">
                    <CalendarCheck aria-hidden className="size-4" /> Book a visit
                  </a>
                </div>
              </div>
            </div>
            {items.length > 1 && (
              <div className="grid grid-cols-2 gap-2 border-t border-ks-line bg-ks-paper p-3 sm:px-5">
                <button
                  type="button"
                  onClick={() => show((open - 1 + items.length) % items.length)}
                  className="flex min-h-12 min-w-0 items-center gap-2 rounded-full px-4 text-left text-sm font-bold text-ks-ink transition hover:bg-ks-sand"
                >
                  <ArrowLeft aria-hidden className="size-4 shrink-0" />
                  <span className="truncate">{items[(open - 1 + items.length) % items.length]!.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => show((open + 1) % items.length)}
                  className="flex min-h-12 min-w-0 items-center justify-end gap-2 rounded-full px-4 text-right text-sm font-bold text-ks-ink transition hover:bg-ks-sand"
                >
                  <span className="truncate">{items[(open + 1) % items.length]!.name}</span>
                  <ArrowRight aria-hidden className="size-4 shrink-0" />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
