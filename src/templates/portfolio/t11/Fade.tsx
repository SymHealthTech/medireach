"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Photos fading one into the next every `every` ms, in a frame given by
 * `className` (the hero's side capsules). Still when motion is reduced.
 */
export function Fade({ photos, className, style, sizes, every = 7000, offset = 0 }: { photos: { src: string; alt: string }[]; className?: string; style?: React.CSSProperties; sizes: string; every?: number; offset?: number }) {
  const [i, setI] = useState(0);
  const n = photos.length;
  useEffect(() => {
    if (n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t: number | undefined;
    const start = window.setTimeout(() => {
      setI((k) => (k + 1) % n);
      t = window.setInterval(() => setI((k) => (k + 1) % n), every);
    }, every + offset);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(t);
    };
  }, [n, every, offset]);
  if (!n) return null;
  return (
    <div className={cn("overflow-hidden", className)} style={style}>
      {photos.map((p, k) => (
        <Image key={p.src} src={p.src} alt={k === i ? p.alt : ""} aria-hidden={k !== i} fill sizes={sizes} className={cn("object-cover transition-opacity duration-1000", k === i ? "opacity-100" : "opacity-0")} />
      ))}
    </div>
  );
}
