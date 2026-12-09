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

const SLATS = 5;

/**
 * Tamra hero: Ayurveda photos across the whole width. Each new photo opens
 * over the last in five vertical slats, alternately from the top and the
 * bottom like the leaves of a carved door, and drifts slowly closer while it
 * shows. A madder-maroon wash keeps the words readable (deepest at the left
 * and the foot). The page's words and profile card are the children, in
 * front. Along the foot: a numbered tab for each photo with its caption,
 * whose line fills while it shows, and previous / next / pause.
 *
 * Only the first photo loads with the page; the others once it has settled.
 * Paused while the tab is hidden, and still for reduced motion.
 */
export function HeroSlides({ slides, interval = 7500, children }: { slides: HeroSlide[]; interval?: number; children: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [loadAll, setLoadAll] = useState(false);
  const [tick, setTick] = useState(0);
  const count = slides.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const t = window.setTimeout(() => setLoadAll(true), 1500);
    return () => window.clearTimeout(t);
  }, []);

  const go = useCallback(
    (i: number) => {
      const next = ((i % count) + count) % count;
      if (next === active) return;
      setPrev(active);
      setActive(next);
    },
    [active, count],
  );

  useEffect(() => {
    if (paused || count < 2 || !loadAll) return;
    const t = window.setTimeout(() => {
      // A hidden tab keeps its photo; check again after another interval.
      if (document.visibilityState === "visible") go(active + 1);
      else setTick((n) => n + 1);
    }, interval);
    return () => window.clearTimeout(t);
  }, [active, tick, paused, count, interval, loadAll, go]);

  return (
    <div className="relative isolate overflow-hidden bg-tm-deep">
      {/* Photos */}
      <div className="absolute inset-0 -z-20">
        {slides.map((s, i) =>
          i === 0 || loadAll ? (
            <div key={s.src} data-state={i === active ? "on" : i === prev ? "was" : "off"} className="tm-slide absolute inset-0 overflow-hidden">
              <div className="tm-zoom">
                {Array.from({ length: SLATS }, (_, k) => (
                  <div
                    key={k}
                    className="tm-slat"
                    style={{
                      ["--l" as string]: `${(k * 100) / SLATS}%`,
                      ["--r" as string]: `${((k + 1) * 100) / SLATS + (k < SLATS - 1 ? 0.1 : 0)}%`,
                      ["--t0" as string]: k % 2 ? "100%" : "0%",
                      ["--b0" as string]: k % 2 ? "0%" : "100%",
                      ["--d" as string]: `${k * 90}ms`,
                    }}
                  >
                    <Image
                      src={s.src}
                      alt={k === 0 && i === active ? s.alt : ""}
                      aria-hidden={k > 0 || i !== active ? true : undefined}
                      fill
                      priority={i === 0 && k === 0}
                      loading={i === 0 ? "eager" : undefined}
                      sizes="100vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : null,
        )}
      </div>
      {/* The maroon wash: solid enough on phones, deepest behind the words on wide screens, and a dark foot for the tabs */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-tm-deep/[0.78] lg:bg-transparent lg:bg-[linear-gradient(95deg,rgb(42_16_18/0.93)_0%,rgb(42_16_18/0.78)_38%,rgb(58_22_26/0.4)_66%,rgb(42_16_18/0.55)_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-tm-deep/95 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-tm-deep/80 to-transparent" />

      {children}

      {count > 1 && (
        <div className="relative mx-auto max-w-[1240px] px-4 pb-6 sm:px-6">
          <div className="flex items-stretch gap-4">
            <ol className="tm-scroll -mx-1 flex min-w-0 flex-1 gap-1 overflow-x-auto px-1" aria-label="Photos">
              {slides.map((s, i) => (
                <li key={s.src} className="min-w-[44%] flex-1 sm:min-w-0">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Show photo ${i + 1} of ${count}${s.caption ? `: ${s.caption}` : ""}`}
                    aria-current={i === active}
                    className={cn("group block w-full pt-3 text-left transition", i === active ? "text-white" : "text-white/55 hover:text-white/85")}
                  >
                    <span className="block h-[2px] overflow-hidden bg-white/20">
                      <span
                        key={i === active ? `on-${active}-${paused}-${loadAll}` : "off"}
                        className={cn("block h-full w-full bg-tm-gold", i === active ? (paused || !loadAll ? "" : "tm-progress") : "scale-x-0")}
                        style={{ ["--tm-interval" as string]: `${interval}ms` }}
                      />
                    </span>
                    <span className="mt-2.5 flex items-baseline gap-2.5">
                      <span className={cn("font-display text-[15px] font-semibold tabular-nums", i === active ? "text-tm-gold-2" : "")}>{String(i + 1).padStart(2, "0")}</span>
                      {s.caption && <span className="truncate text-[12px] font-semibold uppercase tracking-[0.16em]">{s.caption}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="flex shrink-0 items-end gap-2">
              <button type="button" onClick={() => go(active - 1)} aria-label="Previous photo" className="hidden size-10 items-center justify-center rounded-full text-white ring-1 ring-white/25 transition hover:bg-white/10 sm:flex">
                <ChevronLeft aria-hidden className="size-4" />
              </button>
              <button type="button" onClick={() => go(active + 1)} aria-label="Next photo" className="hidden size-10 items-center justify-center rounded-full text-white ring-1 ring-white/25 transition hover:bg-white/10 sm:flex">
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
