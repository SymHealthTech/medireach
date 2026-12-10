"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";

export interface Print {
  src: string;
  alt: string;
  caption?: string;
}

/**
 * Sepia hero: a contact sheet. The doctor's portrait as the large print, two
 * remedy prints beside it, and a card between them (the children's
 * `portrait` and `card`). Every print develops from sepia into colour as the
 * page opens, like a photograph in a darkroom tray; then the two remedy
 * prints take turns to show the next photo, each developing in the same way.
 *
 * Phones: the portrait across the top, the two prints side by side, the
 * card under them. The next photos load as they are needed; each starts dark, so
 * it develops while it arrives. Paused while the tab is hidden, and still for
 * reduced motion; a button pauses it too.
 */
export function Darkroom({ prints, portrait, card, interval = 6500 }: { prints: Print[]; portrait: React.ReactNode; card: React.ReactNode; interval?: number }) {
  const [turn, setTurn] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loadAll, setLoadAll] = useState(false);
  const count = prints.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const t = window.setTimeout(() => setLoadAll(true), 2600);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (paused || !loadAll || count < 3) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") setTurn((n) => n + 1);
    }, interval);
    return () => window.clearInterval(t);
  }, [paused, loadAll, count, interval]);

  // Print slot 0 shows photos 0, 2, 4…; slot 1 shows 1, 3, 5…; the slots change on alternate turns.
  const shown = (slot: 0 | 1) => {
    const changes = Math.floor((turn + (slot === 0 ? 1 : 0)) / 2);
    return (slot + changes * 2) % count;
  };

  const plate = (slot: 0 | 1) => {
    const i = shown(slot);
    const p = prints[i];
    if (!p) return null;
    return (
      <figure className="relative min-h-0 overflow-hidden rounded-[6px] bg-se-umber shadow-se ring-1 ring-se-line max-lg:aspect-square">
        <div key={`${slot}-${i}`} className="se-develop absolute inset-0">
          <div className="se-drift absolute inset-0">
            <Image src={p.src} alt={p.alt} fill priority={i < 2} sizes="(min-width: 1024px) 300px, 50vw" className="object-cover" />
          </div>
        </div>
        <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-se-ink/80 to-transparent px-3 pb-2.5 pt-8 text-white">
          <span className="shrink-0 whitespace-nowrap font-display text-[13px] italic text-se-sepia-2">Plate {i + 2}</span>
          {p.caption && <span className="truncate text-[11px] font-bold uppercase tracking-[0.16em]">{p.caption}</span>}
        </figcaption>
        {slot === 1 && count > 2 && (
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? "Play the photos" : "Pause the photos"}
            className="absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-full bg-se-ink/60 text-white backdrop-blur transition hover:bg-se-ink"
          >
            {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
          </button>
        )}
      </figure>
    );
  };

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:h-[min(580px,calc(100svh-190px))] lg:min-h-[480px] lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <div className="relative col-span-2 aspect-[4/5] overflow-hidden rounded-[6px] bg-se-umber shadow-se-lg ring-1 ring-se-line sm:aspect-[5/4] lg:col-span-1 lg:row-span-3 lg:aspect-auto">
        <div className="se-develop absolute inset-0">{portrait}</div>
        <span aria-hidden className="absolute left-3 top-3 rounded-sm bg-se-vellum/90 px-2 py-0.5 font-display text-[13px] italic text-se-umber">Plate 1</span>
      </div>
      {plate(0)}
      <div className={cn("col-span-2 lg:col-span-1", "order-last lg:order-none")}>{card}</div>
      {plate(1)}
    </div>
  );
}
