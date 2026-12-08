"use client";

import { useId, useState } from "react";
import { Baby, LayoutGrid, Layers, Plus, Puzzle, Ruler, Scissors, ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import type { CareGroup } from "@/templates/shared/dental";

const ICONS: Record<CareGroup | "all", typeof ShieldCheck> = {
  all: LayoutGrid,
  check: ShieldCheck,
  repair: Layers,
  replace: Puzzle,
  align: Ruler,
  smile: Sparkles,
  kids: Baby,
  surgery: Scissors,
  other: Plus,
};

export interface CarePanel {
  key: CareGroup;
  label: string;
  items: { name: string; text: string }[];
}

/**
 * Treatments as cards, with a filter per kind (check-ups, fillings and root
 * canals, children, …) after "All". With one kind there is no filter. The
 * first card shown is lime and tall. Cards filtered out stay in the page
 * (hidden), so every treatment is in the HTML.
 */
export function CareTabs({ groups }: { groups: CarePanel[] }) {
  const [active, setActive] = useState<CareGroup | "all">("all");
  const id = useId();
  const many = groups.length > 1;
  const tabs: { key: CareGroup | "all"; label: string; count: number }[] = [
    { key: "all", label: "All", count: groups.reduce((n, g) => n + g.items.length, 0) },
    ...groups.map((g) => ({ key: g.key, label: g.label, count: g.items.length })),
  ];
  const cards = groups.flatMap((g) => g.items.map((it) => ({ ...it, group: g.key, groupLabel: g.label })));
  const shown = (g: CareGroup) => active === "all" || active === g;
  let k = -1;

  return (
    <div>
      {many && (
        <div role="tablist" aria-label="Kinds of treatment" className="zs-tabs -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {tabs.map((t, i) => {
            const Icon = ICONS[t.key];
            const on = active === t.key;
            return (
              <button
                key={t.key}
                id={`${id}-tab-${t.key}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`${id}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(t.key)}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                  const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]!;
                  setActive(next.key);
                  document.getElementById(`${id}-tab-${next.key}`)?.focus();
                }}
                className={cn(
                  "flex min-h-12 shrink-0 items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-bold transition",
                  on ? "bg-zs-ink text-white" : "bg-white text-zs-ink ring-1 ring-zs-line hover:ring-zs-ink/40",
                )}
              >
                <span className={cn("flex size-9 items-center justify-center rounded-full", on ? "bg-zs-lime text-zs-ink" : "bg-zs-chalk text-zs-leaf")}>
                  <Icon aria-hidden className="size-4" />
                </span>
                {t.label}
                <span className={cn("text-xs tabular-nums", on ? "text-white/55" : "text-zs-muted")}>{t.count}</span>
              </button>
            );
          })}
        </div>
      )}
      <div
        id={`${id}-panel`}
        {...(many ? { role: "tabpanel", "aria-labelledby": `${id}-tab-${active}` } : {})}
        className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-3", many && "mt-6")}
      >
        {cards.map((it) => {
          const on = shown(it.group);
          if (on) k++;
          const lead = on && k === 0;
          return (
            <article
              key={`${active}-${it.name}`}
              hidden={!on}
              className={cn(
                "zs-pop flex flex-col rounded-[24px] p-6",
                lead ? "bg-zs-lime text-zs-ink sm:col-span-2 lg:col-span-1 lg:row-span-2 lg:p-8" : "bg-white ring-1 ring-zs-line",
              )}
              style={{ ["--zs-delay" as string]: `${Math.max(0, k) * 50}ms` }}
            >
              <span className={cn("flex items-center gap-2 text-xs font-bold", lead ? "text-zs-ink/65" : "text-zs-leaf")}>
                <span className="tabular-nums">{String(Math.max(0, k) + 1).padStart(2, "0")}</span>
                {many && active === "all" && (
                  <>
                    <span aria-hidden className="size-1 rounded-full bg-current opacity-50" />
                    <span className="truncate">{it.groupLabel}</span>
                  </>
                )}
              </span>
              <h3 className={cn("mt-3 font-extrabold tracking-[-0.02em] text-zs-ink", lead ? "text-[26px]/[1.15] lg:text-[30px]/[1.1]" : "text-[19px]/[1.25]")}>{it.name}</h3>
              <p className={cn("mt-3 leading-relaxed", lead ? "text-[16px] text-zs-ink/75 lg:text-[17px]" : "text-[15px] text-zs-muted")}>{it.text}</p>
              {lead && (
                <span className="mt-auto block pt-6">
                  <a href="#appointment" className="inline-flex w-fit items-center gap-2 rounded-full bg-zs-ink px-5 py-2.5 text-sm font-bold text-zs-lime transition hover:bg-zs-ink-2">
                    Ask about this
                  </a>
                </span>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
