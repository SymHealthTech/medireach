"use client";

import { useEffect, useId, useState } from "react";
import { ArrowUpRight, ClipboardList, IndianRupee, Map as MapIcon, MapPin, Navigation, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { DAY_NAMES, formatSlots, nowInIndia, slotsForDay, WEEK_ORDER } from "@/lib/timings";
import { status, TYPE_LABEL } from "@/templates/portfolio/t2/ClinicsSection";
import type { PublicClinic } from "@/templates/types";

/**
 * Coral clinics: one clinic at a time, chosen by tabs when there are several.
 * Its details and buttons on the left; the whole week on the right as a
 * table, today marked (once the browser knows the day). The map loads only
 * when asked for. Every clinic is in the page (hidden ones too).
 */
export function ClinicTabs({ clinics }: { clinics: PublicClinic[] }) {
  const [active, setActive] = useState(0);
  const [now, setNow] = useState<{ day: number; minutes: number } | null>(null);
  const [maps, setMaps] = useState<Record<string, boolean>>({});
  const id = useId();
  useEffect(() => setNow(nowInIndia()), []);
  const many = clinics.length > 1;

  return (
    <div>
      {many && (
        <div role="tablist" aria-label="Clinics" className="cr-scroll -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {clinics.map((c, i) => {
            const on = i === active;
            const st = now ? status(c.timings, now) : null;
            return (
              <button
                key={c.id}
                id={`${id}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`${id}-panel-${i}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                  const next = (i + (e.key === "ArrowRight" ? 1 : clinics.length - 1)) % clinics.length;
                  setActive(next);
                  document.getElementById(`${id}-tab-${next}`)?.focus();
                }}
                className={cn("flex shrink-0 items-center gap-3 rounded-[20px] px-5 py-3 text-left transition", on ? "bg-cr-deep text-white" : "bg-white text-cr-deep ring-1 ring-cr-line hover:ring-cr-deep/40")}
              >
                <span className="leading-tight">
                  <span className="block font-display text-[18px] font-medium">{c.area.name}</span>
                  <span className={cn("mt-0.5 flex items-center gap-1.5 text-xs", on ? "text-white/70" : "text-cr-muted")}>
                    {st && <span className={cn("size-1.5 rounded-full", st.open ? "bg-cr-coral" : "bg-current opacity-50")} />}
                    {st ? (st.open ? "Open now" : "Closed now") : TYPE_LABEL[c.type]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {clinics.map((c, i) => {
        const st = now ? status(c.timings, now) : null;
        return (
          <article
            key={c.id}
            id={`${id}-panel-${i}`}
            {...(many ? { role: "tabpanel", "aria-labelledby": `${id}-tab-${i}` } : {})}
            hidden={i !== active}
            className="cr-in grid overflow-hidden rounded-[32px] bg-white ring-1 ring-cr-line lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]"
          >
            <div className="flex flex-col p-6 sm:p-9">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-cr-sky px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-cr-deep">{TYPE_LABEL[c.type]}</span>
                {st && (
                  <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold", st.open ? "bg-cr-coral-soft text-cr-coral-ink" : "bg-cr-shell text-cr-muted")}>
                    <span className={cn("size-2 rounded-full", st.open ? "cr-pulse bg-cr-coral" : "bg-cr-muted/50")} />
                    {st.open ? "Open now" : "Closed now"}
                    <span className="font-normal">· {st.text}</span>
                  </span>
                )}
              </div>
              <h3 className="mt-5 font-display text-[30px]/[1.12] font-medium text-cr-deep">{c.name}</h3>
              <ul className="mt-5 space-y-3.5 text-[15px]">
                <li className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 size-[18px] shrink-0 text-cr-sea" />
                  <address className="not-italic text-cr-text/85">{c.fullAddress}</address>
                </li>
                {c.phone && (
                  <li className="flex items-center gap-3">
                    <Phone aria-hidden className="size-[18px] shrink-0 text-cr-sea" />
                    <a href={`tel:+${c.phone}`} className="font-semibold text-cr-deep hover:underline">
                      {formatPhone(c.phone)}
                    </a>
                  </li>
                )}
                {typeof c.fee === "number" && (
                  <li className="flex items-center gap-3 text-cr-text/85">
                    <IndianRupee aria-hidden className="size-[18px] shrink-0 text-cr-sea" />
                    Consultation fee <strong className="font-bold text-cr-deep">₹{c.fee.toLocaleString("en-IN")}</strong>
                  </li>
                )}
                {c.appointmentNote && (
                  <li className="flex gap-3 text-cr-text/85">
                    <ClipboardList aria-hidden className="mt-0.5 size-[18px] shrink-0 text-cr-sea" />
                    {c.appointmentNote}
                  </li>
                )}
              </ul>
              {maps[c.id] && c.mapEmbedUrl && (
                <iframe title={`Map showing ${c.name}`} src={c.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-6 block h-56 w-full rounded-2xl border-0" />
              )}
              <div className="mt-auto flex flex-wrap gap-2 pt-7">
                <a href={c.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cr-coral px-5 text-sm font-bold text-cr-deep transition hover:bg-cr-coral-2">
                  <Navigation aria-hidden className="size-4" /> Directions
                </a>
                {c.mapEmbedUrl && !maps[c.id] && (
                  <button
                    type="button"
                    onClick={() => setMaps((m) => ({ ...m, [c.id]: true }))}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-cr-deep ring-1 ring-cr-line transition hover:ring-cr-deep/40"
                  >
                    <MapIcon aria-hidden className="size-4" /> Show map
                  </button>
                )}
                {c.phone && (
                  <a href={`tel:+${c.phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-cr-deep ring-1 ring-cr-line transition hover:ring-cr-deep/40">
                    <Phone aria-hidden className="size-4" /> Call
                  </a>
                )}
                {c.site && (
                  <a href={c.site.url} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-cr-sea hover:underline">
                    {c.site.name} website <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                )}
              </div>
            </div>

            {/* The week */}
            <div className="border-t border-cr-line bg-cr-shell p-6 sm:p-9 lg:border-l lg:border-t-0">
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-cr-sea">Clinic hours</p>
              <table className="mt-4 w-full text-[15px]">
                <caption className="sr-only">Weekly timings, {c.name}</caption>
                <tbody>
                  {WEEK_ORDER.map((day) => {
                    const slots = slotsForDay(c.timings, day);
                    const isToday = now?.day === day;
                    return (
                      <tr key={day} aria-current={isToday ? "date" : undefined} className={cn("border-b border-cr-line last:border-0", isToday && "bg-cr-coral-soft")}>
                        <th scope="row" className={cn("py-3 pl-3 pr-4 text-left font-semibold", slots.length || isToday ? "text-cr-deep" : "text-cr-muted")}>
                          {DAY_NAMES[day]}
                          {isToday && <span className="ml-2 rounded-full bg-cr-coral px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-cr-deep">Today</span>}
                        </th>
                        <td className={cn("py-3 pr-3 text-right", slots.length ? "text-cr-text" : "text-cr-muted")}>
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

/** "Open now" for the hero, from the first clinic's hours (after the page loads, so the server and the browser agree). */
export function OpenNow({ clinic }: { clinic: PublicClinic }) {
  const [now, setNow] = useState<{ day: number; minutes: number } | null>(null);
  useEffect(() => setNow(nowInIndia()), []);
  const st = now ? status(clinic.timings, now) : null;
  return (
    <span className="block leading-tight">
      <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-cr-sea">
        <span className={cn("size-2 rounded-full", st?.open ? "cr-pulse bg-cr-coral" : "bg-cr-muted/40")} />
        {st ? (st.open ? "Open now" : "Closed now") : "Today"}
      </span>
      <span className="mt-1 block text-[15px] font-semibold text-cr-deep">{st ? st.text : clinic.area.name}</span>
    </span>
  );
}
