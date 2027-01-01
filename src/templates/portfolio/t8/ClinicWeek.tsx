"use client";

import { useEffect, useId, useState } from "react";
import { ArrowUpRight, ClipboardList, Clock, IndianRupee, MapPin, Navigation, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { DAY_NAMES, DAY_SHORT, formatSlots, nowInIndia, slotsForDay, WEEK_ORDER, type Slot } from "@/lib/timings";
import { status, TYPE_LABEL } from "@/templates/portfolio/t2/ClinicsSection";
import type { PublicClinic } from "@/templates/types";

/** Opens before 3 pm: the morning column; later: the evening column. */
const isMorning = (s: Slot) => Number(s.open.split(":")[0]) < 15;

/**
 * Terra clinics: with more than one clinic, a switch per clinic. Each panel
 * has the clinic's details and map, and the week as a timetable: a row per
 * day with morning and evening columns, today marked. Only the open panel loads its
 * map; the others stay in the page, hidden, so every address is crawlable.
 */
export function ClinicWeek({ clinics }: { clinics: PublicClinic[] }) {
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
                "flex min-h-14 shrink-0 items-center gap-3 rounded-full border py-2 pl-2 pr-5 text-left transition",
                active === i ? "border-tr-ink bg-tr-ink text-white" : "border-tr-line bg-white text-tr-ink hover:border-tr-ink/40",
              )}
            >
              <span className={cn("flex size-10 items-center justify-center rounded-full text-xs font-bold tabular-nums", active === i ? "bg-tr-clay text-white" : "bg-tr-stone text-tr-clay")}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="leading-tight">
                <span className="block font-bold">{c.name}</span>
                <span className={cn("text-xs font-semibold", active === i ? "text-white/60" : "text-tr-muted")}>
                  {c.area.name} · {TYPE_LABEL[c.type]}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {clinics.map((c, i) => {
        const st = now ? status(c.timings, now) : null;
        const on = active === i;
        const all = WEEK_ORDER.flatMap((d) => slotsForDay(c.timings, d));
        // Only the columns this clinic uses.
        const columns = [
          { label: "Morning", has: isMorning },
          { label: "Evening", has: (s: Slot) => !isMorning(s) },
        ].filter((col) => all.some(col.has));
        return (
          <article
            key={c.id}
            id={`${id}-panel-${i}`}
            {...(many ? { role: "tabpanel", "aria-labelledby": `${id}-tab-${i}` } : {})}
            hidden={!on}
            className={cn("tr-pop grid overflow-hidden rounded-[28px] border border-tr-line bg-white lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]", many && "mt-5")}
          >
            <div className="flex min-w-0 flex-col p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-tr-stone px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-tr-clay">{TYPE_LABEL[c.type]}</span>
                {st && (
                  <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", st.open ? "bg-tr-sage-soft text-tr-sage" : "bg-tr-stone text-tr-muted")}>
                    <span className={cn("size-1.5 rounded-full", st.open ? "bg-tr-sage" : "bg-tr-muted/50")} />
                    {st.open ? "Open now" : "Closed now"}
                    <span className="font-normal">· {st.text}</span>
                  </span>
                )}
              </div>
              <h3 className="mt-5 text-[26px]/[1.15] font-bold tracking-[-0.02em] text-tr-ink">{c.name}</h3>
              <ul className="mt-5 space-y-3.5 text-[15px]">
                <li className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 size-[18px] shrink-0 text-tr-clay" />
                  <address className="not-italic text-tr-text/85">{c.fullAddress}</address>
                </li>
                {c.phone && (
                  <li className="flex items-center gap-3">
                    <Phone aria-hidden className="size-[18px] shrink-0 text-tr-clay" />
                    <a href={`tel:+${c.phone}`} className="font-semibold text-tr-ink hover:text-tr-clay">
                      {formatPhone(c.phone)}
                    </a>
                  </li>
                )}
                {typeof c.fee === "number" && (
                  <li className="flex items-center gap-3 text-tr-text/85">
                    <IndianRupee aria-hidden className="size-[18px] shrink-0 text-tr-clay" />
                    Consultation fee <strong className="font-bold text-tr-ink">₹{c.fee.toLocaleString("en-IN")}</strong>
                  </li>
                )}
                {c.appointmentNote && (
                  <li className="flex gap-3 text-tr-text/85">
                    <ClipboardList aria-hidden className="mt-0.5 size-[18px] shrink-0 text-tr-clay" />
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
                  className="mt-6 block h-44 w-full rounded-2xl border-0 grayscale-[35%]"
                />
              )}
              <div className="mt-auto flex flex-wrap gap-2 pt-7">
                <a href={c.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tr-clay px-5 text-sm font-semibold text-white transition hover:bg-tr-clay-2">
                  <Navigation aria-hidden className="size-4" /> Directions
                </a>
                {c.phone && (
                  <a href={`tel:+${c.phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-tr-line px-5 text-sm font-semibold text-tr-ink transition hover:border-tr-ink">
                    <Phone aria-hidden className="size-4" /> Call
                  </a>
                )}
                {c.site && (
                  <a href={c.site.url} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-tr-clay hover:underline">
                    {c.site.name} website <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                )}
              </div>
            </div>

            {/* The week as a timetable */}
            <div className="border-t border-tr-line bg-tr-stone p-5 sm:p-8 lg:border-l lg:border-t-0">
              <p className="flex items-center gap-2.5 text-lg font-bold tracking-[-0.01em] text-tr-ink">
                <Clock aria-hidden className="size-5 text-tr-clay" /> Consulting hours
              </p>
              <table className="mt-5 w-full border-separate border-spacing-0 overflow-hidden rounded-[20px] border border-tr-line bg-white text-left text-[13px] sm:text-[15px]">
                <thead>
                  <tr className="bg-tr-ink text-white">
                    <th scope="col" className="px-3.5 py-3 font-semibold sm:px-5">
                      Day
                    </th>
                    {columns.map((col) => (
                      <th key={col.label} scope="col" className="px-2 py-3 font-semibold sm:px-4">
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {WEEK_ORDER.map((day) => {
                    const slots = slotsForDay(c.timings, day);
                    const today = now?.day === day;
                    const cell = cn("border-t border-tr-line py-3 align-top sm:py-3.5", today && "bg-tr-clay/10");
                    return (
                      <tr key={day} aria-current={today ? "date" : undefined}>
                        <th scope="row" className={cn(cell, "px-3.5 font-bold sm:px-5", today ? "text-tr-clay" : slots.length ? "text-tr-ink" : "text-tr-muted")}>
                          <span className="sm:hidden">{DAY_SHORT[day]}</span>
                          <span className="hidden sm:inline">{DAY_NAMES[day]}</span>
                          {today && <span className="block text-[11px] font-semibold sm:ml-2 sm:inline">Today</span>}
                        </th>
                        {slots.length === 0 ? (
                          <td colSpan={Math.max(1, columns.length)} className={cn(cell, "px-2 text-tr-muted sm:px-4")}>
                            Closed
                          </td>
                        ) : (
                          columns.map((col) => {
                            const here = slots.filter(col.has);
                            return (
                              <td key={col.label} className={cn(cell, "px-2 font-semibold tabular-nums text-tr-text sm:px-4")}>
                                {here.length ? (
                                  here.map((s) => (
                                    <span key={s.open} className="block whitespace-nowrap">
                                      {formatSlots([s])}
                                    </span>
                                  ))
                                ) : (
                                  <span aria-label="Closed" className="text-tr-muted/60">
                                    –
                                  </span>
                                )}
                              </td>
                            );
                          })
                        )}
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
