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

/** Where each photo's drop falls (x %, y %), so the spreading circle starts somewhere new each time. */
const DROPS: readonly [number, number][] = [
  [70, 42],
  [24, 64],
  [82, 72],
  [46, 28],
];

/**
 * Cobalt hero: homoeopathy photos across the whole width. Each new photo
 * spreads over the last from a drop, a circle growing from a point with two
 * ripple rings, and drifts slowly closer while it shows. A navy wash keeps
 * the words readable (deepest at the left and the foot). The page's words
 * and prescription card are the children, in front. Along the foot: the
 * photo's number and caption over a line that fills while it shows, a
 * globule for each photo, and previous / next / pause.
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
  const drop = DROPS[active % DROPS.length]!;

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

  const current = slides[active];

  return (
    <div className="relative isolate overflow-hidden bg-cb-ink">
      {/* Photos */}
      <div className="absolute inset-0 -z-20">
        {slides.map((s, i) => {
          const [x, y] = DROPS[i % DROPS.length]!;
          return i === 0 || loadAll ? (
            <div
              key={s.src}
              data-state={i === active ? "on" : i === prev ? "was" : "off"}
              className="cb-slide absolute inset-0 overflow-hidden"
              style={{ ["--x" as string]: `${x}%`, ["--y" as string]: `${y}%` }}
            >
              <div className="cb-zoom">
                <Image
                  src={s.src}
                  alt={i === active ? s.alt : ""}
                  aria-hidden={i !== active ? true : undefined}
                  fill
                  priority={i === 0}
                  loading={i === 0 ? "eager" : undefined}
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
            </div>
          ) : null;
        })}
        {/* Ripples from the drop, each time a new photo comes in */}
        {prev !== null && (
          <div key={`ripple-${active}`} aria-hidden className="absolute z-[3]" style={{ left: `${drop[0]}%`, top: `${drop[1]}%` }}>
            <span className="cb-ripple" />
            <span className="cb-ripple" />
          </div>
        )}
      </div>
      {/* The navy wash: solid enough on phones, deepest behind the words on wide screens, and a dark foot for the controls */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-cb-ink/[0.8] lg:bg-transparent lg:bg-[linear-gradient(98deg,rgb(14_28_51/0.94)_0%,rgb(14_28_51/0.8)_40%,rgb(22_42_73/0.42)_68%,rgb(14_28_51/0.5)_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-52 bg-gradient-to-t from-cb-ink/95 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-cb-ink/80 to-transparent" />

      {children}

      {count > 1 && (
        <div className="relative mx-auto max-w-[1240px] px-4 pb-6 sm:px-6">
          <div className="flex items-end gap-4 sm:gap-6">
            <div className="min-w-0 flex-1" aria-live="polite">
              <p className="flex items-baseline gap-3 text-white">
                <span className="text-[13px] font-extrabold tabular-nums text-cb-arnica-2">
                  {String(active + 1).padStart(2, "0")}
                  <span className="text-white/40"> / {String(count).padStart(2, "0")}</span>
                </span>
                {current?.caption && <span className="truncate text-[12px] font-bold uppercase tracking-[0.18em] text-white/85">{current.caption}</span>}
              </p>
              <span className="mt-2.5 block h-[2px] overflow-hidden rounded-full bg-white/15">
                <span
                  key={`p-${active}-${paused}-${loadAll}`}
                  className={cn("block h-full w-full rounded-full bg-cb-arnica", paused || !loadAll ? "" : "cb-progress")}
                  style={{ ["--cb-interval" as string]: `${interval}ms` }}
                />
              </span>
            </div>
            <ol className="flex shrink-0 items-center gap-1" aria-label="Photos">
              {slides.map((s, i) => (
                <li key={s.src}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Show photo ${i + 1} of ${count}${s.caption ? `: ${s.caption}` : ""}`}
                    aria-current={i === active}
                    className="flex size-8 items-center justify-center"
                  >
                    <span className={cn("cb-globule cb-move block", i === active ? "size-[14px]" : "size-[9px] opacity-60 hover:opacity-100")} />
                  </button>
                </li>
              ))}
            </ol>
            <div className="flex shrink-0 items-center gap-2">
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
