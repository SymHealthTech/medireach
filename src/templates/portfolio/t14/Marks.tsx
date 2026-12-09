import { cn } from "@/lib/cn";

export { initials } from "@/templates/portfolio/t9/Marks";

/**
 * A Kerala brass lamp (nilavilakku) with its flame (24 × 24), Tamra's mark.
 * `lit` lets the flame flicker.
 */
export function Lamp({ className, lit }: { className?: string; lit?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path className={lit ? "tm-flame" : undefined} d="M12 1.8c1.6 1.9 2.2 3.3 2.2 4.4a2.2 2.2 0 0 1-4.4 0c0-1.1.6-2.5 2.2-4.4z" fill="currentColor" fillOpacity={0.35} />
      <path d="M6.5 9.5h11c-.6 1.6-2.7 2.6-5.5 2.6S7.1 11.1 6.5 9.5z" fill="currentColor" fillOpacity={0.2} />
      <path d="M12 12.1v6.4" />
      <path d="M10.4 14.6h3.2" />
      <path d="M8.3 22.2c.4-2.1 1.8-3.7 3.7-3.7s3.3 1.6 3.7 3.7z" fill="currentColor" fillOpacity={0.2} />
    </svg>
  );
}

/** A section label: its number, the English in capitals, then the Devanagari word. */
export function Label({ n, dev, children, light, center, className }: { n?: number; dev?: string; children: React.ReactNode; light?: boolean; center?: boolean; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", center && "justify-center", className)}>
      {n !== undefined && <span className={cn("font-display text-[15px] font-semibold tabular-nums", light ? "text-tm-gold-2" : "text-tm-copper-ink")}>{String(n).padStart(2, "0")}</span>}
      {n !== undefined && <span aria-hidden className={cn("h-px w-8", light ? "bg-tm-gold/60" : "bg-tm-copper/60")} />}
      <span className={cn("text-[12px] font-bold uppercase tracking-[0.22em]", light ? "text-white/80" : "text-tm-maroon")}>{children}</span>
      {dev && (
        <span lang="hi" aria-hidden className={cn("text-[16px] leading-none", light ? "text-tm-gold-2" : "text-tm-copper-ink")}>
          {dev}
        </span>
      )}
    </p>
  );
}

/** The key word of a heading: copper italic over a double kasavu line (gold on dark grounds). */
export function Key({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return <span className={cn("tm-key box-decoration-clone", light ? "text-tm-gold-2" : "text-tm-copper-ink")}>{children}</span>;
}

/** The kasavu border: a broad and a thin gold line, as on a Kerala mundu. */
export function Kasavu({ className }: { className?: string }) {
  return <div aria-hidden className={cn("tm-kasavu", className)} />;
}
