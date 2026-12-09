"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ClipboardList, IndianRupee, Map as MapIcon, MapPin, Navigation, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { DAY_SHORT, formatSlots, nowInIndia, slotsForDay, WEEK_ORDER } from "@/lib/timings";
import { status, TYPE_LABEL } from "@/templates/portfolio/t2/ClinicsSection";
import type { PublicClinic } from "@/templates/types";

/**
 * Iris clinics: one card per clinic, side by side on wide screens, each
 * with an aubergine head over a calendula-to-violet line, whether it is open now, the
 * address, phone, fee and note, and its week as a list with today picked out. "Now" is worked
 * out after the page loads, so the server and the browser agree. The map
 * loads only when asked for.
 */
export function ClinicCards({ clinics }: { clinics: PublicClinic[] }) {
  const [now, setNow] = useState<{ day: number; minutes: number } | null>(null);
  const [maps, setMaps] = useState<Record<string, boolean>>({});
  useEffect(() => setNow(nowInIndia()), []);

  return (
    <ul className={cn("grid grid-cols-[minmax(0,1fr)] gap-5", clinics.length > 1 && "lg:grid-cols-2")}>
      {clinics.map((c, i) => {
        const st = now ? status(c.timings, now) : null;
        return (
          <li key={c.id} className="flex min-w-0 flex-col overflow-hidden rounded-[30px] bg-ir-paper shadow-cb ring-1 ring-ir-line">
            <div className="relative bg-ir-ink px-6 pb-6 pt-5 text-white sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-ir-calendula-2">
                  {String(i + 1).padStart(2, "0")} · {TYPE_LABEL[c.type]}
                </span>
                {st && (
                  <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold", st.open ? "bg-ir-calendula text-ir-ink" : "bg-white/10 text-white/75")}>
                    <span className={cn("size-2 rounded-full", st.open ? "animate-pulse bg-ir-ink" : "bg-white/40")} />
                    {st.open ? "Open now" : "Closed now"}
                    <span className="font-normal">· {st.text}</span>
                  </span>
                )}
              </div>
              <h3 className="mt-3 text-[25px]/[1.15] font-extrabold tracking-[-0.015em]">{c.name}</h3>
              <p className="mt-1 text-[14px] font-semibold text-white/65">{c.area.name}</p>
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-[linear-gradient(90deg,var(--color-ir-calendula),var(--color-ir-iris-2))]" />
            </div>
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <ul className="space-y-3 text-[15px]">
                <li className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 size-[18px] shrink-0 text-ir-iris" />
                  <address className="not-italic text-ir-text/85">{c.fullAddress}</address>
                </li>
                {c.phone && (
                  <li className="flex items-center gap-3">
                    <Phone aria-hidden className="size-[18px] shrink-0 text-ir-iris" />
                    <a href={`tel:+${c.phone}`} className="font-semibold text-ir-ink hover:underline">
                      {formatPhone(c.phone)}
                    </a>
                  </li>
                )}
                {typeof c.fee === "number" && (
                  <li className="flex items-center gap-3 text-ir-text/85">
                    <IndianRupee aria-hidden className="size-[18px] shrink-0 text-ir-iris" />
                    Consultation fee <strong className="font-bold text-ir-ink">₹{c.fee.toLocaleString("en-IN")}</strong>
                  </li>
                )}
                {c.appointmentNote && (
                  <li className="flex gap-3 text-ir-text/85">
                    <ClipboardList aria-hidden className="mt-0.5 size-[18px] shrink-0 text-ir-iris" />
                    {c.appointmentNote}
                  </li>
                )}
              </ul>

              {c.timings.length > 0 && (
                <div className="mt-6 rounded-[20px] bg-ir-mist p-4 sm:p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ir-iris">The week</p>
                  <ul className="mt-2 divide-y divide-ir-line/80">
                    {WEEK_ORDER.map((day) => {
                      const slots = slotsForDay(c.timings, day);
                      const today = now?.day === day;
                      return (
                        <li key={day} className={cn("flex items-center justify-between gap-4 py-2 text-[14px]", today && "-mx-2 rounded-xl bg-ir-calendula-soft px-2")}>
                          <span className={cn("flex items-center gap-2 font-bold", slots.length ? "text-ir-ink" : "text-ir-muted")}>
                            {DAY_SHORT[day]}
                            {today && <span className="rounded-full bg-ir-iris px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-white">Today</span>}
                          </span>
                          <span className={cn("text-right tabular-nums", slots.length ? "font-semibold text-ir-text" : "text-ir-muted")}>{slots.length ? formatSlots(slots) : "Closed"}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="mt-auto flex flex-wrap gap-2 pt-6">
                <a href={c.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ir-iris px-5 text-sm font-bold text-white transition hover:bg-ir-plum">
                  <Navigation aria-hidden className="size-4 text-ir-calendula-2" /> Directions
                </a>
                {c.mapEmbedUrl && !maps[c.id] && (
                  <button type="button" onClick={() => setMaps((m) => ({ ...m, [c.id]: true }))} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-ir-ink ring-1 ring-ir-line transition hover:ring-ir-iris">
                    <MapIcon aria-hidden className="size-4" /> Show map
                  </button>
                )}
                {c.site && (
                  <a href={c.site.url} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-ir-iris hover:underline">
                    {c.site.name} website <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                )}
              </div>
              {maps[c.id] && c.mapEmbedUrl && <iframe title={`Map showing ${c.name}`} src={c.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-5 block h-56 w-full rounded-2xl border-0" />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
