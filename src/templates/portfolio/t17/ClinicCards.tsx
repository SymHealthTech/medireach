"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ClipboardList, IndianRupee, Map as MapIcon, MapPin, Navigation, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { DAY_SHORT, formatSlots, nowInIndia, slotsForDay, WEEK_ORDER } from "@/lib/timings";
import { status, TYPE_LABEL } from "@/templates/portfolio/t2/ClinicsSection";
import type { PublicClinic } from "@/templates/types";

/**
 * Sepia clinics: one page of the register per clinic, side by side on wide
 * screens: a double-ruled paper card with the clinic's name in serif, a
 * stamp saying whether it is open now, the address, phone, fee and note,
 * and its week with dotted leaders, today picked out in teal. "Now" is
 * worked out after the page loads, so the server and the browser agree.
 * The map loads only when asked for.
 */
export function ClinicCards({ clinics }: { clinics: PublicClinic[] }) {
  const [now, setNow] = useState<{ day: number; minutes: number } | null>(null);
  const [maps, setMaps] = useState<Record<string, boolean>>({});
  useEffect(() => setNow(nowInIndia()), []);

  return (
    <ul className={cn("grid grid-cols-[minmax(0,1fr)] gap-6", clinics.length > 1 && "lg:grid-cols-2")}>
      {clinics.map((c, i) => {
        const st = now ? status(c.timings, now) : null;
        return (
          <li key={c.id} className="flex min-w-0 flex-col rounded-[6px] border-[3px] border-double border-se-line bg-se-paper p-6 shadow-se sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <span className="font-display text-[15px] italic text-se-sepia">
                No. {i + 1} · {TYPE_LABEL[c.type]}
              </span>
              {st && (
                <span className={cn("inline-flex -rotate-2 items-center gap-2 rounded-[4px] border-2 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em]", st.open ? "border-se-teal text-se-teal" : "border-se-muted/50 text-se-muted")}>
                  {st.open ? "Open now" : "Closed now"}
                  <span className="font-semibold normal-case tracking-normal">· {st.text}</span>
                </span>
              )}
            </div>
            <h3 className="mt-3 font-display text-[28px]/[1.12] font-semibold tracking-[-0.015em] text-se-ink">{c.name}</h3>
            <p className="mt-1 text-[13px] font-bold uppercase tracking-[0.16em] text-se-teal">{c.area.name}</p>
            <hr className="my-5 border-se-line" />
            <ul className="space-y-3 text-[15px]">
              <li className="flex gap-3">
                <MapPin aria-hidden className="mt-0.5 size-[18px] shrink-0 text-se-sepia" />
                <address className="not-italic text-se-text/85">{c.fullAddress}</address>
              </li>
              {c.phone && (
                <li className="flex items-center gap-3">
                  <Phone aria-hidden className="size-[18px] shrink-0 text-se-sepia" />
                  <a href={`tel:+${c.phone}`} className="font-semibold text-se-ink hover:underline">
                    {formatPhone(c.phone)}
                  </a>
                </li>
              )}
              {typeof c.fee === "number" && (
                <li className="flex items-center gap-3 text-se-text/85">
                  <IndianRupee aria-hidden className="size-[18px] shrink-0 text-se-sepia" />
                  Consultation fee <strong className="font-bold text-se-ink">₹{c.fee.toLocaleString("en-IN")}</strong>
                </li>
              )}
              {c.appointmentNote && (
                <li className="flex gap-3 text-se-text/85">
                  <ClipboardList aria-hidden className="mt-0.5 size-[18px] shrink-0 text-se-sepia" />
                  {c.appointmentNote}
                </li>
              )}
            </ul>

            {c.timings.length > 0 && (
              <div className="mt-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-se-teal">The week</p>
                <ul className="mt-2">
                  {WEEK_ORDER.map((day) => {
                    const slots = slotsForDay(c.timings, day);
                    const today = now?.day === day;
                    return (
                      <li key={day} className={cn("flex items-baseline gap-3 py-1.5 text-[14px]", today && "-mx-2 rounded-md bg-se-teal-soft px-2")}>
                        <span className={cn("w-[74px] shrink-0 font-bold", slots.length ? "text-se-ink" : "text-se-muted")}>
                          {DAY_SHORT[day]}
                          {today && <span className="ml-1.5 text-[10px] uppercase tracking-[0.1em] text-se-teal">Today</span>}
                        </span>
                        <span aria-hidden className="se-leader h-2 min-w-4 flex-1 text-se-line" />
                        <span className={cn("text-right tabular-nums", slots.length ? "font-semibold text-se-text" : "text-se-muted")}>{slots.length ? formatSlots(slots) : "Closed"}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="mt-auto flex flex-wrap gap-2 pt-6">
              <a href={c.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-se-teal px-5 text-sm font-bold text-white transition hover:bg-se-ink">
                <Navigation aria-hidden className="size-4" /> Directions
              </a>
              {c.mapEmbedUrl && !maps[c.id] && (
                <button type="button" onClick={() => setMaps((m) => ({ ...m, [c.id]: true }))} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-se-paper px-5 text-sm font-semibold text-se-ink ring-1 ring-se-line transition hover:ring-se-teal">
                  <MapIcon aria-hidden className="size-4" /> Show map
                </button>
              )}
              {c.site && (
                <a href={c.site.url} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-se-teal hover:underline">
                  {c.site.name} website <ArrowUpRight aria-hidden className="size-4" />
                </a>
              )}
            </div>
            {maps[c.id] && c.mapEmbedUrl && <iframe title={`Map showing ${c.name}`} src={c.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-5 block h-56 w-full rounded-md border-0" />}
          </li>
        );
      })}
    </ul>
  );
}
