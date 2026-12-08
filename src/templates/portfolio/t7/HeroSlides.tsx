"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Blush hero background: the skin photos, full width, one after another
 * with a slow zoom (Ken Burns) and a cross-fade. Only the first photo loads
 * with the page; the others load once it has settled. Dots to jump to a
 * photo, and a pause button (also paused while the tab is hidden).
 */
export function HeroSlides({ slides, interval = 6500 }: { slides: { src: string; alt: string }[]; interval?: number }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loadAll, setLoadAll] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoadAll(true), 1600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (paused || slides.length < 2 || !loadAll) return;
    const t = setInterval(() => {
      if (!document.hidden) setActive((a) => (a + 1) % slides.length);
    }, interval);
    return () => clearInterval(t);
  }, [paused, slides.length, interval, loadAll]);

  return (
    <>
      <div aria-hidden className="absolute inset-0 -z-20 overflow-hidden bg-bs-wine">
        {slides.map((s, i) =>
          i === 0 || loadAll ? (
            <div key={s.src} data-active={i === active} className="bs-slide absolute inset-0">
              <Image src={s.src} alt="" fill priority={i === 0} sizes="100vw" className="bs-kenburns object-cover" />
            </div>
          ) : null,
        )}
      </div>
      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-bs-wine/55 py-1.5 pl-4 pr-1.5 backdrop-blur-md">
          <span className="sr-only" aria-live="polite">
            Photo {active + 1} of {slides.length}: {slides[active]!.alt}
          </span>
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}: ${s.alt}`}
              aria-current={i === active ? "true" : undefined}
              className="flex h-6 items-center"
            >
              <span className={cn("block h-1.5 rounded-full transition-all duration-500", i === active ? "w-7 bg-bs-gold-soft" : "w-1.5 bg-white/50 hover:bg-white")} />
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play the photos" : "Pause the photos"}
            className="ml-1 flex size-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            {paused ? <Play aria-hidden className="size-3.5" /> : <Pause aria-hidden className="size-3.5" />}
          </button>
        </div>
      )}
    </>
  );
}
