"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CalendarCheck, Clock3, ExternalLink } from "lucide-react";
import { HOME } from "@/content/marketing";
import { cn } from "@/lib/cn";
import type { HeroSlide } from "@/lib/home-gallery";
import { BrowserFrame, PhoneShot, Shot } from "./ScreenFrames";

const EVERY = 5200;

/**
 * Hero visual: a browser and a phone showing real demo websites, changing
 * every few seconds (crossfade), with floating "appointment request" and
 * "open now" cards. Slides load as they come up; the first is preloaded.
 * Pauses while hovered, and stays on the first slide with reduced motion.
 */
export function HeroShowcase({ slides, chip }: { slides: HeroSlide[]; /** Small floating chip at the top (default: "Open now"). */ chip?: ReactNode }) {
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => {
      const next = (i + 1) % slides.length;
      setI(next);
      setSeen((s) => Math.max(s, next + 1));
    }, EVERY);
    return () => window.clearTimeout(t);
  }, [i, paused, slides.length]);

  // The next slide's images start loading one slide ahead.
  const mounted = Math.min(slides.length, seen + 1);
  const s = slides[i]!;
  const H = HOME.hero;

  return (
    <div className="relative mx-auto w-full max-w-[640px] pb-10 pr-6 sm:pr-16 lg:pb-14" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {/* Soft glow and rings behind the devices. */}
      <div aria-hidden className="absolute -inset-x-10 -inset-y-6 -z-10 rounded-[48px] bg-[radial-gradient(closest-side,rgb(14_124_123/0.18),transparent)]" />
      <div aria-hidden className="mr-spin-slow absolute -right-6 -top-10 -z-10 size-48 rounded-full border border-dashed border-lagoon/30" />

      <div className="mr-enter" style={{ ["--d" as string]: "120ms" }}>
        <BrowserFrame url={s.url}>
          {slides.slice(0, mounted).map((x, k) => (
            <div key={x.desktop} className={cn("absolute inset-0 transition-opacity duration-700", k === i ? "opacity-100" : "opacity-0")}>
              <Shot src={x.desktop} sizes="(min-width: 1024px) 640px, 92vw" priority={k === 0} />
            </div>
          ))}
        </BrowserFrame>
      </div>

      {/* Phone, overlapping the browser's bottom-right corner. */}
      <div className="mr-enter absolute bottom-0 right-0" style={{ ["--d" as string]: "260ms" }}>
        <div className="float-gentle relative">
          {slides.slice(0, mounted).map((x, k) => (
            <div key={x.phone} className={cn("transition-opacity duration-700", k === 0 ? "relative" : "absolute inset-0", k === i ? "opacity-100" : "opacity-0")}>
              <PhoneShot src={x.phone} width={132} className="sm:w-[140px]! lg:w-[150px]!" sizes="300px" priority={k === 0} />
            </div>
          ))}
        </div>
      </div>

      {/* Floating cards (demo details). */}
      <div aria-hidden className="mr-enter absolute -left-3 top-[38%] hidden sm:block lg:-left-10" style={{ ["--d" as string]: "420ms" }}>
        <div className="mr-float-alt flex items-center gap-3 rounded-2xl bg-white/95 py-2.5 pl-2.5 pr-4 shadow-[0_18px_40px_-12px_rgb(10_63_63/0.35)] ring-1 ring-ink/5 backdrop-blur">
          <span className="relative flex size-9 items-center justify-center rounded-xl bg-marigold text-white">
            <CalendarCheck className="size-[18px]" strokeWidth={2} />
            <span className="absolute -right-1 -top-1 size-3 rounded-full bg-leaf ring-2 ring-white" />
          </span>
          <span className="leading-tight">
            <span className="block text-[13px] font-semibold text-ink">{H.request.title}</span>
            <span className="block text-xs text-muted-foreground">{H.request.who}</span>
          </span>
        </div>
      </div>
      <div aria-hidden className="mr-enter absolute -top-4 left-[12%] hidden sm:block" style={{ ["--d" as string]: "520ms" }}>
        <div className="float-gentle flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-leaf-text shadow-[0_12px_30px_-10px_rgb(10_63_63/0.35)] ring-1 ring-ink/5">
          <span className="relative flex size-2">
            <span className="mr-ping absolute inset-0 rounded-full bg-leaf" />
            <span className="relative size-2 rounded-full bg-leaf" />
          </span>
          {chip ?? (
            <>
              <Clock3 className="size-3.5" strokeWidth={2.25} /> {H.open}
            </>
          )}
        </div>
      </div>

      {/* Which design is showing, with a link to its demo and a dot per slide. */}
      <div className="mr-enter mt-4 flex flex-wrap items-center gap-x-3 gap-y-2" style={{ ["--d" as string]: "600ms" }}>
        <a
          href={s.demoHref}
          target="_blank"
          rel="noopener"
          className="group inline-flex min-h-9 items-center gap-2 rounded-full bg-white px-3 text-sm shadow-soft ring-1 ring-ink/10 transition hover:ring-lagoon/40"
        >
          <span className="flex -space-x-1">
            {s.swatches?.map((c) => (
              <span key={c} className="size-3.5 rounded-full ring-2 ring-white" style={{ background: c }} />
            ))}
          </span>
          <span className="font-semibold text-ink">{s.name}</span>
          <span className="hidden text-muted-foreground sm:inline">· {s.label}</span>
          <ExternalLink aria-hidden className="size-3.5 text-lagoon transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
          <span className="sr-only">({H.designLabel}, opens in a new tab)</span>
        </a>
        <div role="group" aria-label="Demo websites" className="flex items-center gap-1.5">
          {slides.map((x, k) => (
            <button
              key={x.desktop}
              type="button"
              aria-label={`Show ${x.name} (${x.label})`}
              aria-pressed={k === i}
              onClick={() => {
                setI(k);
                setSeen((v) => Math.max(v, k + 1));
              }}
              className="flex h-6 items-center"
            >
              <span className={cn("block h-1.5 rounded-full transition-all duration-300", k === i ? "w-6 bg-lagoon" : "w-1.5 bg-ink/20 hover:bg-ink/40")} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
