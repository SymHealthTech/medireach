"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";

/** Where each card sits: the front card straight, the ones behind fanned out. */
const PLACES = [
  "z-[3] translate-x-0 translate-y-0 rotate-[-3deg]",
  "z-[2] translate-x-[14%] -translate-y-[10%] rotate-[5deg]",
  "z-[1] translate-x-[26%] -translate-y-[18%] rotate-[11deg] opacity-80",
  "z-0 translate-x-[26%] -translate-y-[18%] rotate-[11deg] opacity-0",
];

/**
 * A small fanned deck of clinic photos laid over the corner of the hero
 * portrait (up to four; three show at a time). Every 7 s the front card moves to the back (slower than the
 * screenshot capture, so it never catches one mid-move). With reduced
 * motion it stays still. Click to bring the next card forward.
 */
export function PhotoDeck({ photos, className }: { photos: { src: string; alt: string; caption?: string }[]; className?: string }) {
  const cards = photos.slice(0, 4);
  const [front, setFront] = useState(0);
  const n = cards.length;

  useEffect(() => {
    if (n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setFront((f) => (f + 1) % n), 7000);
    return () => window.clearInterval(t);
  }, [n]);

  if (!n) return null;
  const top = cards[front]!;
  return (
    <div className={cn("relative", className)}>
      <button type="button" onClick={() => setFront((f) => (f + 1) % n)} aria-label={`Clinic photos: ${top.caption ?? top.alt}. Show the next photo`} className="relative block aspect-[4/3] w-full">
        {cards.map((p, i) => {
          const place = (i - front + n) % n;
          return (
            <span key={p.src} className={cn("zs-card absolute inset-0 overflow-hidden rounded-[18px] border-[5px] border-white bg-zs-mist shadow-zs-lg", PLACES[place])}>
              <Image src={p.src} alt={place === 0 ? p.alt : ""} fill sizes="240px" className="object-cover" />
            </span>
          );
        })}
      </button>
      {top.caption && (
        <p aria-hidden className="mt-3 inline-flex rounded-full bg-zs-ink px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-zs-lime">
          {top.caption}
        </p>
      )}
    </div>
  );
}
