"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { ASHTAVIDHA, DOSHAS, PANCHAKARMA, RITUS, rituIndex, SAPTA_DHATU } from "@/templates/shared/ayurveda";

/* ── The three doshas, in balance and out of it ─────────────────────────── */

const DOSHA_TONE = ["bg-tm-leaf-soft text-tm-leaf", "bg-tm-gold-soft text-tm-copper-ink", "bg-tm-maroon text-tm-gold-2"] as const;

/**
 * Three dosha cards with a switch above them: "In balance" shows what each
 * dosha governs, "Out of balance" the signs Ayurveda links with it. Both texts
 * are in the page; the other one is hidden.
 */
export function DoshaBalance() {
  const [off, setOff] = useState(false);
  return (
    <div>
      <div role="radiogroup" aria-label="Show the doshas" className="inline-flex rounded-full bg-tm-paper p-1 ring-1 ring-tm-line">
        {[
          { v: false, label: "In balance" },
          { v: true, label: "Out of balance" },
        ].map((o) => (
          <button
            key={o.label}
            type="button"
            role="radio"
            aria-checked={off === o.v}
            onClick={() => setOff(o.v)}
            className={cn("min-h-11 rounded-full px-5 text-[14px] font-bold transition", off === o.v ? "bg-tm-maroon text-white shadow-tm" : "text-tm-text/70 hover:text-tm-maroon")}
          >
            {o.label}
          </button>
        ))}
      </div>
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {DOSHAS.map((d, i) => (
          <li key={d.key} className="relative overflow-hidden rounded-[28px] bg-tm-paper p-6 ring-1 ring-tm-line sm:p-7">
            <span lang="sa" aria-hidden className="pointer-events-none absolute -bottom-7 -right-2 font-display text-[110px] leading-none text-tm-maroon/[0.05]">
              {d.dev}
            </span>
            <div className="relative flex items-center gap-4">
              <span lang="sa" aria-hidden className={cn("flex size-14 shrink-0 items-center justify-center rounded-2xl text-[22px]", DOSHA_TONE[i])}>
                {d.dev}
              </span>
              <span>
                <span className="block font-display text-[26px] font-semibold leading-none text-tm-deep">{d.name}</span>
                <span className="mt-1.5 block text-[13px] font-semibold uppercase tracking-[0.14em] text-tm-copper-ink">{d.elements}</span>
              </span>
            </div>
            <ul className="relative mt-5 flex flex-wrap gap-1.5" aria-label={`Qualities of ${d.name}`}>
              {d.qualities.map((q) => (
                <li key={q} className="rounded-full bg-tm-cream px-3 py-1 text-[13px] font-semibold text-tm-text/80">
                  {q}
                </li>
              ))}
            </ul>
            <div className="relative mt-5 border-t border-tm-line pt-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-tm-muted">{off ? "When it is out of balance" : "What it governs"}</p>
              <p hidden={off} className="tm-in mt-2 text-[16px] leading-relaxed text-tm-text/85">
                {d.governs}
              </p>
              <p hidden={!off} className="tm-in mt-2 text-[16px] leading-relaxed text-tm-text/85">
                {d.imbalance}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Sapta dhatu: the seven tissues, as a ladder ────────────────────────── */

/**
 * The seven tissues as steps, from Rasa at the top to Shukra at the foot,
 * with a copper line filling down to the one chosen and its text beside.
 * Every tissue's text is in the page.
 */
export function DhatuLadder() {
  const [active, setActive] = useState(0);
  const d = SAPTA_DHATU[active]!;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10">
      <ol className="relative min-w-0" aria-label="The seven dhatus">
        <span aria-hidden className="absolute bottom-6 left-[23px] top-6 w-[2px] bg-white/10" />
        <span aria-hidden className="tm-fill absolute left-[23px] top-6 w-[2px] bg-tm-gold" style={{ height: `calc(${(active / (SAPTA_DHATU.length - 1)) * 100}% - ${(active / (SAPTA_DHATU.length - 1)) * 48}px)` }} />
        {SAPTA_DHATU.map((x, i) => (
          <li key={x.name}>
            <button
              type="button"
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              aria-pressed={i === active}
              className={cn("relative flex w-full items-center gap-4 rounded-2xl py-2 pr-3 text-left transition", i === active ? "text-white" : "text-white/60 hover:text-white")}
            >
              <span className={cn("tm-move relative z-[1] flex size-12 shrink-0 items-center justify-center rounded-full font-display text-[17px] font-semibold ring-4 ring-tm-deep", i <= active ? "bg-tm-gold text-tm-deep" : "bg-tm-deep-2 text-white/70")}>{i + 1}</span>
              <span className="min-w-0">
                <span className="block font-display text-[21px] font-semibold leading-tight">
                  {x.name}{" "}
                  <span lang="sa" aria-hidden className="text-[16px] font-normal text-tm-gold-2/80">
                    {x.dev}
                  </span>
                </span>
                <span className="block text-[13px] text-white/55">{x.english}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="min-w-0 self-center rounded-[28px] bg-white/[0.05] p-6 ring-1 ring-white/10 sm:p-8" aria-live="polite">
        <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-tm-gold-2">
          Dhatu {active + 1} of {SAPTA_DHATU.length}
        </p>
        <p className="mt-3 font-display text-[40px] font-semibold leading-none text-white">
          {d.name} <span className="text-[22px] font-normal italic text-white/60">· {d.english}</span>
        </p>
        {SAPTA_DHATU.map((x, i) => (
          <p key={x.name} hidden={i !== active} className="tm-in mt-4 text-[17px] leading-relaxed text-white/80">
            {x.text}
          </p>
        ))}
        <p className="mt-6 border-t border-white/10 pt-5 text-[14px] leading-relaxed text-white/55">
          Each tissue is said to be nourished from the one before it, beginning with what digestion makes of your food; which is why Ayurveda starts with digestion.
        </p>
      </div>
    </div>
  );
}

/* ── Ashtavidha pariksha: the eight-fold examination ────────────────────── */

/** The eight examinations as tiles; the chosen one is described in the panel beneath. Every text is in the page. */
export function Eightfold() {
  const [active, setActive] = useState(0);
  return (
    <div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ASHTAVIDHA.map((x, i) => (
          <li key={x.name}>
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={i === active}
              className={cn("tm-move flex w-full flex-col items-start rounded-[20px] p-4 text-left ring-1", i === active ? "-translate-y-1 bg-tm-maroon text-white shadow-tm-lg ring-tm-maroon" : "bg-tm-paper text-tm-deep ring-tm-line hover:ring-tm-copper")}
            >
              <span className={cn("text-[11px] font-bold tabular-nums", i === active ? "text-tm-gold-2" : "text-tm-copper-ink")}>{String(i + 1).padStart(2, "0")}</span>
              <span lang="sa" aria-hidden className={cn("mt-2 text-[24px] leading-none", i === active ? "text-tm-gold-2" : "text-tm-maroon")}>
                {x.dev}
              </span>
              <span className="mt-2 text-[15px] font-bold">{x.english}</span>
              <span className={cn("text-[12px]", i === active ? "text-white/60" : "text-tm-muted")}>{x.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-[22px] bg-tm-gold-soft px-6 py-5" aria-live="polite">
        {ASHTAVIDHA.map((x, i) => (
          <p key={x.name} hidden={i !== active} className="tm-in text-[16px] leading-relaxed text-tm-text">
            <strong className="font-display text-[19px] font-semibold text-tm-deep">
              {x.name}, {x.english.toLowerCase()}.
            </strong>{" "}
            {x.text}
          </p>
        ))}
      </div>
    </div>
  );
}

/* ── Panchakarma: the five actions round a pentagon ─────────────────────── */

// Pre-computed points of a pentagon (centre 150,150, radius 110), so the server and the browser draw the same.
const PENTA: [number, number][] = [
  [150, 40],
  [254.62, 116.01],
  [214.66, 238.99],
  [85.34, 238.99],
  [45.38, 116.01],
];

/** The five actions at the corners of a pentagon; choose one to read it. Every text is in the page. */
export function PanchakarmaStar() {
  const [active, setActive] = useState(0);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="relative mx-auto w-full max-w-[360px]">
        <svg viewBox="0 0 300 290" className="w-full" aria-hidden>
          <polygon points={PENTA.map((p) => p.join(",")).join(" ")} fill="none" stroke="rgb(216 177 94 / 0.35)" strokeWidth="1.5" />
          <polygon points={[0, 2, 4, 1, 3].map((k) => PENTA[k]!.join(",")).join(" ")} fill="none" stroke="rgb(216 177 94 / 0.15)" strokeWidth="1" />
          <circle cx="150" cy="150" r="42" fill="rgb(255 255 255 / 0.04)" stroke="rgb(216 177 94 / 0.5)" />
          <text x="150" y="146" textAnchor="middle" className="fill-tm-gold-2 font-display text-[15px] font-semibold">
            पंचकर्म
          </text>
          <text x="150" y="164" textAnchor="middle" className="fill-white/60 text-[9px] font-bold uppercase tracking-[0.2em]">
            Five actions
          </text>
        </svg>
        {PANCHAKARMA.map((p, i) => {
          const [x, y] = PENTA[i]!;
          return (
            <button
              key={p.name}
              type="button"
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              aria-pressed={i === active}
              aria-label={p.name}
              className={cn("tm-move absolute flex size-[62px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full ring-2 sm:size-[72px]", i === active ? "scale-110 bg-tm-gold text-tm-deep ring-tm-gold-2" : "bg-tm-deep-2 text-white ring-tm-gold/40 hover:ring-tm-gold")}
              style={{ left: `${(x / 300) * 100}%`, top: `${(y / 290) * 100}%` }}
            >
              <span className="font-display text-[20px] font-semibold leading-none">{i + 1}</span>
              {/* Long names break after the first word-part ("Rakta- mokshana"). */}
              <span aria-hidden className="mt-1 px-1 text-center text-[8.5px] font-bold uppercase leading-[1.15] tracking-[0.04em] sm:text-[9.5px]">
                {p.name.length > 9 ? (
                  <>
                    {p.name.slice(0, 5)}-<br />
                    {p.name.slice(5)}
                  </>
                ) : (
                  p.name
                )}
              </span>
            </button>
          );
        })}
      </div>
      <ol className="min-w-0 space-y-2">
        {PANCHAKARMA.map((p, i) => (
          <li key={p.name}>
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={i === active}
              className={cn("flex w-full items-start gap-4 rounded-[20px] p-4 text-left transition", i === active ? "bg-white/[0.08] ring-1 ring-tm-gold/40" : "hover:bg-white/[0.04]")}
            >
              <span className={cn("mt-0.5 font-display text-[15px] font-semibold tabular-nums", i === active ? "text-tm-gold-2" : "text-white/40")}>{String(i + 1).padStart(2, "0")}</span>
              <span className="min-w-0">
                <span className="block font-display text-[21px] font-semibold text-white">
                  {p.name}{" "}
                  <span lang="sa" aria-hidden className="text-[16px] font-normal text-tm-gold-2/80">
                    {p.dev}
                  </span>
                </span>
                <span className={cn("mt-1 block text-[15px] leading-relaxed", i === active ? "text-white/80" : "text-white/55")}>{p.text}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── Ritucharya: the six seasons across the calendar year ───────────────── */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const RITU_TONE = ["#C9D8E0", "#B9D69A", "#ECC15C", "#7FAE9A", "#E0A26C", "#C7A2A0"];

/**
 * The calendar year as a band of twelve months with the six seasons laid
 * over it (each starts in the middle of a month), and a marker for today,
 * worked out after the page loads so the server and the browser agree.
 * Choose a season to read Ayurveda's advice for it; every season's advice is
 * in the page. On phones the band scrolls sideways.
 */
export function RituCalendar() {
  const [now, setNow] = useState<{ pos: number; ritu: number } | null>(null);
  const [active, setActive] = useState(0);
  const band = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const d = new Date();
    const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const ritu = rituIndex(d);
    const pos = ((d.getMonth() + (d.getDate() - 1) / days) / 12) * 100;
    setNow({ pos, ritu });
    setActive(ritu);
    // On a narrow screen the band scrolls sideways: bring today into view.
    const el = band.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = Math.max(0, (pos / 100) * el.scrollWidth - el.clientWidth / 2);
  }, []);
  const r = RITUS[active]!;
  // Each season starts at month + (day - 1) / 30, as a share of the year; the last one wraps round to January.
  const start = (k: number) => ((RITUS[k]!.from[0] - 1 + (RITUS[k]!.from[1] - 1) / 30) / 12) * 100;

  return (
    <div>
      <div ref={band} className="tm-scroll -mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="relative min-w-[720px]">
          <ol className="grid grid-cols-12 text-center text-[12px] font-bold uppercase tracking-[0.12em] text-tm-muted" aria-hidden>
            {MONTHS.map((m) => (
              <li key={m} className="border-l border-tm-line py-1 first:border-l-0">
                {m}
              </li>
            ))}
          </ol>
          <div className="relative mt-2 h-[86px] overflow-hidden rounded-[20px] bg-tm-paper ring-1 ring-tm-line">
            {RITUS.map((x, k) => {
              const s = start(k);
              const e = k < RITUS.length - 1 ? start(k + 1) : start(0) + 100;
              const parts = e > 100 ? [[s, 100], [0, e - 100]] : [[s, e]];
              return parts.map(([a, b], j) => (
                <button
                  key={`${x.name}-${j}`}
                  type="button"
                  onClick={() => setActive(k)}
                  aria-pressed={k === active}
                  aria-label={j === 0 ? `${x.name}, ${x.english}` : undefined}
                  tabIndex={j === 0 ? undefined : -1}
                  className={cn("tm-move absolute inset-y-0 flex flex-col items-start justify-center overflow-hidden border-l-2 border-tm-paper px-3 text-left", k === active ? "z-[1] brightness-100" : "opacity-60 hover:opacity-90")}
                  style={{ left: `${a}%`, width: `${b! - a!}%`, backgroundColor: RITU_TONE[k] }}
                >
                  {b! - a! > 8 && (
                    <>
                      <span className="font-display text-[17px] font-semibold leading-tight text-tm-deep">{x.name}</span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-tm-deep/70">{x.english}</span>
                    </>
                  )}
                </button>
              ));
            })}
            {now && (
              <span className="pointer-events-none absolute inset-y-0 z-[2] w-0" style={{ left: `${now.pos}%` }}>
                <span className="absolute left-1/2 top-0 -translate-x-1/2 rounded-b-md bg-tm-deep px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-tm-gold-2">Today</span>
                <span aria-hidden className="absolute bottom-0 left-1/2 size-0 -translate-x-1/2 border-x-[6px] border-b-[8px] border-x-transparent border-b-tm-deep" />
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 rounded-[28px] bg-tm-paper p-6 ring-1 ring-tm-line sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-10" aria-live="polite">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-tm-copper-ink">{now?.ritu === active ? "This season" : r.months}</p>
          <p className="mt-2 font-display text-[34px] font-semibold leading-none text-tm-deep">
            {r.name}{" "}
            <span lang="sa" aria-hidden className="text-[22px] font-normal text-tm-copper-ink">
              {r.dev}
            </span>
          </p>
          <p className="mt-2 text-[15px] font-semibold text-tm-muted">
            {r.english} · {r.months}
          </p>
        </div>
        <div className="min-w-0 md:border-l md:border-tm-line md:pl-10">
          {RITUS.map((x, k) => (
            <p key={x.name} hidden={k !== active} className="tm-in text-[17px] leading-relaxed text-tm-text/85">
              {x.advice}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
