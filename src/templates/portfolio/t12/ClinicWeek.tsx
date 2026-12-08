"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ClipboardList, IndianRupee, Map as MapIcon, MapPin, Navigation, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { DAY_NAMES, formatSlots, nowInIndia, slotsForDay, WEEK_ORDER } from "@/lib/timings";
import { status, TYPE_LABEL } from "@/templates/portfolio/t2/ClinicsSection";
import type { PublicClinic } from "@/templates/types";

/**
 * Neem clinics: a card for each clinic: its kind and whether it is open now,
 * the address, phone, fee and note, then the week day by day with today
 * marked in gold. "Now" is worked out after the page loads, so the server and
 * the browser agree. The map loads only when asked for.
 */
export function ClinicWeek({ clinics }: { clinics: PublicClinic[] }) {
  const [now, setNow] = useState<{ day: number; minutes: number } | null>(null);
  const [maps, setMaps] = useState<Record<string, boolean>>({});
  useEffect(() => setNow(nowInIndia()), []);

  return (
    <div className={cn("grid gap-6", clinics.length > 1 && "lg:grid-cols-2")}>
      {clinics.map((c) => {
        const st = now ? status(c.timings, now) : null;
        return (
          <article key={c.id} className="flex flex-col overflow-hidden rounded-[30px] bg-nm-paper shadow-nm ring-1 ring-nm-line">
            <div className="bg-nm-forest px-6 py-6 text-white sm:px-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-nm-gold-2">{TYPE_LABEL[c.type]}</span>
                {st && (
                  <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold", st.open ? "bg-nm-gold text-nm-forest" : "bg-white/10 text-white/80")}>
                    <span className={cn("size-2 rounded-full", st.open ? "nm-pulse bg-nm-forest" : "bg-white/50")} />
                    {st.open ? "Open now" : "Closed now"}
                    <span className="font-normal">· {st.text}</span>
                  </span>
                )}
              </div>
              <h3 className="mt-4 font-display text-[28px]/[1.15] font-semibold">{c.name}</h3>
              <p className="mt-1 text-sm font-semibold text-nm-gold-2">{c.area.name}</p>
            </div>

            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <ul className="space-y-3 text-[15px]">
                <li className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 size-[18px] shrink-0 text-nm-moss" />
                  <address className="not-italic text-nm-text/85">{c.fullAddress}</address>
                </li>
                {c.phone && (
                  <li className="flex items-center gap-3">
                    <Phone aria-hidden className="size-[18px] shrink-0 text-nm-moss" />
                    <a href={`tel:+${c.phone}`} className="font-semibold text-nm-forest hover:underline">
                      {formatPhone(c.phone)}
                    </a>
                  </li>
                )}
                {typeof c.fee === "number" && (
                  <li className="flex items-center gap-3 text-nm-text/85">
                    <IndianRupee aria-hidden className="size-[18px] shrink-0 text-nm-moss" />
                    Consultation fee <strong className="font-bold text-nm-forest">₹{c.fee.toLocaleString("en-IN")}</strong>
                  </li>
                )}
                {c.appointmentNote && (
                  <li className="flex gap-3 text-nm-text/85">
                    <ClipboardList aria-hidden className="mt-0.5 size-[18px] shrink-0 text-nm-moss" />
                    {c.appointmentNote}
                  </li>
                )}
              </ul>

              {c.timings.length > 0 && (
                <div className="mt-7">
                  <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-nm-gold-ink">The week</p>
                  <ul className="mt-3 divide-y divide-nm-line border-y border-nm-line">
                    {WEEK_ORDER.map((day) => {
                      const slots = slotsForDay(c.timings, day);
                      const today = now?.day === day;
                      return (
                        <li key={day} className={cn("flex items-baseline justify-between gap-4 px-3 py-2.5 text-[15px]", today && "rounded-xl bg-nm-gold-soft")}>
                          <span className={cn("font-semibold", today ? "text-nm-forest" : "text-nm-text/80")}>
                            {DAY_NAMES[day]}
                            {today && <span className="ml-2 rounded-full bg-nm-forest px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-nm-gold-2">Today</span>}
                          </span>
                          <span className={cn("text-right tabular-nums", slots.length ? "text-nm-forest" : "text-nm-muted")}>{slots.length ? formatSlots(slots) : "Closed"}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {maps[c.id] && c.mapEmbedUrl && <iframe title={`Map showing ${c.name}`} src={c.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-6 block h-56 w-full rounded-2xl border-0" />}
              <div className="mt-auto flex flex-wrap gap-2 pt-7">
                <a href={c.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-nm-forest px-5 text-sm font-bold text-white transition hover:bg-nm-forest-2">
                  <Navigation aria-hidden className="size-4 text-nm-gold-2" /> Directions
                </a>
                {c.mapEmbedUrl && !maps[c.id] && (
                  <button type="button" onClick={() => setMaps((m) => ({ ...m, [c.id]: true }))} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-nm-forest ring-1 ring-nm-line transition hover:ring-nm-moss">
                    <MapIcon aria-hidden className="size-4" /> Show map
                  </button>
                )}
                {c.phone && (
                  <a href={`tel:+${c.phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-nm-forest ring-1 ring-nm-line transition hover:ring-nm-moss">
                    <Phone aria-hidden className="size-4" /> Call
                  </a>
                )}
                {c.site && (
                  <a href={c.site.url} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-nm-moss hover:underline">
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

/** "Open now" for the hero, from the first clinic's hours (after the page loads, so the server and the browser agree). */
export function OpenNow({ clinic }: { clinic: PublicClinic }) {
  const [now, setNow] = useState<{ day: number; minutes: number } | null>(null);
  useEffect(() => setNow(nowInIndia()), []);
  const st = now ? status(clinic.timings, now) : null;
  return (
    <span className="block leading-tight">
      <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-nm-gold-2">
        <span className={cn("size-2 rounded-full", st?.open ? "nm-pulse bg-nm-gold" : "bg-white/40")} />
        {st ? (st.open ? "Open now" : "Closed now") : "Clinic hours"}
      </span>
      <span className="mt-1 block text-[15px] font-semibold text-white">{st ? st.text : clinic.area.name}</span>
    </span>
  );
}
