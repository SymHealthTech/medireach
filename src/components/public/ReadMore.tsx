"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Text clamped to a few lines with "Read more" / "Read less" (only when it
 * is longer than that). Opened, it keeps the writer's paragraphs, so a
 * treatment's description can read like a short blog post; closed, the
 * paragraphs run on so the cut never lands on a blank line.
 */
export function ReadMore({ text, lines = 4, className, buttonClassName }: { text: string; lines?: number; className?: string; buttonClassName?: string }) {
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      if (open) return;
      setLong(el.scrollHeight > el.clientHeight + 2);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, text]);

  return (
    <div>
      <div ref={box} className={cn("whitespace-pre-line", className)} style={open ? undefined : { display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: lines, overflow: "hidden" }}>
        {open ? text : text.replace(/\s*\n+\s*/g, " ")}
      </div>
      {(long || open) && (
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={cn("mt-2 inline-flex items-center gap-1 text-sm font-bold", buttonClassName)}>
          {open ? "Read less" : "Read more"}
          <ChevronDown aria-hidden className={cn("size-4 transition-transform", open && "rotate-180")} />
        </button>
      )}
    </div>
  );
}
