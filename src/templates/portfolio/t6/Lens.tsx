"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import type { StockPhoto } from "@/templates/shared/specialty-photos";

/** Tick marks of the measuring ring: every 6°, longer every 30°. */
const TICKS = Array.from({ length: 60 }, (_, i) => i * 6);

/**
 * Lumen's hero "lens": the slideshow inside a circle, like the view through a
 * dermatoscope, with a slowly turning measuring ring, a light sweeping across
 * and a caption that names the photo. Photos come into focus as they change.
 * Still for reduced-motion visitors and hidden tabs; only the first photo
 * loads eagerly.
 */
export function Lens({ slides, interval = 6000 }: { slides: StockPhoto[]; interval?: number }) {
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState(1);
  const [paused, setPaused] = useState(false);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) setPaused(true);
    const t = window.setTimeout(() => setLoaded(slides.length), 1600);
    return () => window.clearTimeout(t);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const t = window.setTimeout(() => {
      if (document.visibilityState === "visible") setActive((a) => (a + 1) % slides.length);
    }, interval);
    return () => window.clearTimeout(t);
  }, [active, paused, slides.length, interval]);

  const current = slides[active];

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[min(520px,88vw)]">
      {/* Measuring ring */}
      <svg aria-hidden viewBox="0 0 200 200" className="lm-turn absolute inset-0 size-full text-lm-iris/45">
        {TICKS.map((a) => (
          <line
            key={a}
            x1="100"
            y1={a % 30 === 0 ? 2 : 4.5}
            x2="100"
            y2="8"
            stroke="currentColor"
            strokeWidth={a % 30 === 0 ? 1.1 : 0.6}
            strokeLinecap="round"
            transform={`rotate(${a} 100 100)`}
          />
        ))}
      </svg>
      <svg aria-hidden viewBox="0 0 200 200" className="lm-turn-rev absolute inset-[5%] size-[90%] text-lm-peach">
        <circle cx="100" cy="100" r="98" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 5" />
      </svg>

      {/* The view */}
      <div className="absolute inset-[9%] overflow-hidden rounded-full bg-lm-lilac shadow-lm-lg ring-[6px] ring-white">
        {slides.map((s, i) => (
          <div key={s.src} className="lm-slide absolute inset-0" data-active={i === active}>
            {i < loaded && <Image src={s.src} alt={i === active ? s.alt : ""} fill priority={i === 0} sizes="(min-width: 1024px) 440px, 80vw" className="object-cover" />}
          </div>
        ))}
        <div aria-hidden className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_50%,transparent_58%,rgb(35_28_71/0.35)_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
          <div className="lm-sheen absolute -inset-y-1/4 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        </div>
        {/* Crosshair */}
        <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full text-white/60">
          <path d="M50 40 V46 M50 54 V60 M40 50 H46 M54 50 H60" stroke="currentColor" strokeWidth="0.5" strokeLinecap="round" />
        </svg>
      </div>

      {/* Caption and controls */}
      {slides.length > 1 && (
        <div className="absolute inset-x-0 -bottom-2 flex justify-center">
          <div className="flex items-center gap-2 rounded-full bg-white/95 py-1.5 pl-4 pr-1.5 text-sm shadow-lm ring-1 ring-lm-line backdrop-blur">
            <span aria-live="polite" className="max-w-[46vw] truncate font-semibold text-lm-ink sm:max-w-[220px]">
              {current?.caption ?? current?.alt}
            </span>
            <span className="flex items-center gap-1" role="group" aria-label="Photos">
              {slides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Photo ${i + 1} of ${slides.length}`}
                  aria-current={i === active ? "true" : undefined}
                  className="flex size-6 items-center justify-center"
                >
                  <span className={cn("block h-1.5 rounded-full transition-all duration-500", i === active ? "w-4 bg-lm-iris" : "w-1.5 bg-lm-lilac-2")} />
                </button>
              ))}
            </span>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play the photos" : "Pause the photos"}
              className="flex size-8 items-center justify-center rounded-full bg-lm-lilac text-lm-iris transition hover:bg-lm-lilac-2"
            >
              {paused ? <Play aria-hidden className="size-3.5" /> : <Pause aria-hidden className="size-3.5" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
