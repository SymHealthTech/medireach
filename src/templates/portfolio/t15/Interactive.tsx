"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, MessageCircleQuestion } from "lucide-react";
import { cn } from "@/lib/cn";
import { CASE_AREAS, POTENCY_STEPS } from "@/templates/shared/homoeopathy";

/**
 * Cobalt's interactive parts. Every panel is in the page's HTML from the
 * start (the hidden ones carry `hidden`), so search engines and readers
 * without JavaScript get all of it.
 */

/* ── The case sheet: what the doctor asks about ─────────────────────────── */

/**
 * The parts of a homoeopathic case history as tabs (a scrolling row on
 * phones, a list beside the sheet on wide screens), and the chosen part on a
 * ruled case sheet with the questions you may be asked.
 */
export function CaseSheet() {
  const [i, setI] = useState(0);
  const n = CASE_AREAS.length;
  const go = (k: number) => setI(((k % n) + n) % n);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-8">
      <div role="tablist" aria-label="Parts of the case history" aria-orientation="vertical" className="cb-scroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
        {CASE_AREAS.map((a, k) => (
          <button
            key={a.key}
            type="button"
            role="tab"
            id={`cb-case-tab-${a.key}`}
            aria-selected={k === i}
            aria-controls={`cb-case-${a.key}`}
            onClick={() => setI(k)}
            className={cn(
              "flex min-h-11 shrink-0 items-center gap-3 rounded-full px-4 text-left text-[15px] font-semibold transition lg:min-h-[52px] lg:rounded-2xl lg:px-4",
              k === i ? "bg-cb-cobalt text-white shadow-cb" : "bg-cb-paper text-cb-text ring-1 ring-cb-line hover:ring-cb-cobalt/50 lg:bg-transparent lg:ring-0 lg:hover:bg-cb-paper",
            )}
          >
            <span className={cn("text-[12px] font-extrabold tabular-nums", k === i ? "text-cb-arnica-2" : "text-cb-cobalt")}>{String(k + 1).padStart(2, "0")}</span>
            <span className="whitespace-nowrap lg:whitespace-normal">
              <span className="lg:hidden">{a.short}</span>
              <span className="hidden lg:inline">{a.title}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="relative min-w-0">
        {/* The sheet: a ruled page with a margin line, like a case-record card */}
        <div className="relative overflow-hidden rounded-[28px] bg-cb-paper shadow-cb-lg ring-1 ring-cb-line">
          <div className="flex items-center justify-between gap-3 border-b border-cb-line bg-cb-ice px-6 py-3.5 sm:px-8">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-cb-cobalt">Case record</span>
            <span className="text-[12px] font-bold tabular-nums text-cb-muted">
              Part {i + 1} of {n}
            </span>
          </div>
          <div className="relative min-h-[300px] px-6 py-7 sm:px-8 sm:pl-14">
            <span aria-hidden className="absolute inset-y-0 left-9 hidden w-px bg-cb-arnica/60 sm:block" />
            {CASE_AREAS.map((a, k) => (
              <div key={a.key} id={`cb-case-${a.key}`} role="tabpanel" aria-labelledby={`cb-case-tab-${a.key}`} hidden={k !== i} className={k === i ? "cb-in" : undefined}>
                <h3 className="text-[24px]/[1.25] font-extrabold tracking-[-0.015em] text-cb-ink sm:text-[28px]/[1.2]">{a.title}</h3>
                <p className="mt-3 text-[16px] leading-relaxed text-cb-text/80">{a.text}</p>
                <p className="mt-5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-cb-arnica-ink">
                  <MessageCircleQuestion aria-hidden className="size-4" /> You may be asked
                </p>
                <ul className="mt-2 space-y-2">
                  {a.asks.map((q) => (
                    <li key={q} className="border-b border-dashed border-cb-line pb-2 font-display text-[19px] italic leading-snug text-cb-navy">
                      “{q}”
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-cb-line px-6 py-3 sm:px-8">
            <button type="button" onClick={() => go(i - 1)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-cb-cobalt hover:bg-cb-ice">
              <ChevronLeft aria-hidden className="size-4" /> Previous
            </button>
            <span aria-hidden className="flex gap-1.5">
              {CASE_AREAS.map((a, k) => (
                <span key={a.key} className={cn("cb-move block rounded-full", k === i ? "h-2 w-5 bg-cb-cobalt" : "size-2 bg-cb-line")} />
              ))}
            </span>
            <button type="button" onClick={() => go(i + 1)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-cb-cobalt hover:bg-cb-ice">
              Next <ChevronRight aria-hidden className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── The potency scale: what the number on a label means ───────────────── */

/** One vial in the potency picture: drawn fainter as the dilution goes on, the chosen one filled. */
function Vial({ shade, on }: { shade: number; on: boolean }) {
  return (
    <svg viewBox="0 0 28 64" aria-hidden className={cn("h-16 w-7 shrink-0 transition-transform duration-500 sm:h-20 sm:w-9", on && "-translate-y-1.5")}>
      <rect x="8" y="1" width="12" height="7" rx="2" className={on ? "fill-cb-arnica" : "fill-white/30"} />
      <path d="M6 9h16v46a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" className="fill-white/[0.06] stroke-white/40" strokeWidth="1.4" />
      <path d="M7.4 26h13.2v29a4.6 4.6 0 0 1-4.6 4.6h-4a4.6 4.6 0 0 1-4.6-4.6z" fill="#8fb0e8" fillOpacity={shade} className="cb-fill" />
    </svg>
  );
}

/**
 * The potency scale from the mother tincture (Q) through 6C, 30C, 200C and
 * 1M to the LM scale, as a row of steps: a row of vials grows paler as the
 * dilution goes on, and the chosen step is explained below.
 */
export function PotencyScale() {
  const [i, setI] = useState(2);
  const step = POTENCY_STEPS[i]!;

  return (
    <div className="rounded-[32px] bg-cb-ink-2 p-5 ring-1 ring-white/10 sm:p-8">
      <div role="radiogroup" aria-label="Potencies" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {POTENCY_STEPS.map((p, k) => (
          <button
            key={p.label}
            type="button"
            role="radio"
            aria-checked={k === i}
            onClick={() => setI(k)}
            className={cn("flex min-h-[64px] flex-col items-center justify-center rounded-2xl px-2 transition", k === i ? "bg-cb-arnica text-cb-ink" : "bg-white/[0.06] text-white ring-1 ring-white/10 hover:bg-white/10")}
          >
            <span className="text-[22px] font-extrabold leading-none tracking-[-0.02em]">{p.label}</span>
            <span className={cn("mt-1 text-[11px] font-semibold", k === i ? "text-cb-ink/70" : "text-white/50")}>{k === 0 ? "Tincture" : k === POTENCY_STEPS.length - 1 ? "LM scale" : "C scale"}</span>
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-center gap-8 lg:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)]">
        {/* The vials: one per step reached, paler as the dilution goes on */}
        <div aria-hidden className="flex h-28 items-end justify-center gap-2 rounded-[24px] bg-white/[0.04] px-4 pb-4 ring-1 ring-white/10 sm:gap-3">
          {POTENCY_STEPS.map((p, k) => (
            <span key={p.label} className={cn("transition-opacity duration-500", k < step.vials ? "opacity-100" : "opacity-15")}>
              <Vial shade={Math.max(0.12, 0.95 - k * 0.16)} on={k === step.vials - 1} />
            </span>
          ))}
        </div>
        <div className="min-w-0">
          {POTENCY_STEPS.map((p, k) => (
            <div key={p.label} hidden={k !== i} className={k === i ? "cb-in" : undefined}>
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-cb-arnica-2">{p.steps}</p>
              <p className="mt-2 text-[26px]/[1.2] font-extrabold tracking-[-0.015em] text-white">
                {p.label} <span className="font-display text-[20px] font-semibold italic text-cb-cobalt-2">· {p.name}</span>
              </p>
              <p className="mt-3 text-[16px] leading-relaxed text-white/75">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Conditions by area, with a filter ──────────────────────────────────── */

export interface ConditionGroup {
  key: string;
  label: string;
  items: string[];
}

/**
 * What patients come for, as chips that filter the list by area ("All" shows
 * every area as a labelled column). All the conditions are in the HTML.
 */
export function ConditionFilter({ groups }: { groups: ConditionGroup[] }) {
  const [area, setArea] = useState<string>("all");
  const total = groups.reduce((s, g) => s + g.items.length, 0);

  return (
    <div>
      <div role="radiogroup" aria-label="Show conditions for" className="cb-scroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ key: "all", label: "All", n: total }, ...groups.map((g) => ({ key: g.key, label: g.label, n: g.items.length }))].map((c) => (
          <button
            key={c.key}
            type="button"
            role="radio"
            aria-checked={area === c.key}
            onClick={() => setArea(c.key)}
            className={cn("inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition", area === c.key ? "bg-cb-ink text-white" : "bg-cb-paper text-cb-text ring-1 ring-cb-line hover:ring-cb-cobalt/50")}
          >
            {c.label}
            <span className={cn("rounded-full px-1.5 text-[11px] font-bold tabular-nums", area === c.key ? "bg-white/15 text-cb-arnica-2" : "bg-cb-ice text-cb-cobalt")}>{c.n}</span>
          </button>
        ))}
      </div>
      <ul className={cn("mt-6", area === "all" ? "columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4 [&>li]:break-inside-avoid" : "")}>
        {groups.map((g) => (
          <li key={g.key} hidden={area !== "all" && area !== g.key} className={cn("rounded-[24px] bg-cb-paper p-5 ring-1 ring-cb-line", area === g.key && "cb-in")}>
            <h3 className="flex items-center justify-between gap-3 text-[17px] font-extrabold text-cb-ink">
              {g.label}
              <span aria-hidden className="flex gap-1">
                {g.items.slice(0, 4).map((c) => (
                  <span key={c} className="cb-globule size-2" />
                ))}
              </span>
            </h3>
            <ul className={cn("mt-3 grid gap-x-6 gap-y-1.5", area === g.key && "sm:grid-cols-2 lg:grid-cols-3")}>
              {g.items.map((c) => (
                <li key={c} className="flex gap-2.5 text-[15px] text-cb-text/85">
                  <span aria-hidden className="mt-[7px] size-1.5 shrink-0 rounded-full bg-cb-cobalt" />
                  {c}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
