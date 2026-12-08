"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ClipboardList, IndianRupee, MapPin, Navigation, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { DAY_SHORT, formatSlots, nowInIndia, slotsForDay, WEEK_ORDER } from "@/lib/timings";
import { status, TYPE_LABEL } from "@/templates/portfolio/t2/ClinicsSection";
import type { PublicClinic } from "@/templates/types";

/**
 * Lumen clinics: one card per clinic. The week runs down the right as a
 * column of days with today ringed in iris; the live open/closed status sits
 * in the card's corner. One clinic gets the full width, with its map.
 */
export function ClinicCards({ clinics }: { clinics: PublicClinic[] }) {
  const [now, setNow] = useState<{ day: number; minutes: number } | null>(null);
  useEffect(() => setNow(nowInIndia()), []);
  const single = clinics.length === 1;

  return (
    <div className={cn("grid gap-6", !single && "lg:grid-cols-2")}>
      {clinics.map((c, i) => {
        const st = now ? status(c.timings, now) : null;
        return (
          <article
            key={c.id}
            className="cm-reveal grid overflow-hidden rounded-[28px] bg-white shadow-lm ring-1 ring-lm-line sm:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]"
            style={{ ["--cm-delay" as string]: `${i * 90}ms` }}
          >
            <div className="flex min-w-0 flex-col p-6 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-lm-lilac px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-lm-iris">{TYPE_LABEL[c.type]}</span>
                {st && (
                  <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", st.open ? "bg-emerald-50 text-emerald-700" : "bg-lm-pearl text-lm-muted")}>
                    <span className={cn("size-1.5 rounded-full", st.open ? "bg-emerald-500" : "bg-lm-muted/50")} />
                    {st.open ? "Open now" : "Closed now"}
                  </span>
                )}
              </div>
              <h3 className="mt-4 font-display text-[26px] font-normal leading-tight text-lm-ink">{c.name}</h3>
              {st && <p className="mt-1 text-sm text-lm-muted">{st.text}</p>}
              <ul className="mt-5 space-y-3 text-[15px]">
                <li className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-lm-peach" strokeWidth={1.9} />
                  <address className="not-italic text-lm-text/85">{c.fullAddress}</address>
                </li>
                {c.phone && (
                  <li className="flex items-center gap-3">
                    <Phone aria-hidden className="size-5 shrink-0 text-lm-peach" strokeWidth={1.9} />
                    <a href={`tel:+${c.phone}`} className="font-semibold text-lm-ink hover:text-lm-iris">
                      {formatPhone(c.phone)}
                    </a>
                  </li>
                )}
                {typeof c.fee === "number" && (
                  <li className="flex items-center gap-3 text-lm-text/85">
                    <IndianRupee aria-hidden className="size-5 shrink-0 text-lm-peach" strokeWidth={1.9} />
                    Consultation fee <strong className="font-bold text-lm-ink">₹{c.fee.toLocaleString("en-IN")}</strong>
                  </li>
                )}
                {c.appointmentNote && (
                  <li className="flex gap-3 text-lm-text/85">
                    <ClipboardList aria-hidden className="mt-0.5 size-5 shrink-0 text-lm-peach" strokeWidth={1.9} />
                    {c.appointmentNote}
                  </li>
                )}
              </ul>
              {single && c.mapEmbedUrl && (
                <iframe
                  title={`Map showing ${c.name}`}
                  src={c.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="mt-6 block h-44 w-full rounded-2xl border-0 ring-1 ring-lm-line"
                />
              )}
              <div className="mt-auto flex flex-wrap gap-2 pt-6">
                <a
                  href={c.directionsUrl}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-lm-ink px-5 text-sm font-semibold text-white transition hover:bg-lm-iris"
                >
                  <Navigation aria-hidden className="size-4" /> Directions
                </a>
                {c.phone && (
                  <a
                    href={`tel:+${c.phone}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-lm-ink ring-1 ring-lm-line transition hover:bg-lm-lilac"
                  >
                    <Phone aria-hidden className="size-4" /> Call
                  </a>
                )}
                {c.site && (
                  <a href={c.site.url} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-lm-iris hover:underline">
                    {c.site.name} website <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                )}
              </div>
            </div>

            {/* The week */}
            <div className="border-t border-lm-line bg-lm-pearl p-5 sm:border-l sm:border-t-0 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-lm-muted">Timings</p>
              <ul className="mt-3 space-y-1.5">
                {WEEK_ORDER.map((day) => {
                  const slots = slotsForDay(c.timings, day);
                  const today = now?.day === day;
                  return (
                    <li
                      key={day}
                      aria-current={today ? "date" : undefined}
                      className={cn("flex items-start justify-between gap-3 rounded-xl px-3 py-2 text-sm", today ? "bg-white shadow-lm ring-2 ring-lm-iris" : "")}
                    >
                      <span className={cn("w-10 shrink-0 font-semibold", today ? "text-lm-iris" : "text-lm-ink")}>{DAY_SHORT[day]}</span>
                      <span className={cn("text-right", slots.length ? "text-lm-text/85" : "text-lm-muted/70")}>
                        {slots.length
                          ? formatSlots(slots)
                              .split(", ")
                              .map((s) => (
                                <span key={s} className="block whitespace-nowrap">
                                  {s}
                                </span>
                              ))
                          : "Closed"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </article>
        );
      })}
    </div>
  );
}
