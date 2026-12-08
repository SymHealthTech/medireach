"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { concernArea, SKIN_AREA_LABEL, type SkinArea } from "@/templates/shared/skin-concerns";

const DOT: Record<SkinArea, string> = { skin: "bg-bs-rose", hair: "bg-bs-gold", nails: "bg-bs-wine" };

/**
 * Blush's concern index: the doctor's conditions in A–Z order under large
 * serif letters, like the index of a book, with a filter for skin, hair and
 * nails. Every condition stays in the page (filtered ones hidden), so the
 * list is crawlable.
 */
export function ConcernIndex({ conditions }: { conditions: string[] }) {
  const [area, setArea] = useState<SkinArea | "all">("all");
  const groups = useMemo(() => {
    const items = [...conditions]
      .map((c) => ({ name: c, area: concernArea(c) }))
      .sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
    const map = new Map<string, typeof items>();
    for (const it of items) {
      const letter = /^[a-z]/i.test(it.name) ? it.name[0]!.toUpperCase() : "#";
      map.set(letter, [...(map.get(letter) ?? []), it]);
    }
    return [...map.entries()];
  }, [conditions]);
  const all = groups.flatMap(([, items]) => items);
  const areas = (Object.keys(SKIN_AREA_LABEL) as SkinArea[]).filter((a) => all.some((i) => i.area === a));
  const shown = (a: SkinArea) => area === "all" || a === area;

  return (
    <div className="min-w-0">
      {areas.length > 1 && (
        <div role="group" aria-label="Show conditions of" className="flex flex-wrap gap-2">
          {(["all", ...areas] as const).map((a) => {
            const count = a === "all" ? all.length : all.filter((i) => i.area === a).length;
            return (
              <button
                key={a}
                type="button"
                onClick={() => setArea(a)}
                aria-pressed={area === a}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition",
                  area === a ? "border-bs-wine bg-bs-wine text-white" : "border-bs-line bg-white text-bs-wine hover:border-bs-rose/50",
                )}
              >
                {a !== "all" && <span aria-hidden className={cn("size-2 rounded-full", DOT[a], area === a && a === "nails" && "bg-white")} />}
                {a === "all" ? "All concerns" : SKIN_AREA_LABEL[a]}
                <span className={cn("text-xs tabular-nums", area === a ? "text-white/70" : "text-bs-muted")}>{count}</span>
              </button>
            );
          })}
        </div>
      )}

      <div key={area} className="mt-8 columns-2 gap-5 sm:gap-10 xl:columns-3" aria-live="polite">
        {groups.map(([letter, items], gi) => {
          const visible = items.some((i) => shown(i.area));
          return (
            <section key={letter} hidden={!visible} aria-label={letter} className="bs-pop mb-5 break-inside-avoid sm:mb-6" style={{ ["--bs-delay" as string]: `${Math.min(gi, 10) * 35}ms` }}>
              <p aria-hidden className="flex items-center gap-3 font-display text-[26px] font-medium italic leading-none text-bs-rose sm:text-[34px]">
                {letter}
                <span className="h-px flex-1 bg-bs-line" />
              </p>
              <ul className="mt-3 space-y-1.5">
                {items.map((it) => (
                  <li key={it.name} hidden={!shown(it.area)} className="flex items-baseline gap-2 text-[14px] font-semibold text-bs-wine sm:gap-2.5 sm:text-[16px]">
                    <span aria-hidden className={cn("size-1.5 shrink-0 translate-y-[-2px] rounded-full", DOT[it.area])} />
                    {it.name}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {areas.length > 1 && (
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold text-bs-muted">
          {areas.map((a) => (
            <span key={a} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={cn("size-1.5 rounded-full", DOT[a])} /> {SKIN_AREA_LABEL[a]}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
