"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export interface CareGroup {
  key: string;
  label: string;
  items: { name: string; text: string }[];
}

/**
 * Treatments by kind: "All" and a tab for each kind (consultations,
 * Panchakarma, therapies…), with a numbered card for each treatment. Every
 * card stays in the page; a filter only hides the others.
 */
export function CareTabs({ groups }: { groups: CareGroup[] }) {
  const [active, setActive] = useState("all");
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  let n = 0;
  return (
    <div>
      {groups.length > 1 && (
        <div className="nm-scroll -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Show treatments">
          {[{ key: "all", label: "All", count: total }, ...groups.map((g) => ({ key: g.key, label: g.label, count: g.items.length }))].map((t) => (
            <button
              key={t.key}
              type="button"
              aria-pressed={active === t.key}
              onClick={() => setActive(t.key)}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-semibold transition",
                active === t.key ? "bg-nm-forest text-white" : "bg-nm-paper text-nm-forest ring-1 ring-nm-line hover:ring-nm-moss",
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] tabular-nums", active === t.key ? "bg-white/15" : "bg-nm-sage-soft")}>{t.count}</span>
            </button>
          ))}
        </div>
      )}
      <div className="mt-8 space-y-12">
        {groups.map((g) => (
          <section key={g.key} hidden={active !== "all" && active !== g.key} aria-label={g.label} className="nm-in">
            <h3 className="flex items-center gap-4 font-display text-[24px] font-semibold text-nm-forest">
              {g.label}
              <span aria-hidden className="h-px flex-1 bg-nm-line" />
            </h3>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((s) => {
                n += 1;
                return (
                  <li key={s.name} className="group relative overflow-hidden rounded-[24px] bg-nm-paper p-6 ring-1 ring-nm-line transition hover:bg-white hover:shadow-nm sm:p-7">
                    <span aria-hidden className="font-display text-[15px] italic text-nm-gold-ink">{String(n).padStart(2, "0")}</span>
                    <h4 className="mt-3 font-display text-[21px]/[1.2] font-semibold text-nm-forest">{s.name}</h4>
                    {s.text && <p className="mt-2 text-[15px] leading-relaxed text-nm-muted">{s.text}</p>}
                    <span aria-hidden className="absolute inset-x-6 bottom-0 h-[2px] origin-left scale-x-0 bg-nm-gold transition-transform duration-500 group-hover:scale-x-100 sm:inset-x-7" />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
