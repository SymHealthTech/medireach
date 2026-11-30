"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Apple,
  ArrowUp,
  Baby,
  Bone,
  Brain,
  CalendarCheck,
  ClipboardCheck,
  Droplet,
  Eye,
  HeartPulse,
  House,
  Pill,
  Smile,
  Sparkles,
  Stethoscope,
  Syringe,
  Thermometer,
  Users,
  Wind,
} from "lucide-react";
import type { ServiceIcon } from "@/content/service-descriptions";
import { cn } from "@/lib/cn";
import { DAY_NAMES, formatSlots, formatTime, nowInIndia, slotsForDay, WEEK_ORDER, type DayTimings } from "@/lib/timings";

export const SERVICE_ICONS: Record<ServiceIcon, typeof Stethoscope> = {
  stethoscope: Stethoscope,
  droplet: Droplet,
  heart: HeartPulse,
  syringe: Syringe,
  clipboard: ClipboardCheck,
  thermometer: Thermometer,
  apple: Apple,
  users: Users,
  activity: Activity,
  baby: Baby,
  bone: Bone,
  eye: Eye,
  smile: Smile,
  brain: Brain,
  wind: Wind,
  sparkles: Sparkles,
  home: House,
  pill: Pill,
};

const toMin = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

/** "Open now · until 1:30 pm" / "Closed · opens Monday 9:30 am", in India time. Null until mounted (no hydration mismatch). */
function useOpenState(timings: DayTimings[], is24x7: boolean) {
  const [state, setState] = useState<{ open: boolean; text: string } | null>(null);
  useEffect(() => {
    const calc = () => {
      if (is24x7) return setState({ open: true, text: "Open 24 hours" });
      const now = nowInIndia();
      const today = slotsForDay(timings, now.day);
      const current = today.find((s) => {
        const o = toMin(s.open);
        const c = toMin(s.close);
        return c > o ? now.minutes >= o && now.minutes < c : now.minutes >= o;
      });
      if (current) return setState({ open: true, text: `Open now · until ${formatTime(current.close)}` });
      for (let i = 0; i < 7; i++) {
        const day = (now.day + i) % 7;
        const next = slotsForDay(timings, day).find((s) => i > 0 || toMin(s.open) > now.minutes);
        if (next) return setState({ open: false, text: `Closed now · opens ${i === 0 ? "today" : i === 1 ? "tomorrow" : DAY_NAMES[day]} ${formatTime(next.open)}` });
      }
      setState(null);
    };
    calc();
    const t = window.setInterval(calc, 60_000);
    return () => window.clearInterval(t);
  }, [timings, is24x7]);
  return state;
}

/** Live open/closed pill (hero and timings). */
export function OpenNow({ timings, is24x7, tone = "dark" }: { timings: DayTimings[]; is24x7: boolean; tone?: "dark" | "light" }) {
  const s = useOpenState(timings, is24x7);
  if (!s) return null;
  return (
    <span
      className={cn(
        "cm-rise inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold",
        tone === "dark" ? "bg-white/12 text-white ring-1 ring-white/25 backdrop-blur" : s.open ? "bg-bc-mint-soft text-[#0b7a6a]" : "bg-bc-coral-soft text-bc-coral-2",
      )}
    >
      <span className="relative flex size-2.5">
        {s.open && <span aria-hidden className="bc-ping absolute inset-0 rounded-full bg-bc-mint" />}
        <span className={cn("relative size-2.5 rounded-full", s.open ? "bg-bc-mint" : "bg-bc-coral")} />
      </span>
      {s.text}
    </span>
  );
}

/** Monday-first week with today highlighted (after mount, in India time). */
export function WeekBoard({ timings }: { timings: DayTimings[] }) {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => setToday(nowInIndia().day), []);
  return (
    <ul className="divide-y divide-bc-line">
      {WEEK_ORDER.map((day) => {
        const slots = slotsForDay(timings, day);
        const isToday = day === today;
        return (
          <li
            key={day}
            className={cn(
              "flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3.5 transition-colors sm:px-5",
              isToday && "relative rounded-xl bg-bc-sky ring-1 ring-bc-blue/20 before:absolute before:inset-y-3 before:left-0 before:w-1 before:rounded-full before:bg-bc-blue",
            )}
          >
            <span className={cn("flex items-center gap-2 font-semibold", isToday ? "text-bc-blue" : "text-bc-navy")}>
              {DAY_NAMES[day]}
              {isToday && <span className="rounded-full bg-bc-blue px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">Today</span>}
            </span>
            <span className={cn("text-[15px] tabular-nums", slots.length ? "text-bc-text" : "font-semibold text-bc-coral-2")}>{slots.length ? formatSlots(slots) : "Closed"}</span>
          </li>
        );
      })}
    </ul>
  );
}

