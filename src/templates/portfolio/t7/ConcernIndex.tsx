"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { concernArea, SKIN_AREA_LABEL, type SkinArea } from "@/templates/shared/skin-concerns";

const DOT: Record<SkinArea, string> = { skin: "bg-bs-rose", hair: "bg-bs-gold", nails: "bg-bs-wine" };

/**
 * Blush's concern list: the doctor's conditions in two or three columns, each
 * with a dot for its area, and a filter for skin, hair and nails. Every
 * condition stays in the page (filtered ones hidden), so the list is
 * crawlable.
 */
export function ConcernIndex({ conditions }: { conditions: string[] }) {
  const [area, setArea] = useState<SkinArea | "all">("all");
  const all = useMemo(
    () =>
      conditions.map((name) => ({ name, area: concernArea(name) })).sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" })),
    [conditions],
  );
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

      <ul key={area} className={cn("grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3", areas.length > 1 && "mt-6")} aria-live="polite">
        {all.map((it, i) => (
          <li
            key={it.name}
            hidden={!shown(it.area)}
            className={cn("bs-pop items-center gap-3 border-b border-bs-line py-3.5 text-[15px] font-semibold leading-snug text-bs-wine sm:text-base", shown(it.area) && "flex")}
            style={{ ["--bs-delay" as string]: `${Math.min(i, 12) * 25}ms` }}
          >
            <span aria-hidden className={cn("size-2 shrink-0 rounded-full", DOT[it.area])} />
            {it.name}
          </li>
        ))}
      </ul>

      {areas.length > 1 && (
        <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold text-bs-muted">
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
