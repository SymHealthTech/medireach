"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ClipboardList, IndianRupee, Map as MapIcon, MapPin, Navigation, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { DAY_SHORT, formatSlots, nowInIndia, slotsForDay, WEEK_ORDER } from "@/lib/timings";
import { status, TYPE_LABEL } from "@/templates/portfolio/t2/ClinicsSection";
import type { PublicClinic } from "@/templates/types";

/**
 * Zest clinics: a card per clinic, side by side. Each has its details, the
 * hours for today in large type (once the browser knows the day) and the
 * week as a row of days, today in lime. The map loads only when asked for,
 * so the page stays light.
 */
export function ClinicCards({ clinics }: { clinics: PublicClinic[] }) {
  const [now, setNow] = useState<{ day: number; minutes: number } | null>(null);
  const [maps, setMaps] = useState<Record<string, boolean>>({});
  useEffect(() => setNow(nowInIndia()), []);
  const many = clinics.length > 1;

  return (
    <div className={cn("grid gap-5", many && "lg:grid-cols-2")}>
      {clinics.map((c, i) => {
        const st = now ? status(c.timings, now) : null;
        const today = now ? slotsForDay(c.timings, now.day) : null;
        return (
          <article key={c.id} className="flex min-w-0 flex-col overflow-hidden rounded-[28px] bg-white ring-1 ring-zs-line">
            <div className="flex flex-col p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-full bg-zs-ink text-xs font-bold tabular-nums text-zs-lime">{String(i + 1).padStart(2, "0")}</span>
                <span className="rounded-full bg-zs-chalk px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-zs-muted">{TYPE_LABEL[c.type]}</span>
                {st && (
                  <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", st.open ? "bg-zs-lime-soft text-zs-leaf" : "bg-zs-chalk text-zs-muted")}>
                    <span className={cn("size-1.5 rounded-full", st.open ? "bg-zs-leaf" : "bg-zs-muted/50")} />
                    {st.open ? "Open now" : "Closed now"}
                    <span className="font-normal">· {st.text}</span>
                  </span>
                )}
              </div>
              <h3 className="mt-5 text-[26px]/[1.15] font-extrabold tracking-[-0.02em] text-zs-ink">{c.name}</h3>
              <ul className="mt-4 space-y-3 text-[15px]">
                <li className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 size-[18px] shrink-0 text-zs-leaf" />
                  <address className="not-italic text-zs-text/85">{c.fullAddress}</address>
                </li>
                {c.phone && (
                  <li className="flex items-center gap-3">
                    <Phone aria-hidden className="size-[18px] shrink-0 text-zs-leaf" />
                    <a href={`tel:+${c.phone}`} className="font-semibold text-zs-ink hover:underline">
                      {formatPhone(c.phone)}
                    </a>
                  </li>
                )}
                {typeof c.fee === "number" && (
                  <li className="flex items-center gap-3 text-zs-text/85">
                    <IndianRupee aria-hidden className="size-[18px] shrink-0 text-zs-leaf" />
                    Consultation fee <strong className="font-bold text-zs-ink">₹{c.fee.toLocaleString("en-IN")}</strong>
                  </li>
                )}
                {c.appointmentNote && (
                  <li className="flex gap-3 text-zs-text/85">
                    <ClipboardList aria-hidden className="mt-0.5 size-[18px] shrink-0 text-zs-leaf" />
                    {c.appointmentNote}
                  </li>
                )}
              </ul>
            </div>

            {/* Today, then the week */}
            <div className="mt-auto border-t border-zs-line bg-zs-chalk p-6 sm:p-8">
              {today && (
                <p className="mb-5">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-zs-muted">Today</span>
                  <span className={cn("mt-1 block text-[24px] font-extrabold tracking-[-0.02em]", today.length ? "text-zs-ink" : "text-zs-muted")}>{today.length ? formatSlots(today) : "Closed today"}</span>
                </p>
              )}
              <ul className={cn("grid grid-cols-1 gap-1.5", !many && "sm:grid-cols-7 sm:gap-2")} aria-label={`Weekly timings, ${c.name}`}>
                {WEEK_ORDER.map((day) => {
                  const slots = slotsForDay(c.timings, day);
                  const isToday = now?.day === day;
                  return (
                    <li
                      key={day}
                      aria-current={isToday ? "date" : undefined}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-[14px] px-3 py-2",
                        !many && "sm:flex-col sm:items-stretch sm:justify-start sm:gap-1 sm:px-2 sm:py-3 sm:text-center",
                        isToday ? "bg-zs-lime" : slots.length ? "bg-white ring-1 ring-zs-line" : "border border-dashed border-zs-line",
                      )}
                    >
                      <span className={cn("text-sm font-bold", slots.length || isToday ? "text-zs-ink" : "text-zs-muted")}>
                        {DAY_SHORT[day]}
                        {isToday && <span className="sr-only"> (today)</span>}
                      </span>
                      <span className={cn("text-right text-[13px] leading-snug", !many && "sm:text-center sm:text-[12px]", slots.length ? "text-zs-text/80" : "text-zs-muted/80")}>
                        {slots.length
                          ? formatSlots(slots)
                              .split(", ")
                              .map((s) => (
                                <span key={s} className={cn("ml-3 inline-block whitespace-nowrap", !many && "sm:ml-0 sm:block")}>
                                  {s}
                                </span>
                              ))
                          : "Closed"}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {maps[c.id] && c.mapEmbedUrl && (
                <iframe title={`Map showing ${c.name}`} src={c.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-5 block h-56 w-full rounded-2xl border-0" />
              )}
              <div className="mt-6 flex flex-wrap gap-2">
                <a href={c.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-zs-ink px-5 text-sm font-bold text-zs-lime transition hover:bg-zs-ink-2">
                  <Navigation aria-hidden className="size-4" /> Directions
                </a>
                {c.mapEmbedUrl && !maps[c.id] && (
                  <button
                    type="button"
                    onClick={() => setMaps((m) => ({ ...m, [c.id]: true }))}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-zs-ink ring-1 ring-zs-line transition hover:ring-zs-ink/40"
                  >
                    <MapIcon aria-hidden className="size-4" /> Show map
                  </button>
                )}
                {c.phone && (
                  <a href={`tel:+${c.phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-zs-ink ring-1 ring-zs-line transition hover:ring-zs-ink/40">
                    <Phone aria-hidden className="size-4" /> Call
                  </a>
                )}
                {c.site && (
                  <a href={c.site.url} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-zs-leaf hover:underline">
                    {c.site.name} website <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
