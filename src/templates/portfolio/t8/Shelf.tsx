"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  Apple,
  ArrowLeft,
  ArrowRight,
  Baby,
  Bone,
  Brain,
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
import { cn } from "@/lib/cn";
import type { ServiceIcon } from "@/content/service-descriptions";

const ICONS: Record<ServiceIcon, typeof Stethoscope> = {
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

/** The band of colour at the foot of each card, in turn. */
const BANDS = ["bg-tr-clay", "bg-tr-sage", "bg-tr-ink", "bg-tr-sand"];

export interface ShelfItem {
  name: string;
  text: string;
  icon: ServiceIcon;
}

/**
 * Terra treatments: a shelf of cards, like labelled jars, that slides
 * sideways (by touch, trackpad or the arrow buttons), with a thin bar
 * showing how far along you are. Every card is in the page.
 */
export function Shelf({ items }: { items: ShelfItem[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 1);
      setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 });
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const move = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 300) + 16), behavior: "smooth" });
  };

  return (
    <div>
      <ul ref={ref} className="tr-shelf -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
        {items.map((s, i) => {
          const Icon = ICONS[s.icon] ?? Sparkles;
          return (
            <li key={s.name} className="group flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-[22px] border border-tr-line bg-white transition duration-500 hover:-translate-y-1 hover:shadow-tr-lg sm:w-[300px]">
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-tr-muted">No. {String(i + 1).padStart(2, "0")}</span>
                  <span className="flex size-10 items-center justify-center rounded-full bg-tr-stone text-tr-clay transition group-hover:bg-tr-clay group-hover:text-white">
                    <Icon aria-hidden className="size-[18px]" />
                  </span>
                </div>
                <h3 className="mt-10 text-[21px]/[1.2] font-bold tracking-[-0.02em] text-tr-ink">{s.name}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-tr-muted">{s.text}</p>
              </div>
              <span aria-hidden className={cn("h-2 w-full origin-left transition-transform duration-500 group-hover:scale-y-[2]", BANDS[i % BANDS.length])} />
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex items-center gap-5">
        <div aria-hidden className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-tr-line">
          <span className="absolute inset-y-0 left-0 rounded-full bg-tr-clay transition-[width] duration-300" style={{ width: `${Math.max(8, progress * 100)}%` }} />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => move(-1)}
            disabled={edges.start}
            aria-label="Previous treatments"
            className="flex size-11 items-center justify-center rounded-full border border-tr-line bg-white text-tr-ink transition hover:border-tr-ink disabled:opacity-35"
          >
            <ArrowLeft aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            disabled={edges.end}
            aria-label="More treatments"
            className="flex size-11 items-center justify-center rounded-full bg-tr-ink text-white transition hover:bg-tr-clay disabled:opacity-35"
          >
            <ArrowRight aria-hidden className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
