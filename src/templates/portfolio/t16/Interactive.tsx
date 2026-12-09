"use client";

import { useId, useState } from "react";
import { CalendarCheck, ChevronLeft, ChevronRight, MessageCircleQuestion, Stethoscope, Wind } from "lucide-react";
import { cn } from "@/lib/cn";
import { CASE_AREAS, CARE_KINDS, POTENCY_STEPS } from "@/templates/shared/homoeopathy";

/* ── The case history as a flower: eight petals, one per part ─────────────── */

/** One petal pointing up from the centre of a 400 × 400 box; the others are this one turned. */
const PETAL = "M200 192 C 150 148, 150 64, 200 26 C 250 64, 250 148, 200 192 Z";
/** Where each petal's number sits (radius 122 from the centre), worked out once so the server and the browser agree. */
const SPOTS: readonly [number, number][] = [
  [200, 78],
  [286.3, 113.7],
  [322, 200],
  [286.3, 286.3],
  [200, 322],
  [113.7, 286.3],
  [78, 200],
  [113.7, 113.7],
];

/**
 * The parts of a homoeopathic case history as the petals of a flower around
 * you. Choose a petal (or its name below) to read what is asked. Every
 * part's text is in the page; only the chosen one shows.
 */
export function CaseWheel() {
  const [at, setAt] = useState(0);
  const id = useId();
  const n = CASE_AREAS.length;
  const go = (i: number) => setAt((i + n) % n);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:gap-16">
      <div className="min-w-0">
        <svg viewBox="0 0 400 400" className="mx-auto block w-full max-w-[400px]" aria-hidden>
          <circle cx="200" cy="200" r="194" fill="none" stroke="var(--color-ir-iris-2)" strokeWidth="1.2" strokeDasharray="2 7" strokeLinecap="round" className="ir-spin origin-center [transform-box:fill-box]" />
          {CASE_AREAS.map((a, i) => (
            <g key={a.key} onClick={() => go(i)} className="cursor-pointer">
              <path
                d={PETAL}
                transform={`rotate(${i * 45} 200 200)`}
                className={cn("ir-petal", i === at ? "fill-ir-iris" : "fill-ir-paper hover:fill-ir-lilac")}
                stroke={i === at ? "var(--color-ir-iris)" : "var(--color-ir-iris-2)"}
                strokeWidth="1.5"
              />
              <text x={SPOTS[i]![0]} y={SPOTS[i]![1]} textAnchor="middle" dominantBaseline="central" className="pointer-events-none select-none font-sans text-[17px] font-bold" fill={i === at ? "#fff" : "var(--color-ir-plum)"}>
                {String(i + 1).padStart(2, "0")}
              </text>
            </g>
          ))}
          <circle cx="200" cy="200" r="58" fill="var(--color-ir-paper)" stroke="var(--color-ir-line)" />
          <text x="200" y="188" textAnchor="middle" dominantBaseline="central" className="font-display text-[34px] font-semibold" fill="var(--color-ir-ink)">
            {String(at + 1).padStart(2, "0")}
          </text>
          <text x="200" y="220" textAnchor="middle" dominantBaseline="central" className="font-sans text-[11px] font-bold uppercase tracking-[0.18em]" fill="var(--color-ir-muted)">
            of {String(n).padStart(2, "0")}
          </text>
        </svg>
        <div role="radiogroup" aria-label="Parts of the case history" className="mt-6 flex flex-wrap justify-center gap-2">
          {CASE_AREAS.map((a, i) => (
            <button
              key={a.key}
              type="button"
              role="radio"
              aria-checked={i === at}
              aria-controls={`${id}-${a.key}`}
              onClick={() => go(i)}
              className={cn("min-h-10 rounded-full px-3.5 text-[13.5px] font-semibold transition", i === at ? "bg-ir-ink text-white" : "bg-ir-paper text-ir-text ring-1 ring-ir-line hover:ring-ir-iris")}
            >
              <span className={cn("mr-1.5 tabular-nums", i === at ? "text-ir-calendula-2" : "text-ir-iris")}>{i + 1}</span>
              {a.short}
            </button>
          ))}
        </div>
      </div>

      <div className="min-w-0">
        {CASE_AREAS.map((a, i) => (
          <div key={a.key} id={`${id}-${a.key}`} hidden={i !== at} className={cn("rounded-[32px] bg-ir-paper p-6 shadow-ir-lg ring-1 ring-ir-line sm:p-9", i === at && "ir-in")}>
            <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-ir-calendula-ink">
              Part {i + 1} of {n}
            </p>
            <h3 className="mt-3 font-display text-[28px]/[1.15] font-semibold tracking-[-0.01em] text-ir-ink sm:text-[34px]/[1.12]">{a.title}</h3>
            <p className="mt-4 text-[17px] leading-relaxed text-ir-text/80">{a.text}</p>
            <div className="mt-6 rounded-[22px] bg-ir-mist p-5">
              <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-ir-iris">
                <MessageCircleQuestion aria-hidden className="size-4" /> You may be asked
              </p>
              <ul className="mt-3 space-y-2.5">
                {a.asks.map((q) => (
                  <li key={q} className="flex gap-3 font-display text-[18px]/[1.4] italic text-ir-plum">
                    <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-ir-calendula" />
                    {q}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex items-center justify-between">
              <button type="button" onClick={() => go(i - 1)} className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-ir-iris hover:bg-ir-mist">
                <ChevronLeft aria-hidden className="size-4" /> {CASE_AREAS[(i - 1 + n) % n]!.short}
              </button>
              <button type="button" onClick={() => go(i + 1)} className="inline-flex min-h-11 items-center gap-1 rounded-full bg-ir-ink px-4 text-sm font-semibold text-white hover:bg-ir-plum">
                {CASE_AREAS[(i + 1) % n]!.short} <ChevronRight aria-hidden className="size-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Recent illness or a long-standing problem ─────────────────────────────── */

/** When the visits fall, on a 12-week line, for each kind of care (the picture only). */
const RHYTHM: Record<"acute" | "chronic", { at: number; label: string }[]> = {
  acute: [
    { at: 0, label: "Visit" },
    { at: 3, label: "Report back, day 2–3" },
  ],
  chronic: [
    { at: 0, label: "First consultation" },
    { at: 33, label: "Follow-up" },
    { at: 66, label: "Follow-up" },
    { at: 100, label: "Review" },
  ],
};

/**
 * A switch between a recent illness and a long-standing problem: what the
 * visit is like, and when you come back, drawn on a line of twelve weeks.
 */
export function CareSwitch() {
  const [at, setAt] = useState(1);
  const id = useId();
  return (
    <div className="rounded-[34px] bg-ir-paper p-5 shadow-ir-lg ring-1 ring-ir-line sm:p-8">
      <div role="tablist" aria-label="Kind of problem" className="relative grid grid-cols-2 rounded-full bg-ir-mist p-1.5">
        <span aria-hidden className={cn("ir-fill absolute inset-y-1.5 left-1.5 w-[calc(50%-6px)] rounded-full bg-ir-ink", at === 1 && "translate-x-full")} />
        {CARE_KINDS.map((k, i) => (
          <button
            key={k.key}
            type="button"
            role="tab"
            id={`${id}-tab-${k.key}`}
            aria-selected={i === at}
            aria-controls={`${id}-${k.key}`}
            onClick={() => setAt(i)}
            className={cn("relative flex min-h-12 items-center justify-center gap-2 rounded-full px-3 text-[14px] font-bold transition-colors sm:text-[15px]", i === at ? "text-white" : "text-ir-text/70 hover:text-ir-ink")}
          >
            {i === 0 ? <Wind aria-hidden className="size-4 shrink-0" /> : <Stethoscope aria-hidden className="size-4 shrink-0" />}
            {k.name}
          </button>
        ))}
      </div>
      {CARE_KINDS.map((k, i) => (
        <div key={k.key} id={`${id}-${k.key}`} role="tabpanel" aria-labelledby={`${id}-tab-${k.key}`} hidden={i !== at} className={cn("px-1 pt-7 sm:px-2", i === at && "ir-in")}>
          <p className="font-display text-[19px] italic text-ir-iris">{k.examples}</p>
          <p className="mt-3 text-[17px] leading-relaxed text-ir-text/80">{k.text}</p>
          <div className="mt-8" aria-hidden>
            <div className="relative mx-3 h-[3px] rounded-full bg-ir-line">
              {RHYTHM[k.key].map((v, j) => (
                <span key={j} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${v.at}%` }}>
                  <span className={cn("block rounded-full ring-4 ring-ir-paper", j === 0 ? "size-5 bg-ir-iris" : "size-3.5 bg-ir-calendula")} />
                </span>
              ))}
            </div>
            <div className="mx-3 mt-3 flex justify-between text-[11px] font-bold uppercase tracking-[0.14em] text-ir-muted">
              <span>Week 0</span>
              <span>Week 6</span>
              <span>Week 12</span>
            </div>
          </div>
          <ul className="mt-6 flex flex-wrap gap-2">
            {RHYTHM[k.key]
              .filter((v, j, all) => all.findIndex((x) => x.label === v.label) === j)
              .map((v, j) => (
                <li key={v.label} className="flex items-center gap-2 rounded-full bg-ir-mist px-3 py-1.5 text-[13px] font-semibold text-ir-ink">
                  <span aria-hidden className={cn("size-2.5 rounded-full", j === 0 ? "bg-ir-iris" : "bg-ir-calendula")} />
                  {v.label}
                </li>
              ))}
          </ul>
          <p className="mt-6 flex items-center gap-2 border-t border-ir-line pt-5 text-[15px] font-bold text-ir-ink">
            <CalendarCheck aria-hidden className="size-[18px] text-ir-calendula-ink" /> {k.visits}
          </p>
        </div>
      ))}
    </div>
  );
}

/* ── What the number on the label means: a slider along the potencies ───── */

/**
 * Slide along the potencies, from the mother tincture to the LM scale: a
 * remedy bottle's label shows the number, and the explanation follows.
 * The slider is a real range input (arrow keys work); the potencies under
 * it are buttons too.
 */
export function PotencySlider() {
  const [at, setAt] = useState(2);
  const id = useId();
  const p = POTENCY_STEPS[at]!;
  const last = POTENCY_STEPS.length - 1;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 rounded-[34px] bg-white/[0.05] p-5 ring-1 ring-white/10 sm:p-8 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)] lg:gap-12">
      {/* The bottle, whose label follows the slider */}
      <div aria-hidden className="relative mx-auto flex h-[300px] w-[200px] flex-col items-center">
        <span className="h-9 w-16 rounded-t-lg bg-ir-calendula" />
        <span className="h-4 w-12 bg-ir-calendula-ink" />
        <span className="relative mt-0 flex w-full flex-1 flex-col items-center justify-center overflow-hidden rounded-[34px] bg-[linear-gradient(160deg,rgb(195_178_238/0.35),rgb(91_61_154/0.25))] ring-1 ring-white/20">
          <span className="ir-fill absolute inset-x-0 bottom-0 bg-ir-iris-2/25" style={{ height: `${30 + (at / last) * 55}%` }} />
          <span className="relative w-[78%] rounded-xl bg-ir-cream px-3 py-4 text-center text-ir-ink shadow-ir">
            <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-ir-muted">Homoeopathic medicine</span>
            <span className="mt-1 block font-display text-[15px] italic text-ir-plum">name of the medicine</span>
            <span key={p.label} className="ir-in mt-1 block font-display text-[46px] font-semibold leading-none text-ir-iris">
              {p.label}
            </span>
            <span className="mt-2 block h-px bg-ir-line" />
            <span className="mt-2 block text-[9px] font-bold uppercase tracking-[0.18em] text-ir-calendula-ink">As directed by your doctor</span>
          </span>
        </span>
      </div>

      <div className="min-w-0">
        <label htmlFor={`${id}-range`} className="text-[12px] font-bold uppercase tracking-[0.2em] text-ir-calendula-2">
          Slide along the potencies
        </label>
        <input
          id={`${id}-range`}
          type="range"
          min={0}
          max={last}
          step={1}
          value={at}
          onChange={(e) => setAt(Number(e.target.value))}
          aria-valuetext={`${p.label}, ${p.name}`}
          className="ir-range mt-5 h-7 w-full cursor-pointer"
        />
        <div className="mt-2 grid grid-cols-6 text-center">
          {POTENCY_STEPS.map((s, i) => (
            <button
              key={s.label}
              type="button"
              tabIndex={-1}
              onClick={() => setAt(i)}
              className={cn("min-h-10 rounded-lg text-[14px] font-bold tabular-nums transition sm:text-[16px]", i === at ? "text-ir-calendula-2" : "text-white/55 hover:text-white")}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="mt-6 border-t border-white/10 pt-6">
          {POTENCY_STEPS.map((s, i) => (
            <div key={s.label} hidden={i !== at} className={cn(i === at && "ir-in")}>
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-ir-iris-2">{s.steps}</p>
              <p className="mt-2 font-display text-[30px]/[1.15] font-semibold text-white">
                {s.label} <span className="italic text-ir-calendula-2">· {s.name}</span>
              </p>
              <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-white/75">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
