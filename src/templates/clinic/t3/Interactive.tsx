"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { DAY_SHORT, formatTime, nowInIndia, slotsForDay, WEEK_ORDER, type DayTimings } from "@/lib/timings";
import { SERVICE_ICONS, type ServiceItem } from "@/templates/clinic/t2/Interactive";

/**
 * Services with a category list on the left (large screens) or a row of
 * pills (phones). Picking a category swaps the list with a short rise.
 * Without categories it is one two-column list.
 */
export function ServiceSidebar({ groups }: { groups: { group: string; items: ServiceItem[] }[] }) {
  const [tab, setTab] = useState(0);
  const grouped = groups.length > 1;
  const items = grouped ? groups[tab]!.items : groups.flatMap((g) => g.items);
  const list = (
    <ul key={tab} className={cn("grid gap-3", !grouped && "md:grid-cols-2")}>
      {items.map((s, i) => {
        const Icon = SERVICE_ICONS[s.icon];
        return (
          <li key={s.name} className="cm-rise" style={{ ["--cm-delay" as string]: `${Math.min(i, 8) * 60}ms` }}>
            <article className="group flex h-full gap-4 rounded-2xl bg-white p-5 ring-1 ring-fw-line transition duration-300 hover:-translate-y-0.5 hover:shadow-fw hover:ring-fw-violet/30">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-fw-mint-soft text-fw-mint-2 transition duration-300 group-hover:bg-fw-mint group-hover:text-white">
                <Icon aria-hidden className="size-6" strokeWidth={1.8} />
              </span>
              <span className="min-w-0">
                <h3 className="text-[17px] font-bold text-fw-ink">{s.name}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-fw-muted">{s.text}</p>
              </span>
            </article>
          </li>
        );
      })}
    </ul>
  );
  if (!grouped) return list;
  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10">
      <div role="tablist" aria-label="Service categories" aria-orientation="vertical" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:sticky lg:top-28 lg:mx-0 lg:flex-col lg:self-start lg:overflow-visible lg:px-0">
        {groups.map((g, i) => (
          <button
            key={g.group}
            type="button"
            role="tab"
            aria-selected={tab === i}
            onClick={() => setTab(i)}
            className={cn(
              "flex shrink-0 items-center justify-between gap-3 rounded-full px-5 py-3 text-left text-sm font-bold transition lg:rounded-2xl lg:px-5 lg:py-4 lg:text-base",
              tab === i ? "bg-fw-indigo text-white shadow-fw-lg" : "bg-white text-fw-ink ring-1 ring-fw-line hover:ring-fw-violet/40",
            )}
          >
            {g.group}
            <span className={cn("rounded-full px-2 py-0.5 text-xs", tab === i ? "bg-white/15" : "bg-fw-lav-2 text-fw-indigo")}>{g.items.length}</span>
          </button>
        ))}
      </div>
      {list}
    </div>
  );
}

/** Doctors in a sideways slider (snap), with arrows on larger screens. */
export function DoctorSlider({ children, count }: { children: ReactNode; count: number }) {
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const move = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 320) + 20), behavior: "smooth" });
  };
  const scrolls = !(edge.start && edge.end);
  return (
    <div>
      <ul ref={row} className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {children}
      </ul>
      {count > 1 && scrolls && (
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => move(-1)}
            disabled={edge.start}
            aria-label="Previous doctors"
            className="flex size-12 items-center justify-center rounded-full bg-white text-fw-ink ring-1 ring-fw-line transition hover:bg-fw-indigo hover:text-white disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-fw-ink"
          >
            <ArrowLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            disabled={edge.end}
            aria-label="More doctors"
            className="flex size-12 items-center justify-center rounded-full bg-fw-indigo text-white transition hover:bg-fw-violet disabled:opacity-40"
          >
            <ArrowRight className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
}

/** The week as seven day tiles (a list on phones), today highlighted in India time once mounted. */
export function WeekStrip({ timings }: { timings: DayTimings[] }) {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => setToday(nowInIndia().day), []);
  return (
    <ul className="grid gap-2 sm:grid-cols-7 sm:gap-3">
      {WEEK_ORDER.map((day, i) => {
        const slots = slotsForDay(timings, day);
        const isToday = day === today;
        return (
          <li
            key={day}
            className={cn(
              "cm-reveal flex items-center justify-between gap-3 rounded-2xl px-4 py-3 ring-1 transition sm:flex-col sm:items-stretch sm:justify-start sm:px-3 sm:py-4 sm:text-center",
              isToday ? "bg-fw-violet text-white shadow-fw-lg ring-fw-violet sm:-translate-y-2" : slots.length ? "bg-white text-fw-ink ring-fw-line" : "bg-fw-lav text-fw-muted ring-fw-line",
            )}
            style={{ ["--cm-delay" as string]: `${i * 60}ms` }}
          >
            <span className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider sm:justify-center">
              {DAY_SHORT[day]}
              {isToday && <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px]">Today</span>}
            </span>
            <span className="text-right text-[14px] font-semibold leading-snug sm:mt-3 sm:text-center">
              {slots.length
                ? slots.map((s) => (
                    <span key={s.open} className="block tabular-nums">
                      {formatTime(s.open)}
                      <span className={cn("mx-1", isToday ? "text-white/70" : "text-fw-muted")}>–</span>
                      {formatTime(s.close)}
                    </span>
                  ))
                : "Closed"}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
