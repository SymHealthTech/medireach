"use client";

import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { cn } from "@/lib/cn";

export interface TreatmentGroup {
  key: string;
  label: string;
  items: { name: string; text?: string }[];
}

/**
 * Chandan treatments as an index: every treatment in a numbered list under
 * its kind (consultations first). On wide screens the one you pick opens in
 * a card beside the list; on phones it opens in place. Every description is
 * in the page from the start.
 */
export function TreatmentIndex({ groups }: { groups: TreatmentGroup[] }) {
  const all = groups.flatMap((g) => g.items.map((it) => ({ ...it, group: g.label })));
  const [active, setActive] = useState(0);
  const sel = all[active];
  let n = -1;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
      <div className="space-y-10">
        {groups.map((g) => (
          <section key={g.key} aria-label={g.label}>
            <h3 className="flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.18em] text-cd-clay">
              {g.label}
              <span className="rounded-full bg-cd-clay-soft px-2 py-0.5 text-[11px] tabular-nums text-cd-clay">{g.items.length}</span>
              <span aria-hidden className="h-px flex-1 bg-cd-line" />
            </h3>
            <ul className="mt-3">
              {g.items.map((it) => {
                n += 1;
                const i = n;
                const on = i === active;
                return (
                  <li key={it.name} className="border-b border-cd-line">
                    <button
                      type="button"
                      onClick={() => setActive(i)}
                      aria-expanded={on}
                      className={cn("group flex min-h-[64px] w-full items-center gap-4 py-3 text-left transition", on ? "text-cd-deep" : "text-cd-text/80 hover:text-cd-deep")}
                    >
                      <span className={cn("w-8 shrink-0 font-display text-[15px] tabular-nums transition", on ? "text-cd-clay" : "text-cd-muted")}>{String(i + 1).padStart(2, "0")}</span>
                      <span className="flex-1 font-display text-[21px]/[1.2] font-semibold sm:text-[23px]">{it.name}</span>
                      <span
                        aria-hidden
                        className={cn("flex size-9 shrink-0 items-center justify-center rounded-full transition", on ? "bg-cd-turmeric text-cd-deep lg:-rotate-45" : "bg-cd-sand text-cd-olive group-hover:bg-cd-leaf-soft")}
                      >
                        <span className="lg:hidden">
                          <Plus className={cn("size-4 transition", on && "rotate-45")} />
                        </span>
                        <ArrowRight className="hidden size-4 lg:block" />
                      </span>
                    </button>
                    {it.text && (
                      <div hidden={!on} className="cd-in pb-5 pl-12 pr-2 text-[16px] leading-relaxed text-cd-muted lg:!hidden">
                        {it.text}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {sel && (
        <div className="hidden lg:block">
          <div className="sticky top-28">
            <div key={active} className="cd-in relative overflow-hidden rounded-[32px] bg-cd-deep p-9 text-white shadow-cd-lg" aria-live="polite">
              <span aria-hidden className="pointer-events-none absolute -right-6 -top-10 font-display text-[200px] font-semibold leading-none text-white/[0.05] tabular-nums">
                {String(active + 1).padStart(2, "0")}
              </span>
              <p className="relative text-[12px] font-bold uppercase tracking-[0.18em] text-cd-turmeric-2">{sel.group}</p>
              <p className="relative mt-4 font-display text-[36px]/[1.1] font-semibold">{sel.name}</p>
              {sel.text && <p className="relative mt-4 text-[17px] leading-relaxed text-white/75">{sel.text}</p>}
              <p className="relative mt-6 border-t border-white/10 pt-5 text-[14px] leading-relaxed text-white/55">Whether it suits you is decided at the consultation, after an examination.</p>
              <a href="#appointment" className="relative mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-cd-turmeric px-5 text-sm font-bold text-cd-deep transition hover:bg-cd-turmeric-2">
                Ask about it <ArrowRight aria-hidden className="size-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
