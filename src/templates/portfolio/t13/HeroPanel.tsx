"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";

export interface HeroSlide {
  src: string;
  alt: string;
  caption?: string;
}

/**
 * Chandan hero panel: a tall rounded panel of Ayurveda photos, each wiping up
 * over the last and drifting slowly closer. Its caption sits on a cream chip;
 * a column of thin bars at the side shows the photos and the time left on
 * this one (each bar is a button), with pause below. Only the first photo
 * loads with the page; the others once it has settled. Paused while the tab
 * is hidden, and still for reduced motion.
 */
export function HeroPanel({ slides, interval = 6500, className }: { slides: HeroSlide[]; interval?: number; className?: string }) {
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [paused, setPaused] = useState(false);
  const [loadAll, setLoadAll] = useState(false);
  const [tick, setTick] = useState(0);
  const count = slides.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const t = window.setTimeout(() => setLoadAll(true), 1500);
    return () => window.clearTimeout(t);
  }, []);

  const go = (i: number) => {
    const n = ((i % count) + count) % count;
    if (n === active) return;
    setPrev(active);
    setActive(n);
  };

  useEffect(() => {
    if (paused || count < 2 || !loadAll) return;
    const t = window.setTimeout(() => {
      if (document.visibilityState === "visible") {
        setPrev(active);
        setActive((active + 1) % count);
      } else setTick((n) => n + 1);
    }, interval);
    return () => window.clearTimeout(t);
  }, [active, tick, paused, count, interval, loadAll]);

  const slide = slides[active];

  return (
    <div className={cn("relative isolate overflow-hidden rounded-[36px] bg-cd-leaf-soft", className)}>
      {slides.map((s, i) =>
        i === 0 || loadAll ? (
          <div key={s.src} data-state={i === active ? "on" : i === prev ? "was" : "off"} className="cd-slide absolute inset-0 overflow-hidden">
            <Image src={s.src} alt={i === active ? s.alt : ""} fill priority={i === 0} sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
          </div>
        ) : null,
      )}
      <div aria-hidden className="absolute inset-0 z-[3] bg-gradient-to-t from-cd-deep/60 via-transparent to-cd-deep/10" />

      {slide?.caption && (
        <p aria-live="polite" className="absolute left-5 top-5 z-[4] inline-flex items-center gap-2 rounded-full bg-cd-paper/95 py-2 pl-2 pr-4 text-[13px] font-bold text-cd-deep shadow-cd backdrop-blur">
          <span className="flex size-7 items-center justify-center rounded-full bg-cd-turmeric text-[11px] tabular-nums text-cd-deep">{String(active + 1).padStart(2, "0")}</span>
          {slide.caption}
        </p>
      )}

      {count > 1 && (
        <div className="absolute right-4 top-1/2 z-[4] flex -translate-y-1/2 flex-col items-center gap-2 rounded-full bg-cd-deep/35 px-1.5 py-3 backdrop-blur-md">
          <ul className="flex flex-col gap-1" aria-label="Photos">
            {slides.map((s, i) => (
              <li key={s.src}>
                <button type="button" onClick={() => go(i)} aria-label={`Show photo ${i + 1} of ${count}${s.caption ? `: ${s.caption}` : ""}`} aria-current={i === active} className="block px-2 py-1">
                  <span className="block h-9 w-[3px] overflow-hidden rounded-full bg-white/30">
                    <span
                      key={i === active ? `on-${active}-${paused}` : "off"}
                      className={cn("block w-full rounded-full bg-cd-turmeric-2", i === active ? (paused || !loadAll ? "h-full" : "cd-progress h-full") : "h-0")}
                      style={{ ["--cd-interval" as string]: `${interval}ms` }}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play the photos" : "Pause the photos"}
            className="mt-1 flex size-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            {paused ? <Play aria-hidden className="size-3.5" /> : <Pause aria-hidden className="size-3.5" />}
          </button>
        </div>
      )}
    </div>
  );
}
