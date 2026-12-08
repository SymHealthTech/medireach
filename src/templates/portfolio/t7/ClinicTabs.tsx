"use client";

import { useEffect, useId, useState } from "react";
import { ArrowUpRight, ClipboardList, IndianRupee, MapPin, Navigation, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { DAY_NAMES, formatSlots, nowInIndia, slotsForDay, WEEK_ORDER } from "@/lib/timings";
import { status, TYPE_LABEL } from "@/templates/portfolio/t2/ClinicsSection";
import type { PublicClinic } from "@/templates/types";

/**
 * Blush clinics: with more than one clinic, a tab per clinic (name and
 * area); each panel has the details on the left and the week as a table on
 * the right, today in rose, and the map under the details. Only the open
 * tab loads its map; the other panels stay in the page, hidden, so every
 * address is crawlable.
 */
export function ClinicTabs({ clinics }: { clinics: PublicClinic[] }) {
  const [active, setActive] = useState(0);
  const [now, setNow] = useState<{ day: number; minutes: number } | null>(null);
  useEffect(() => setNow(nowInIndia()), []);
  const id = useId();
  const many = clinics.length > 1;

  return (
    <div>
      {many && (
        <div role="tablist" aria-label="Clinics" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {clinics.map((c, i) => (
            <button
              key={c.id}
              id={`${id}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={active === i}
              aria-controls={`${id}-panel-${i}`}
              onClick={() => setActive(i)}
              className={cn(
                "flex min-h-14 shrink-0 flex-col items-start justify-center rounded-2xl border px-5 py-2 text-left transition",
                active === i ? "border-bs-wine bg-bs-wine text-white shadow-bs" : "border-bs-line bg-white text-bs-wine hover:border-bs-rose/50",
              )}
            >
              <span className="font-display text-lg font-medium leading-tight">{c.name}</span>
              <span className={cn("text-xs font-semibold", active === i ? "text-bs-gold-soft" : "text-bs-muted")}>
                {c.area.name} · {TYPE_LABEL[c.type]}
              </span>
            </button>
          ))}
        </div>
      )}

      {clinics.map((c, i) => {
        const st = now ? status(c.timings, now) : null;
        const on = active === i;
        return (
          <article
            key={c.id}
            id={`${id}-panel-${i}`}
            {...(many ? { role: "tabpanel", "aria-labelledby": `${id}-tab-${i}` } : {})}
            hidden={!on}
            className={cn("bs-pop grid overflow-hidden rounded-[32px] bg-white shadow-bs-lg ring-1 ring-bs-line lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]", many && "mt-5")}
          >
            <div className="flex min-w-0 flex-col p-6 sm:p-9">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-bs-blush px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-bs-rose">{TYPE_LABEL[c.type]}</span>
                {st && (
                  <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", st.open ? "bg-emerald-50 text-emerald-700" : "bg-bs-cream text-bs-muted")}>
                    <span className={cn("size-1.5 rounded-full", st.open ? "bg-emerald-500" : "bg-bs-muted/50")} />
                    {st.open ? "Open now" : "Closed now"}
                    <span className="font-normal">· {st.text}</span>
                  </span>
                )}
              </div>
              <h3 className="mt-5 font-display text-[30px] font-medium leading-tight text-bs-wine">{c.name}</h3>
              <ul className="mt-5 space-y-3.5 text-[15px]">
                <li className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-bs-gold" strokeWidth={1.9} />
                  <address className="not-italic text-bs-text/85">{c.fullAddress}</address>
                </li>
                {c.phone && (
                  <li className="flex items-center gap-3">
                    <Phone aria-hidden className="size-5 shrink-0 text-bs-gold" strokeWidth={1.9} />
                    <a href={`tel:+${c.phone}`} className="font-semibold text-bs-wine hover:text-bs-rose">
                      {formatPhone(c.phone)}
                    </a>
                  </li>
                )}
                {typeof c.fee === "number" && (
                  <li className="flex items-center gap-3 text-bs-text/85">
                    <IndianRupee aria-hidden className="size-5 shrink-0 text-bs-gold" strokeWidth={1.9} />
                    Consultation fee <strong className="font-bold text-bs-wine">₹{c.fee.toLocaleString("en-IN")}</strong>
                  </li>
                )}
                {c.appointmentNote && (
                  <li className="flex gap-3 text-bs-text/85">
                    <ClipboardList aria-hidden className="mt-0.5 size-5 shrink-0 text-bs-gold" strokeWidth={1.9} />
                    {c.appointmentNote}
                  </li>
                )}
              </ul>
              {on && c.mapEmbedUrl && (
                <iframe
                  title={`Map showing ${c.name}`}
                  src={c.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="mt-6 block h-48 w-full rounded-2xl border-0 ring-1 ring-bs-line"
                />
              )}
              <div className="mt-auto flex flex-wrap gap-2 pt-7">
                <a href={c.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-bs-rose px-5 text-sm font-semibold text-white transition hover:bg-bs-rose-2">
                  <Navigation aria-hidden className="size-4" /> Directions
                </a>
                {c.phone && (
                  <a href={`tel:+${c.phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-bs-wine ring-1 ring-bs-line transition hover:bg-bs-blush">
                    <Phone aria-hidden className="size-4" /> Call
                  </a>
                )}
                {c.site && (
                  <a href={c.site.url} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-bs-rose hover:underline">
                    {c.site.name} website <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex flex-col border-t border-bs-line bg-bs-cream p-6 sm:p-9 lg:border-l lg:border-t-0">
              <p className="font-display text-xl font-medium italic text-bs-wine">The week</p>
              <table className="mt-3 w-full text-sm">
                <caption className="sr-only">Timings at {c.name}</caption>
                <tbody>
                  {WEEK_ORDER.map((day) => {
                    const slots = slotsForDay(c.timings, day);
                    const today = now?.day === day;
                    return (
                      <tr key={day} aria-current={today ? "date" : undefined} className={cn("border-b border-bs-line last:border-0", today && "bg-bs-blush")}>
                        <th scope="row" className={cn("py-2.5 pl-3 pr-3 text-left font-semibold", today ? "text-bs-rose" : "text-bs-wine")}>
                          {DAY_NAMES[day]}
                          {today && <span className="ml-2 rounded-full bg-bs-rose px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Today</span>}
                        </th>
                        <td className={cn("py-2.5 pr-3 text-right", slots.length ? "text-bs-text/85" : "text-bs-muted/70")}>
                          {slots.length
                            ? formatSlots(slots)
                                .split(", ")
                                .map((s) => (
                                  <span key={s} className="block whitespace-nowrap">
                                    {s}
                                  </span>
                                ))
                            : "Closed"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </article>
        );
      })}
    </div>
  );
}
