"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import type { StockPhoto } from "@/templates/shared/specialty-photos";

/**
 * Lumen's hero photos: one large rounded photo that cross-fades to the next,
 * with its caption and dots along the bottom. Still for reduced-motion
 * visitors and hidden tabs; only the first photo loads eagerly.
 */
export function PhotoFrame({ slides, interval = 6000 }: { slides: StockPhoto[]; interval?: number }) {
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const t = window.setTimeout(() => setLoaded(slides.length), 1600);
    return () => window.clearTimeout(t);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") setActive((a) => (a + 1) % slides.length);
    }, interval);
    return () => window.clearInterval(t);
  }, [active, paused, slides.length, interval]);

  const current = slides[active];

  return (
    <div className="relative h-[300px] overflow-hidden rounded-[32px] bg-lm-lilac shadow-lm-lg ring-[6px] ring-white sm:h-[400px] lg:h-[480px] short:h-[min(400px,calc(100svh-240px))]">
      {slides.map((s, i) => (
        <div key={s.src} className="lm-slide absolute inset-0" data-active={i === active}>
          {i < loaded && <Image src={s.src} alt={i === active ? s.alt : ""} fill priority={i === 0} sizes="(min-width: 1024px) 560px, 92vw" className="object-cover" />}
        </div>
      ))}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-lm-ink/75 to-transparent" />

      {slides.length > 1 && (
        <div className="absolute inset-x-5 top-5 flex items-center justify-end gap-2">
          <span className="flex items-center rounded-full bg-lm-ink/45 px-2 backdrop-blur" role="group" aria-label="Photos">
            {slides.map((s, i) => (
              <button
                key={s.src}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Photo ${i + 1} of ${slides.length}`}
                aria-current={i === active ? "true" : undefined}
                className="flex h-8 min-w-5 items-center justify-center"
              >
                <span className={cn("block h-1.5 rounded-full transition-all duration-500", i === active ? "w-5 bg-white" : "w-1.5 bg-white/55")} />
              </button>
            ))}
          </span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play the photos" : "Pause the photos"}
            className="flex size-8 items-center justify-center rounded-full bg-lm-ink/45 text-white backdrop-blur transition hover:bg-lm-ink/70"
          >
            {paused ? <Play aria-hidden className="size-3.5" /> : <Pause aria-hidden className="size-3.5" />}
          </button>
        </div>
      )}
      <p aria-live="polite" className="absolute bottom-5 right-6 max-w-[45%] text-right font-display text-lg font-medium leading-tight text-white sm:text-xl">
        {current?.caption ?? ""}
      </p>
    </div>
  );
}