export interface ServiceItem {
  name: string;
  text: string;
  icon: ServiceIcon;
}

/** Services as cards, with group tabs when the clinic groups them. */
export function ServiceTabs({ groups }: { groups: { group: string; items: ServiceItem[] }[] }) {
  const [tab, setTab] = useState(0);
  const tabs = groups.length > 1;
  const items = tabs ? groups[tab]!.items : groups.flatMap((g) => g.items);
  return (
    <div>
      {tabs && (
        <div role="tablist" aria-label="Service groups" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
          {groups.map((g, i) => (
            <button
              key={g.group}
              type="button"
              role="tab"
              aria-selected={tab === i}
              onClick={() => setTab(i)}
              className={cn(
                "shrink-0 rounded-full px-5 py-2.5 text-sm font-bold transition",
                tab === i ? "bg-bc-blue text-white shadow-[0_12px_24px_-12px_rgb(31_95_191/0.8)]" : "bg-white text-bc-navy ring-1 ring-bc-line hover:ring-bc-blue/40",
              )}
            >
              {g.group}
              <span className={cn("ml-2 rounded-full px-1.5 text-xs", tab === i ? "bg-white/20" : "bg-bc-sky")}>{g.items.length}</span>
            </button>
          ))}
        </div>
      )}
      <ul key={tab} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((s, i) => {
          const Icon = SERVICE_ICONS[s.icon];
          return (
            <li key={s.name} className="cm-rise" style={{ ["--cm-delay" as string]: `${Math.min(i, 8) * 70}ms` }}>
              <article className="bc-card group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white p-6 shadow-bc ring-1 ring-bc-line transition duration-300 hover:-translate-y-1.5 hover:shadow-bc-lg">
                <span aria-hidden className="absolute -right-8 -top-8 size-28 rounded-full bg-bc-sky transition-transform duration-500 group-hover:scale-125" />
                <span className="bc-card-icon relative flex size-14 items-center justify-center rounded-2xl bg-bc-blue text-white shadow-[0_14px_26px_-14px_rgb(31_95_191/0.9)]">
                  <Icon aria-hidden className="size-7" strokeWidth={1.8} />
                </span>
                <h3 className="relative mt-5 text-lg font-bold text-bc-navy">{s.name}</h3>
                <p className="relative mt-2 flex-1 text-[15px] leading-relaxed text-bc-muted">{s.text}</p>
                <span aria-hidden className="bc-card-line mt-5 block h-1 w-16 rounded-full bg-bc-coral" />
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** "Book with Dr. …": picks the doctor in the appointment form and scrolls to it. */
export function BookDoctor({ name, className }: { name: string; className?: string }) {
  return (
    <a
      href="#appointment"
      onClick={() => window.dispatchEvent(new CustomEvent("bc:pick-doctor", { detail: name }))}
      className={cn("inline-flex items-center gap-1.5 text-sm font-bold text-bc-coral-2 hover:text-bc-coral", className)}
    >
      <CalendarCheck aria-hidden className="size-4" strokeWidth={2.2} /> Book appointment
    </a>
  );
}

/** Round "back to top" button that appears after a screen of scrolling (above the phone contact bar). */
export function BackToTop({ raised }: { /** Demo pages: sit above the design switcher pill. */ raised?: boolean }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 1.2);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <a
      href="#top"
      aria-label="Back to top"
      className={cn(
        "fixed bottom-[calc(84px+env(safe-area-inset-bottom))] right-4 z-30 flex size-11 items-center justify-center rounded-full bg-bc-navy text-white shadow-bc-lg transition duration-300 hover:bg-bc-blue sm:right-6",
        raised ? "sm:bottom-20" : "sm:bottom-6",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <ArrowUp className="size-5" strokeWidth={2.2} />
    </a>
  );
}
