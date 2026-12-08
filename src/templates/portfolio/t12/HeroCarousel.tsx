"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";

export interface HeroSlide {
  src: string;
  alt: string;
  caption?: string;
}

/**
 * Neem hero: Ayurveda photos across the whole width, one after another, each
 * drifting slowly closer while it shows, under a forest-green wash that keeps
 * the words readable (darkest on the left, where they sit). The page's own
 * words and portrait are the children, in front. At the bottom: the photo's
 * caption and number, a progress line for each photo, previous / next and
 * pause. Only the first photo loads with the page; the others once it has
 * settled. Paused while the tab is hidden, and still for reduced motion.
 */
export function HeroCarousel({ slides, interval = 7000, children }: { slides: HeroSlide[]; interval?: number; children: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loadAll, setLoadAll] = useState(false);
  const [tick, setTick] = useState(0);
  const count = slides.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const t = window.setTimeout(() => setLoadAll(true), 1500);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (paused || count < 2 || !loadAll) return;
    const t = window.setTimeout(() => {
      // A hidden tab keeps its photo; check again after another interval.
      if (document.visibilityState === "visible") setActive((a) => (a + 1) % count);
      else setTick((n) => n + 1);
    }, interval);
    return () => window.clearTimeout(t);
  }, [active, tick, paused, count, interval, loadAll]);

  const go = useCallback((i: number) => setActive(((i % count) + count) % count), [count]);
  const slide = slides[active];

  return (
    <div className="relative isolate overflow-hidden bg-nm-forest">
      {/* Photos */}
      <div className="absolute inset-0 -z-20">
        {slides.map((s, i) =>
          i === 0 || loadAll ? (
            <div key={s.src} data-active={i === active} className="nm-slide absolute inset-0 overflow-hidden">
              <Image src={s.src} alt={i === active ? s.alt : ""} fill priority={i === 0} sizes="100vw" className="object-cover" />
            </div>
          ) : null,
        )}
      </div>
      {/* The green wash: deep behind the words, lighter over the photo, and a dark foot for the controls */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-nm-forest/75 lg:bg-transparent lg:bg-[linear-gradient(100deg,rgb(15_42_29/0.9)_0%,rgb(15_42_29/0.7)_40%,rgb(15_42_29/0.3)_68%,rgb(15_42_29/0.45)_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-nm-forest/90 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-nm-forest/70 to-transparent" />

      {children}

      {count > 1 && (
        <div className="relative mx-auto max-w-[1240px] px-4 pb-7 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/15 pt-5">
            <p className="flex min-w-0 items-baseline gap-3 text-white" aria-live="polite">
              <span className="font-display text-[22px] font-medium tabular-nums text-nm-gold-2">{String(active + 1).padStart(2, "0")}</span>
              <span className="text-sm text-white/50">/ {String(count).padStart(2, "0")}</span>
              {slide?.caption && <span className="truncate text-sm font-semibold uppercase tracking-[0.18em] text-white/85">{slide.caption}</span>}
            </p>
            <ul className="order-3 flex w-full gap-2 sm:order-none sm:ml-auto sm:w-auto" aria-label="Photos">
              {slides.map((s, i) => (
                <li key={s.src} className="flex-1 sm:w-14 sm:flex-none">
                  <button type="button" onClick={() => go(i)} aria-label={`Show photo ${i + 1} of ${count}${s.caption ? `: ${s.caption}` : ""}`} aria-current={i === active} className="block w-full py-2">
                    <span className="block h-[3px] overflow-hidden rounded-full bg-white/20">
                      <span
                        key={i === active ? `on-${active}-${paused}` : "off"}
                        className={cn("block h-full rounded-full bg-nm-gold", i === active ? (paused || !loadAll ? "w-full" : "nm-progress w-full") : i < active ? "w-full opacity-50" : "w-0")}
                        style={{ ["--nm-interval" as string]: `${interval}ms` }}
                      />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="ml-auto flex items-center gap-2 sm:ml-0">
              <button type="button" onClick={() => go(active - 1)} aria-label="Previous photo" className="flex size-10 items-center justify-center rounded-full text-white ring-1 ring-white/25 transition hover:bg-white/10">
                <ChevronLeft aria-hidden className="size-4" />
              </button>
              <button type="button" onClick={() => go(active + 1)} aria-label="Next photo" className="flex size-10 items-center justify-center rounded-full text-white ring-1 ring-white/25 transition hover:bg-white/10">
                <ChevronRight aria-hidden className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play the photos" : "Pause the photos"}
                className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
