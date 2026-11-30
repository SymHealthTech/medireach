"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";

export interface HeroSlide {
  src: string;
  alt: string;
}

const INTERVAL_MS = 6500;

/**
 * Clinic design hero background: each photo comes in over the last one (the
 * design's `slideClass`: Bright Care sweeps in on a slant, Fresh Wellness
 * opens from the centre) and settles from a gentle zoom. Progress
 * bars bottom-right double as controls, with a pause button. Still for
 * reduced-motion visitors and hidden tabs; only the first photo loads eagerly.
 */
export function HeroSlides({
  slides,
  slideClass = "bc-slide",
  controlsClass = "bottom-24 right-4 sm:right-6 lg:bottom-28 lg:right-10",
  barClass = "bg-white/35 hover:bg-white/60",
  pauseClass = "text-white ring-white/35 hover:bg-white/15",
  imageClass,
}: {
  slides: HeroSlide[];
  /** The slide transition (globals.css): "bc-slide" sweeps in on a slant, "fw-slide" opens from the centre. */
  slideClass?: string;
  /** Where the controls sit, and their colours over the photos. */
  controlsClass?: string;
  barClass?: string;
  pauseClass?: string;
  /** Extra classes on each photo (Emerald Care turns them black and white so its veil tints every crop the same). */
  imageClass?: string;
}) {
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [loaded, setLoaded] = useState(1);
  const [paused, setPaused] = useState(false);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) setPaused(true);
    const t = window.setTimeout(() => setLoaded(slides.length), 1500);
    return () => window.clearTimeout(t);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const t = window.setTimeout(() => {
      if (document.visibilityState !== "visible") return;
      setPrev(active);
      setActive((active + 1) % slides.length);
    }, INTERVAL_MS);
    return () => window.clearTimeout(t);
  }, [active, paused, slides.length]);

  const go = (i: number) => {
    if (i === active) return;
    setPrev(active);
    setActive(i);
  };

  return (
    <>
      <div className="absolute inset-0 overflow-hidden bg-bc-navy">
        {slides.map((s, i) => (
          <div key={s.src} className={cn(slideClass, "absolute inset-0 overflow-hidden")} data-active={i === active} data-prev={i === prev && i !== active}>
            {i < loaded && <Image src={s.src} alt={i === active ? s.alt : ""} fill priority={i === 0} sizes="100vw" className={cn("object-cover", imageClass)} />}
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <div className={cn("absolute z-20 hidden items-center gap-3 md:flex", controlsClass)}>
          <ul className="flex items-center gap-1.5">
            {slides.map((s, i) => (
              <li key={s.src}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show photo ${i + 1} of ${slides.length}`}
                  aria-current={i === active}
                  className={cn("relative block h-1.5 overflow-hidden rounded-full transition-all duration-500", barClass, i === active ? "w-12" : "w-5")}
                >
                  {i === active && (
                    <span
                      key={`p-${active}-${paused}`}
                      className={cn("absolute inset-0 rounded-full bg-bc-coral", !paused && "bc-progress")}
                      style={{ ["--bc-interval" as string]: `${INTERVAL_MS}ms` }}
                    />
                  )}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play background photos" : "Pause background photos"}
            className={cn("flex size-8 items-center justify-center rounded-full ring-1 transition", pauseClass)}
          >
            {paused ? <Play aria-hidden className="size-3.5" fill="currentColor" /> : <Pause aria-hidden className="size-3.5" fill="currentColor" />}
          </button>
        </div>
      )}
    </>
  );
}
