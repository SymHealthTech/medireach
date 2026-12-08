"use client";

import { useId, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";

type Area = "skin" | "hair" | "nails";

const AREA_LABEL: Record<Area, string> = { skin: "Skin", hair: "Hair and scalp", nails: "Nails" };

/** Which area a condition is about, from its words (anything else is skin). */
export function concernArea(name: string): Area {
  const n = name.toLowerCase();
  if (/nail|paronych|onycho/.test(n)) return "nails";
  if (/hair|scalp|alopecia|dandruff|bald|grey|gray|beard|eyebrow|hirsut|lice|telogen/.test(n)) return "hair";
  return "skin";
}

/**
 * Conditions sorted into skin, hair and nails, with a search box. Every
 * condition is in the page (hidden ones too), so the list stays crawlable.
 */
export function ConcernFinder({ conditions }: { conditions: string[] }) {
  const [tab, setTab] = useState<Area | "all">("all");
  const [q, setQ] = useState("");
  const id = useId();
  const items = useMemo(() => conditions.map((c) => ({ name: c, area: concernArea(c) })), [conditions]);
  const areas = (Object.keys(AREA_LABEL) as Area[]).filter((a) => items.some((i) => i.area === a));
  const tabs: { key: Area | "all"; label: string; count: number }[] = [
    { key: "all", label: "All", count: items.length },
    ...(areas.length > 1 ? areas.map((a) => ({ key: a, label: AREA_LABEL[a], count: items.filter((i) => i.area === a).length })) : []),
  ];
  const needle = q.trim().toLowerCase();
  const shown = (i: { name: string; area: Area }) => (tab === "all" || i.area === tab) && (!needle || i.name.toLowerCase().includes(needle));
  const count = items.filter(shown).length;

  return (
    <div className="min-w-0">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {tabs.length > 1 && (
          <div role="group" aria-label="Show conditions of" className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                aria-pressed={tab === t.key}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition",
                  tab === t.key ? "bg-lm-ink text-white" : "bg-white text-lm-ink ring-1 ring-lm-line hover:ring-lm-iris/40",
                )}
              >
                {t.label}
                <span className={cn("rounded-full px-1.5 text-xs tabular-nums", tab === t.key ? "bg-white/15" : "bg-lm-lilac text-lm-iris")}>{t.count}</span>
              </button>
            ))}
          </div>
        )}
        <label htmlFor={`${id}-q`} className="relative block sm:ml-auto sm:w-60">
          <span className="sr-only">Search conditions</span>
          <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-lm-muted" />
          <input
            id={`${id}-q`}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search, e.g. acne"
            className="h-11 w-full rounded-full bg-white pl-10 pr-10 text-[15px] text-lm-ink ring-1 ring-lm-line placeholder:text-lm-muted/70 focus:outline-none focus:ring-2 focus:ring-lm-iris"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Clear the search" className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-lm-muted hover:bg-lm-lilac">
              <X aria-hidden className="size-4" />
            </button>
          )}
        </label>
      </div>

      <ul key={`${tab}-${needle}`} className="mt-6 flex flex-wrap gap-2.5" aria-live="polite">
        {items.map((it, i) =>
          shown(it) ? (
            <li
              key={it.name}
              className="lm-pop inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-[15px] font-semibold text-lm-ink shadow-lm ring-1 ring-lm-line"
              style={{ ["--lm-delay" as string]: `${Math.min(i, 14) * 25}ms` }}
            >
              <span aria-hidden className={cn("size-2 rounded-full", it.area === "hair" ? "bg-lm-iris" : it.area === "nails" ? "bg-lm-ink" : "bg-lm-peach")} />
              {it.name}
            </li>
          ) : (
            <li key={it.name} hidden>
              {it.name}
            </li>
          ),
        )}
      </ul>
      {count === 0 && (
        <p className="mt-2 rounded-2xl bg-lm-peach-soft px-5 py-4 text-[15px] text-lm-ink">
          Nothing matches{q ? ` “${q}”` : ""}. Not every condition is listed: call or message the clinic and ask.
        </p>
      )}
    </div>
  );
}
