"use client";

import { useId, useState } from "react";
import { ArrowRight, CalendarDays } from "lucide-react";
import { cn } from "@/lib/cn";
import { CARE_JOURNEY, CARE_LABEL, careGroup } from "@/templates/shared/dental";

export interface Treatment {
  name: string;
  text: string;
}

/**
 * Treatments as a guide: the list on the left (a row of chips on phones), and
 * for the chosen one what it involves, how many visits it usually takes and
 * its steps on a line. Steps and visits come from the kind of treatment
 * (general wording; the plan is set at the check-up). Every panel is in the
 * page, hidden ones too. With one treatment there is no list.
 */
export function TreatmentGuide({ items }: { items: Treatment[] }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const many = items.length > 1;

  return (
    <div className={cn("grid gap-6", many && "lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-10")}>
      {many && (
        <div role="tablist" aria-label="Treatments" aria-orientation="vertical" className="cr-scroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-cr-line lg:px-0">
          {items.map((t, i) => {
            const on = i === active;
            return (
              <button
                key={t.name}
                id={`${id}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`${id}-panel-${i}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"];
                  if (!keys.includes(e.key)) return;
                  e.preventDefault();
                  const next = (i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : items.length - 1)) % items.length;
                  setActive(next);
                  document.getElementById(`${id}-tab-${next}`)?.focus();
                }}
                className={cn(
                  "group flex shrink-0 items-center gap-4 rounded-full px-4 py-2.5 text-left text-sm font-semibold transition lg:rounded-none lg:border-b lg:border-cr-line lg:px-1 lg:py-4 lg:text-[17px]",
                  on ? "bg-cr-deep text-white lg:bg-transparent lg:text-cr-deep" : "bg-white text-cr-deep ring-1 ring-cr-line lg:bg-transparent lg:text-cr-muted lg:ring-0 lg:hover:text-cr-deep",
                )}
              >
                <span aria-hidden className={cn("hidden w-7 text-xs font-bold tabular-nums lg:block", on ? "text-cr-coral-ink" : "text-cr-muted/70")}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={cn("whitespace-nowrap lg:flex-1 lg:whitespace-normal", on && "lg:font-display lg:text-[22px] lg:font-medium")}>{t.name}</span>
                <ArrowRight aria-hidden className={cn("hidden size-4 shrink-0 transition lg:block", on ? "translate-x-0 text-cr-coral-ink opacity-100" : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-60")} />
              </button>
            );
          })}
        </div>
      )}

      <div>
        {items.map((t, i) => {
          const g = careGroup(t.name);
          const j = CARE_JOURNEY[g];
          return (
            <article
              key={t.name}
              id={`${id}-panel-${i}`}
              {...(many ? { role: "tabpanel", "aria-labelledby": `${id}-tab-${i}` } : {})}
              hidden={i !== active}
              className="cr-in rounded-[32px] bg-white p-6 ring-1 ring-cr-line sm:p-9 lg:sticky lg:top-28"
            >
              <p className="inline-flex rounded-full bg-cr-sky px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-cr-deep">{CARE_LABEL[g]}</p>
              <h3 className="mt-4 font-display text-[30px]/[1.12] font-medium tracking-[-0.01em] text-cr-deep sm:text-[36px]/[1.08]">{t.name}</h3>
              <p className="mt-4 text-[17px] leading-relaxed text-cr-text/85">{t.text}</p>
              <p className="mt-6 flex items-center gap-3 rounded-2xl bg-cr-shell px-4 py-3 text-[15px] text-cr-text">
                <CalendarDays aria-hidden className="size-5 shrink-0 text-cr-coral-ink" />
                <span>
                  <span className="font-bold text-cr-deep">{j.visits}</span>
                  <span className="text-cr-muted"> · decided with you at the check-up</span>
                </span>
              </p>
              <p className="mt-8 text-[12px] font-bold uppercase tracking-[0.16em] text-cr-sea">How it usually goes</p>
              <ol className="relative mt-5 space-y-5">
                <span aria-hidden className="absolute bottom-3 left-[15px] top-3 w-0.5 bg-cr-sky" />
                {j.steps.map((s, k) => (
                  <li key={s} className="cr-in relative flex items-start gap-4" style={{ ["--cr-delay" as string]: `${120 + k * 90}ms` }}>
                    <span aria-hidden className={cn("relative z-[1] flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold", k === 0 ? "bg-cr-coral text-cr-deep" : "bg-cr-deep text-white")}>
                      {k + 1}
                    </span>
                    <span className="pt-1 leading-relaxed text-cr-text">{s}</span>
                  </li>
                ))}
              </ol>
              <a href="#appointment" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-cr-deep px-6 text-sm font-bold text-white transition hover:bg-cr-deep-2">
                Ask about this <ArrowRight aria-hidden className="size-4" />
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
