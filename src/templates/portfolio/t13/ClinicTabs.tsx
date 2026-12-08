"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ClipboardList, IndianRupee, Map as MapIcon, MapPin, Navigation, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { DAY_SHORT, formatSlots, nowInIndia, slotsForDay, WEEK_ORDER } from "@/lib/timings";
import { status, TYPE_LABEL } from "@/templates/portfolio/t2/ClinicsSection";
import type { PublicClinic } from "@/templates/types";

/**
 * Chandan clinics: a tab for each clinic (when there are more than one).
 * Each shows its kind and whether it is open now, the address, phone, fee
 * and note, and its week as seven day tiles with today in turmeric. "Now" is
 * worked out after the page loads, so the server and the browser agree.
 * Every clinic is in the page; the map loads only when asked for.
 */
export function ClinicTabs({ clinics }: { clinics: PublicClinic[] }) {
  const [now, setNow] = useState<{ day: number; minutes: number } | null>(null);
  const [active, setActive] = useState(0);
  const [maps, setMaps] = useState<Record<string, boolean>>({});
  useEffect(() => setNow(nowInIndia()), []);

  return (
    <div>
      {clinics.length > 1 && (
        <div role="tablist" aria-label="Clinics" className="cd-scroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {clinics.map((c, i) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              id={`cd-clinic-tab-${i}`}
              aria-controls={`cd-clinic-${i}`}
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={cn("flex min-h-[56px] shrink-0 flex-col items-start justify-center rounded-2xl px-5 text-left ring-1 transition", i === active ? "bg-cd-deep text-white ring-cd-deep" : "bg-cd-paper text-cd-deep ring-cd-line hover:ring-cd-olive")}
            >
              <span className="text-[15px] font-bold">{c.area.name}</span>
              <span className={cn("text-[12px]", i === active ? "text-white/60" : "text-cd-muted")}>{c.name}</span>
            </button>
          ))}
        </div>
      )}

      {clinics.map((c, i) => {
        const st = now ? status(c.timings, now) : null;
        return (
          <div
            key={c.id}
            id={`cd-clinic-${i}`}
            role={clinics.length > 1 ? "tabpanel" : undefined}
            aria-labelledby={clinics.length > 1 ? `cd-clinic-tab-${i}` : undefined}
            hidden={i !== active}
            className={cn("cd-in grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[32px] bg-cd-paper shadow-cd ring-1 ring-cd-line lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]", clinics.length > 1 && "mt-5")}
          >
            <div className="p-6 sm:p-9">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-cd-leaf-soft px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-cd-olive">{TYPE_LABEL[c.type]}</span>
                {st && (
                  <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold", st.open ? "bg-cd-turmeric text-cd-deep" : "bg-cd-sand text-cd-muted")}>
                    <span className={cn("size-2 rounded-full", st.open ? "cd-pulse bg-cd-deep" : "bg-cd-muted/50")} />
                    {st.open ? "Open now" : "Closed now"}
                    <span className="font-normal">· {st.text}</span>
                  </span>
                )}
              </div>
              <h3 className="mt-4 font-display text-[28px]/[1.15] font-semibold text-cd-deep">{c.name}</h3>
              <ul className="mt-5 space-y-3 text-[15px]">
                <li className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 size-[18px] shrink-0 text-cd-clay" />
                  <address className="not-italic text-cd-text/85">{c.fullAddress}</address>
                </li>
                {c.phone && (
                  <li className="flex items-center gap-3">
                    <Phone aria-hidden className="size-[18px] shrink-0 text-cd-clay" />
                    <a href={`tel:+${c.phone}`} className="font-semibold text-cd-deep hover:underline">
                      {formatPhone(c.phone)}
                    </a>
                  </li>
                )}
                {typeof c.fee === "number" && (
                  <li className="flex items-center gap-3 text-cd-text/85">
                    <IndianRupee aria-hidden className="size-[18px] shrink-0 text-cd-clay" />
                    Consultation fee <strong className="font-bold text-cd-deep">₹{c.fee.toLocaleString("en-IN")}</strong>
                  </li>
                )}
                {c.appointmentNote && (
                  <li className="flex gap-3 text-cd-text/85">
                    <ClipboardList aria-hidden className="mt-0.5 size-[18px] shrink-0 text-cd-clay" />
                    {c.appointmentNote}
                  </li>
                )}
              </ul>
              <div className="mt-7 flex flex-wrap gap-2">
                <a href={c.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cd-olive px-5 text-sm font-bold text-white transition hover:bg-cd-deep">
                  <Navigation aria-hidden className="size-4 text-cd-turmeric-2" /> Directions
                </a>
                {c.mapEmbedUrl && !maps[c.id] && (
                  <button type="button" onClick={() => setMaps((m) => ({ ...m, [c.id]: true }))} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-cd-deep ring-1 ring-cd-line transition hover:ring-cd-olive">
                    <MapIcon aria-hidden className="size-4" /> Show map
                  </button>
                )}
                {c.phone && (
                  <a href={`tel:+${c.phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-cd-deep ring-1 ring-cd-line transition hover:ring-cd-olive">
                    <Phone aria-hidden className="size-4" /> Call
                  </a>
                )}
                {c.site && (
                  <a href={c.site.url} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-cd-olive hover:underline">
                    {c.site.name} website <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                )}
              </div>
              {maps[c.id] && c.mapEmbedUrl && <iframe title={`Map showing ${c.name}`} src={c.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-6 block h-56 w-full rounded-2xl border-0" />}
            </div>

            {c.timings.length > 0 && (
              <div className="border-t border-cd-line bg-cd-sand/60 p-6 sm:p-9 lg:border-l lg:border-t-0">
                <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-cd-turmeric-ink">The week</p>
                <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {WEEK_ORDER.map((day) => {
                    const slots = slotsForDay(c.timings, day);
                    const today = now?.day === day;
                    return (
                      <li
                        key={day}
                        className={cn(
                          "flex items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:block",
                          today ? "bg-cd-turmeric text-cd-deep" : slots.length ? "bg-cd-paper ring-1 ring-cd-line" : "bg-transparent ring-1 ring-dashed ring-cd-line",
                        )}
                      >
                        <span className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.12em]">
                          {DAY_SHORT[day]}
                          {today && <span className="rounded-full bg-cd-deep px-2 py-0.5 text-[10px] tracking-[0.1em] text-cd-turmeric-2">Today</span>}
                        </span>
                        <span className={cn("text-right text-[14px] font-semibold tabular-nums sm:mt-1.5 sm:block sm:text-left", slots.length ? "text-cd-deep" : "text-cd-muted")}>
                          {slots.length ? formatSlots(slots).split(", ").map((s) => (
                                <span key={s} className="block whitespace-nowrap">
                                  {s}
                                </span>
                              )) : "Closed"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
