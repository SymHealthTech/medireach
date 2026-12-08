"use client";

import { useId, useState } from "react";
import { Check, Home, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { AGE_STAGES } from "@/templates/shared/dental";
import { ToothGlyph } from "@/templates/portfolio/t9/Marks";

/**
 * Care at every age: five stops on a line, from first teeth to 60+. The line
 * fills up to the chosen stop; the panel below says what the teeth are doing
 * at that age, what a check-up looks for and what helps at home. Every panel
 * is in the page (hidden ones too), so all of it is readable without script.
 */
export function AgeJourney({ start = "adult" }: { start?: string }) {
  const [active, setActive] = useState(start);
  const id = useId();
  const i = Math.max(0, AGE_STAGES.findIndex((s) => s.key === active));
  const n = AGE_STAGES.length;

  return (
    <div>
      <div className="relative">
        {/* The line and how far it has filled */}
        <span aria-hidden className="absolute left-[10%] right-[10%] top-[27px] hidden h-1 rounded-full bg-cr-sky md:block" />
        <span aria-hidden className="cr-track absolute left-[10%] top-[27px] hidden h-1 rounded-full bg-cr-coral md:block" style={{ width: `${(i / (n - 1)) * 80}%` }} />
        <div role="tablist" aria-label="Ages" className="cr-scroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-5 md:gap-0 md:overflow-visible md:px-0">
          {AGE_STAGES.map((s, k) => {
            const on = k === i;
            const past = k < i;
            return (
              <button
                key={s.key}
                id={`${id}-tab-${s.key}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`${id}-panel-${s.key}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(s.key)}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                  const next = AGE_STAGES[(k + (e.key === "ArrowRight" ? 1 : n - 1)) % n]!;
                  setActive(next.key);
                  document.getElementById(`${id}-tab-${next.key}`)?.focus();
                }}
                className={cn(
                  "group relative flex shrink-0 items-center gap-3 rounded-full py-1.5 pl-1.5 pr-5 text-left transition md:flex-col md:gap-3 md:rounded-none md:p-0 md:text-center",
                  on ? "bg-cr-deep text-white md:bg-transparent md:text-cr-deep" : "bg-white text-cr-deep ring-1 ring-cr-line md:bg-transparent md:ring-0",
                )}
              >
                <span
                  className={cn(
                    "relative z-[1] flex size-11 items-center justify-center rounded-full text-[13px] font-bold tabular-nums transition md:size-[58px] md:text-[15px]",
                    on ? "bg-cr-coral text-cr-deep md:scale-110 md:shadow-cr-lg" : past ? "bg-cr-coral-soft text-cr-coral-ink md:ring-4 md:ring-cr-shell" : "bg-cr-sky text-cr-deep group-hover:bg-cr-sky-2 md:ring-4 md:ring-cr-shell",
                  )}
                >
                  {s.age}
                </span>
                <span className="leading-tight">
                  <span className="block font-display text-[17px] font-semibold md:text-[19px]">{s.title}</span>
                  <span className={cn("block text-xs md:mt-0.5", on ? "text-white/70 md:text-cr-muted" : "text-cr-muted")}>Ages {s.age}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {AGE_STAGES.map((s) => (
        <div
          key={s.key}
          id={`${id}-panel-${s.key}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${s.key}`}
          hidden={s.key !== AGE_STAGES[i]!.key}
          className="cr-in mt-8 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]"
        >
          <div className="flex flex-col rounded-[28px] bg-cr-deep p-7 text-white">
            <span className="flex size-12 items-center justify-center rounded-full bg-cr-coral text-cr-deep">
              <ToothGlyph className="size-6" />
            </span>
            <p className="mt-6 font-display text-[28px] font-medium leading-tight">{s.title}</p>
            <p className="mt-3 leading-relaxed text-white/75">{s.teeth}</p>
          </div>
          <div className="rounded-[28px] bg-white p-7 ring-1 ring-cr-line">
            <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.16em] text-cr-sea">
              <Search aria-hidden className="size-4" /> At the check-up
            </p>
            <ul className="mt-5 space-y-3">
              {s.look.map((t) => (
                <li key={t} className="flex gap-3 leading-relaxed text-cr-text">
                  <Check aria-hidden className="mt-1 size-4 shrink-0 text-cr-coral-ink" strokeWidth={2.6} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[28px] bg-cr-sky p-7">
            <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.16em] text-cr-deep">
              <Home aria-hidden className="size-4" /> At home
            </p>
            <ul className="mt-5 space-y-3">
              {s.home.map((t) => (
                <li key={t} className="flex gap-3 leading-relaxed text-cr-text">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-cr-deep" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
