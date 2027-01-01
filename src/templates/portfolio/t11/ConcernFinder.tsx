"use client";

import { useId, useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { AREA_LABEL, type DentalArea } from "@/templates/shared/dental";

/**
 * Mint concerns: every concern the dentist lists, grouped by where it sits
 * (teeth, gums, bite, mouth), with a search box and a filter by place. Items
 * that do not match are hidden, not removed, so the page holds them all.
 */
export function ConcernFinder({ areas, phone }: { areas: { area: DentalArea; items: string[] }[]; phone?: string }) {
  const [q, setQ] = useState("");
  const [only, setOnly] = useState<DentalArea | "all">("all");
  const id = useId();
  const needle = q.trim().toLowerCase();
  const match = (c: string) => !needle || c.toLowerCase().includes(needle);
  const shown = areas.map((a) => ({ ...a, hits: a.items.filter(match), on: only === "all" || only === a.area }));
  const total = shown.reduce((n, a) => n + (a.on ? a.hits.length : 0), 0);

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label htmlFor={`${id}-q`} className="relative block flex-1">
          <span className="sr-only">Search concerns</span>
          <Search aria-hidden className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-mn-leaf" />
          <input
            id={`${id}-q`}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Type a concern, like “gums” or “gap”"
            className="h-14 w-full rounded-full bg-white pl-13 pr-12 text-[16px] text-mn-ink shadow-mn ring-1 ring-mn-line outline-none transition placeholder:text-mn-muted/80 [&::-webkit-search-cancel-button]:appearance-none focus:ring-2 focus:ring-mn-leaf"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-mn-ice text-mn-ink">
              <X aria-hidden className="size-4" />
            </button>
          )}
        </label>
        <div role="group" aria-label="Where it is" className="mn-scroll -mx-4 flex gap-2 overflow-x-auto p-1 px-4 sm:-mx-1 sm:px-1">
          {(["all", ...areas.map((a) => a.area)] as const).map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={only === a}
              onClick={() => setOnly(a)}
              className={cn("min-h-11 shrink-0 rounded-full px-5 text-sm font-bold transition", only === a ? "bg-mn-ink text-white" : "bg-white text-mn-ink ring-1 ring-mn-line hover:ring-mn-leaf")}
            >
              {a === "all" ? "All" : AREA_LABEL[a].title}
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="mt-4 text-sm text-mn-muted">
        {total === 1 ? "1 concern" : `${total} concerns`}
        {needle ? ` matching “${q.trim()}”` : ""}
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {shown.map((a) => (
          <section key={a.area} hidden={!a.on || !a.hits.length} aria-label={AREA_LABEL[a.area].title} className="mn-in rounded-[28px] bg-white p-6 ring-1 ring-mn-line sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-[22px] font-extrabold tracking-[-0.02em] text-mn-ink">{AREA_LABEL[a.area].title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-mn-muted">{AREA_LABEL[a.area].text}</p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-mn-mint-soft text-sm font-extrabold tabular-nums text-mn-leaf">{a.hits.length}</span>
            </div>
            <ul className="mt-5 flex flex-wrap gap-2">
              {a.items.map((c) => (
                <li key={c} hidden={!match(c)} className="rounded-full bg-mn-ice px-4 py-2 text-[15px] font-semibold text-mn-ink ring-1 ring-mn-line">
                  {c}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {total === 0 && (
        <div className="mn-in mt-2 rounded-[28px] bg-white p-7 text-center ring-1 ring-mn-line">
          <p className="text-lg font-bold text-mn-ink">Not in the list?</p>
          <p className="mt-1 text-mn-muted">Many more problems are seen at the clinic. Ask when you call or book.</p>
          {phone && (
            <a href={`tel:+${phone}`} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-mn-ink px-5 text-sm font-bold text-white">
              Call the clinic
            </a>
          )}
        </div>
      )}
    </div>
  );
}
