"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * The small round photo beside the hero mirror: the design's slideshow photos
 * fading one into the next every 8 seconds (still when motion is reduced).
 */
export function RoundSlides({ photos, className, style }: { photos: { src: string; alt: string }[]; className?: string; style?: React.CSSProperties }) {
  const [i, setI] = useState(0);
  const n = photos.length;
  useEffect(() => {
    if (n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((k) => (k + 1) % n), 8000);
    return () => window.clearInterval(t);
  }, [n]);
  if (!n) return null;
  return (
    <div className={cn("overflow-hidden rounded-full bg-cr-sky", className)} style={style}>
      {photos.map((p, k) => (
        <Image key={p.src} src={p.src} alt={k === i ? p.alt : ""} aria-hidden={k !== i} fill sizes="140px" className={cn("object-cover transition-opacity duration-1000", k === i ? "opacity-100" : "opacity-0")} />
      ))}
    </div>
  );
}
