"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import type { StockPhoto } from "@/templates/shared/specialty-photos";

/**
 * Terra's band under the hero: the skin photos behind a charcoal wash,
 * cross-fading one after another, with the photo's caption in front. The band
 * is low and wide, so on large screens the photo fills the right side and
 * fades into the charcoal (full width would crop the faces away).
 * Fixed height, so the page never jumps. Still for reduced-motion visitors
 * and hidden tabs. The photos are below the first screen, so they all load
 * lazily.
 */
export function PhotoBand({ slides, interval = 5500 }: { slides: StockPhoto[]; interval?: number }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") setActive((a) => (a + 1) % slides.length);
    }, interval);
    return () => window.clearInterval(t);
  }, [active, paused, slides.length, interval]);

  const current = slides[active];

  return (
    <div className="relative isolate h-[236px] overflow-hidden bg-tr-ink text-white lg:h-[264px]">
      {slides.map((s, i) => (
        <div key={s.src} className={cn("absolute inset-y-0 left-0 right-0 -z-20 lg:left-[42%] transition-opacity duration-[1400ms] ease-in-out motion-reduce:transition-none", i === active ? "opacity-100" : "opacity-0")}>
          <Image src={s.src} alt={i === active ? s.alt : ""} fill sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover object-[50%_22%]" />
        </div>
      ))}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-tr-ink/90 via-tr-ink/60 to-tr-ink/25 lg:from-tr-ink lg:from-[42%] lg:via-tr-ink/55 lg:via-[62%] lg:to-tr-ink/15" />
      <div className="mx-auto flex h-full max-w-[1228px] flex-col justify-center px-4 sm:px-6">
        <p className="text-[11.5px] font-bold uppercase tracking-[0.24em] text-tr-clay-soft">
          <span className="tabular-nums">
            {String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
        </p>
        {current?.caption && (
          <p aria-live="polite" className="mt-3 text-[30px] font-bold leading-tight tracking-[-0.03em] sm:text-[40px]">
            {current.caption}
          </p>
        )}
        {slides.length > 1 && (
          <div className="mt-5 flex items-center gap-3">
            <span className="flex items-center gap-1.5" role="group" aria-label="Photos">
              {slides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Photo ${i + 1} of ${slides.length}`}
                  aria-current={i === active ? "true" : undefined}
                  className="flex h-8 items-center"
                >
                  <span className={cn("block h-1 rounded-full transition-all duration-500", i === active ? "w-12 bg-tr-clay-soft" : "w-7 bg-white/35 hover:bg-white/60")} />
                </button>
              ))}
            </span>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play the photos" : "Pause the photos"}
              className="flex size-8 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25"
            >
              {paused ? <Play aria-hidden className="size-3.5" /> : <Pause aria-hidden className="size-3.5" />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
