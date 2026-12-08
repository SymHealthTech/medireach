"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ClipboardList, IndianRupee, Map as MapIcon, MapPin, Navigation, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { DAY_NAMES, DAY_SHORT, formatSlots, formatTime, nowInIndia, slotsForDay, WEEK_ORDER, type DayTimings } from "@/lib/timings";
import { status, TYPE_LABEL } from "@/templates/portfolio/t2/ClinicsSection";
import type { PublicClinic } from "@/templates/types";

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

/** The hours the timetable spans: from the earliest opening to the latest closing, in whole hours (at least 8 to 20). */
function span(timings: DayTimings[]): [number, number] {
  const all = timings.flatMap((t) => t.slots);
  const from = Math.min(8 * 60, ...all.map((s) => toMin(s.open)));
  const to = Math.max(20 * 60, ...all.map((s) => toMin(s.close)));
  return [Math.floor(from / 60) * 60, Math.ceil(to / 60) * 60];
}

/**
 * The week as a timetable: a column per day, each opening drawn as a mint bar
 * at its time of day, today's column marked. A plain list of the same hours
 * is there for screen readers.
 */
function Timetable({ clinic, today }: { clinic: PublicClinic; today?: number }) {
  const [from, to] = span(clinic.timings);
  const pct = (m: number) => ((m - from) / (to - from)) * 100;
  const marks = [from, Math.round((from + to) / 2 / 60) * 60, to];
  return (
    <div>
      <ul className="sr-only">
        {WEEK_ORDER.map((day) => {
          const slots = slotsForDay(clinic.timings, day);
          return (
            <li key={day}>{`${DAY_NAMES[day]}: ${slots.length ? formatSlots(slots) : "Closed"}`}</li>
          );
        })}
      </ul>
      <div aria-hidden className="grid grid-cols-[34px_repeat(7,minmax(0,1fr))] gap-1.5">
        <div className="relative h-[190px]">
          {marks.map((m) => (
            <span key={m} className="absolute right-1 -translate-y-1/2 text-[10px] font-semibold tabular-nums text-mn-muted" style={{ top: `${pct(m)}%` }}>
              {formatTime(`${String(Math.floor(m / 60)).padStart(2, "0")}:00`).replace(" ", "")}
            </span>
          ))}
        </div>
        {WEEK_ORDER.map((day) => {
          const slots = slotsForDay(clinic.timings, day);
          const isToday = today === day;
          return (
            <div key={day} className="flex flex-col items-center gap-2">
              <div className={cn("relative h-[190px] w-full overflow-hidden rounded-[14px]", isToday ? "bg-mn-mint-soft ring-2 ring-mn-mint-2" : "bg-mn-ice")}>
                {slots.map((s) => (
                  <span
                    key={s.open}
                    className={cn("absolute inset-x-1.5 rounded-[8px]", isToday ? "bg-mn-leaf" : "bg-mn-mint-2")}
                    style={{ top: `${pct(toMin(s.open))}%`, height: `${Math.max(4, pct(toMin(s.close)) - pct(toMin(s.open)))}%` }}
                  />
                ))}
                {!slots.length && <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold uppercase tracking-[0.1em] text-mn-muted [writing-mode:vertical-rl]">Closed</span>}
              </div>
              <span className={cn("text-[12px] font-bold", isToday ? "text-mn-leaf" : "text-mn-muted")}>{DAY_SHORT[day]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Mint clinics: a card for each clinic, side by side on wide screens: status,
 * address and buttons, then the week as a timetable with today's hours
 * spelled out. "Now" is worked out after the page loads, so the server and
 * the browser agree. The map loads only when asked for.
 */
export function ClinicCards({ clinics }: { clinics: PublicClinic[] }) {
  const [now, setNow] = useState<{ day: number; minutes: number } | null>(null);
  const [maps, setMaps] = useState<Record<string, boolean>>({});
  useEffect(() => setNow(nowInIndia()), []);

  return (
    <div className={cn("grid gap-5", clinics.length > 1 && "lg:grid-cols-2")}>
      {clinics.map((c) => {
        const st = now ? status(c.timings, now) : null;
        const todaySlots = now ? slotsForDay(c.timings, now.day) : [];
        return (
          <article key={c.id} className="flex flex-col rounded-[32px] bg-white p-6 shadow-mn ring-1 ring-mn-line sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-mn-ice px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-mn-leaf ring-1 ring-mn-line">{TYPE_LABEL[c.type]}</span>
              {st && (
                <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold", st.open ? "bg-mn-mint-soft text-mn-ink" : "bg-mn-ice text-mn-muted")}>
                  <span className={cn("size-2 rounded-full", st.open ? "mn-pulse bg-mn-mint-2" : "bg-mn-muted/50")} />
                  {st.open ? "Open now" : "Closed now"}
                  <span className="font-normal">· {st.text}</span>
                </span>
              )}
            </div>
            <h3 className="mt-5 text-[26px]/[1.15] font-extrabold tracking-[-0.02em] text-mn-ink">{c.name}</h3>
            <p className="mt-1 text-sm font-semibold text-mn-leaf">{c.area.name}</p>
            <ul className="mt-5 space-y-3 text-[15px]">
              <li className="flex gap-3">
                <MapPin aria-hidden className="mt-0.5 size-[18px] shrink-0 text-mn-leaf" />
                <address className="not-italic text-mn-text/85">{c.fullAddress}</address>
              </li>
              {c.phone && (
                <li className="flex items-center gap-3">
                  <Phone aria-hidden className="size-[18px] shrink-0 text-mn-leaf" />
                  <a href={`tel:+${c.phone}`} className="font-semibold text-mn-ink hover:underline">
                    {formatPhone(c.phone)}
                  </a>
                </li>
              )}
              {typeof c.fee === "number" && (
                <li className="flex items-center gap-3 text-mn-text/85">
                  <IndianRupee aria-hidden className="size-[18px] shrink-0 text-mn-leaf" />
                  Consultation fee <strong className="font-bold text-mn-ink">₹{c.fee.toLocaleString("en-IN")}</strong>
                </li>
              )}
              {c.appointmentNote && (
                <li className="flex gap-3 text-mn-text/85">
                  <ClipboardList aria-hidden className="mt-0.5 size-[18px] shrink-0 text-mn-leaf" />
                  {c.appointmentNote}
                </li>
              )}
            </ul>

            {c.timings.length > 0 && (
              <div className="mt-7 rounded-[24px] border border-mn-line p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-mn-leaf">The week</p>
                  {now && <p className="text-sm font-semibold text-mn-ink">Today: {todaySlots.length ? formatSlots(todaySlots) : "Closed"}</p>}
                </div>
                <Timetable clinic={c} today={now?.day} />
              </div>
            )}

            {maps[c.id] && c.mapEmbedUrl && <iframe title={`Map showing ${c.name}`} src={c.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-6 block h-56 w-full rounded-2xl border-0" />}
            <div className="mt-auto flex flex-wrap gap-2 pt-7">
              <a href={c.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-mn-ink px-5 text-sm font-bold text-white transition hover:bg-mn-ink-2">
                <Navigation aria-hidden className="size-4 text-mn-mint" /> Directions
              </a>
              {c.mapEmbedUrl && !maps[c.id] && (
                <button type="button" onClick={() => setMaps((m) => ({ ...m, [c.id]: true }))} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-mn-ink ring-1 ring-mn-line transition hover:ring-mn-leaf">
                  <MapIcon aria-hidden className="size-4" /> Show map
                </button>
              )}
              {c.phone && (
                <a href={`tel:+${c.phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-mn-ink ring-1 ring-mn-line transition hover:ring-mn-leaf">
                  <Phone aria-hidden className="size-4" /> Call
                </a>
              )}
              {c.site && (
                <a href={c.site.url} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-mn-leaf hover:underline">
                  {c.site.name} website <ArrowUpRight aria-hidden className="size-4" />
                </a>
              )}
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
      <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-mn-leaf">
        <span className={cn("size-2 rounded-full", st?.open ? "mn-pulse bg-mn-mint-2" : "bg-mn-muted/40")} />
        {st ? (st.open ? "Open now" : "Closed now") : "Today"}
      </span>
      <span className="mt-1 block text-[15px] font-bold text-mn-ink">{st ? st.text : clinic.area.name}</span>
    </span>
  );
}
