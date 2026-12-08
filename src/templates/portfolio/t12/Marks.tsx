import { cn } from "@/lib/cn";

export { initials } from "@/templates/portfolio/t9/Marks";

/** A neem leaf: a slim leaf with its midrib (24 × 24), Neem's mark. */
export function LeafGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 19C5 10.5 10.5 4.5 19.5 4c.3 8.8-5.6 15-14.5 15z" fill="currentColor" fillOpacity={0.18} />
      <path d="M5 19c3.6-4.4 7.4-8.6 12-12.4" />
      <path d="M9.4 14.4l-.4-3.6M12.4 11.4l-.2-3.4M9.4 14.4l3.6.2M12.4 11.4l3.4.1" />
    </svg>
  );
}

/** A small label above a heading: a short gold rule, then the words in capitals. */
export function Eyebrow({ children, light, center, className }: { children: React.ReactNode; light?: boolean; center?: boolean; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.22em]", center && "justify-center", light ? "text-nm-gold-2" : "text-nm-gold-ink", className)}>
      <span aria-hidden className={cn("h-px w-8", light ? "bg-nm-gold" : "bg-nm-gold-ink/60")} />
      {children}
      {center && <span aria-hidden className={cn("h-px w-8", light ? "bg-nm-gold" : "bg-nm-gold-ink/60")} />}
    </p>
  );
}

/** The key word of a heading, in italic gold. */
export function Accent({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return <em className={cn("font-medium italic", light ? "text-nm-gold-2" : "text-nm-moss")}>{children}</em>;
}

/** A thin ornamental divider: two rules either side of a small leaf. */
export function Ornament({ light, className }: { light?: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("flex items-center gap-3", light ? "text-nm-gold" : "text-nm-gold-ink/70", className)}>
      <span className="h-px w-12 bg-current opacity-60" />
      <LeafGlyph className="size-4" />
      <span className="h-px w-12 bg-current opacity-60" />
    </span>
  );
}
