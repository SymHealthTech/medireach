"use client";

import { useEffect, useId, useState } from "react";
import { ArrowUpRight, ClipboardList, IndianRupee, MapPin, Navigation, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { DAY_SHORT, formatSlots, nowInIndia, slotsForDay, WEEK_ORDER } from "@/lib/timings";
import { status, TYPE_LABEL } from "@/templates/portfolio/t2/ClinicsSection";
import type { PublicClinic } from "@/templates/types";

const mins = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

const hourLabel = (h: number) => (h === 12 ? "12 pm" : h > 12 ? `${h - 12} pm` : `${h} am`);

/**
 * Terra clinics: with more than one clinic, a switch per clinic. Each panel
 * has the clinic's details and map, and the week drawn as bars on a day
 * from morning to night (today marked, with a line at the time now). The
 * timings are also written next to each bar. Only the open panel loads its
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
        const from = Math.min(8, ...all.map((s) => Math.floor(mins(s.open) / 60)));
        const to = Math.max(21, ...all.map((s) => Math.ceil(mins(s.close) / 60)));
        const span = (to - from) * 60;
        const pos = (m: number) => `${Math.min(100, Math.max(0, ((m - from * 60) / span) * 100))}%`;
        const ticks = Array.from({ length: Math.floor((to - from) / 3) + 1 }, (_, k) => from + k * 3).filter((h) => h <= to);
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

            {/* The week as bars */}
            <div className="cm-reveal border-t border-tr-line bg-tr-stone p-6 sm:p-8 lg:border-l lg:border-t-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-tr-muted">The week at a glance</p>
              <div aria-hidden className="relative ml-12 mt-5 h-4 text-[10px] font-semibold text-tr-muted sm:mr-[150px]">
                {ticks.map((h) => (
                  <span key={h} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: pos(h * 60) }}>
                    {hourLabel(h)}
                  </span>
                ))}
              </div>
              <ul className="mt-2 space-y-2.5">
                {WEEK_ORDER.map((day, k) => {
                  const slots = slotsForDay(c.timings, day);
                  const today = now?.day === day;
                  return (
                    <li key={day} aria-current={today ? "date" : undefined} className="grid grid-cols-[48px_minmax(0,1fr)] items-center gap-y-1 sm:grid-cols-[48px_minmax(0,1fr)_150px]">
                      <span className={cn("text-sm font-bold", today ? "text-tr-clay" : "text-tr-ink")}>
                        {DAY_SHORT[day]}
                        {today && <span className="sr-only"> (today)</span>}
                      </span>
                      <span aria-hidden className={cn("relative h-8 overflow-hidden rounded-full bg-white ring-1", today ? "ring-tr-clay/60" : "ring-tr-line")}>
                        {ticks.map((h) => (
                          <span key={h} className="absolute inset-y-0 w-px bg-tr-line/70" style={{ left: pos(h * 60) }} />
                        ))}
                        {slots.map((s) => (
                          <span
                            key={s.open}
                            className={cn("tr-bar absolute inset-y-1 rounded-full", today ? "bg-tr-clay" : "bg-tr-ink/85")}
                            style={{ left: pos(mins(s.open)), width: `calc(${pos(mins(s.close))} - ${pos(mins(s.open))})`, ["--tr-delay" as string]: `${k * 70}ms` }}
                          />
                        ))}
                        {today && now && now.minutes >= from * 60 && now.minutes <= to * 60 && (
                          <span className="absolute inset-y-0 w-0.5 bg-tr-sage" style={{ left: pos(now.minutes) }} />
                        )}
                      </span>
                      <span className={cn("col-start-2 text-xs sm:col-start-3 sm:pl-4 sm:text-right sm:text-[13px]", slots.length ? "text-tr-text/80" : "text-tr-muted/70")}>
                        {slots.length
                          ? formatSlots(slots)
                              .split(", ")
                              .map((s) => (
                                <span key={s} className="mr-3 inline-block whitespace-nowrap sm:mr-0 sm:block">
                                  {s}
                                </span>
                              ))
                          : "Closed"}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-tr-muted">
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden className="h-2 w-5 rounded-full bg-tr-ink/85" /> Consulting hours
                </span>
                {now && (
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden className="h-2 w-5 rounded-full bg-tr-clay" /> Today
                  </span>
                )}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
