import { cn } from "@/lib/cn";

export { initials } from "@/templates/portfolio/t9/Marks";

/** A fountain-pen nib (24 × 24), Sepia's mark: the case written down in ink. */
export function Nib({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2.5 6.2 9.6c-.5.6-.6 1.5-.2 2.2L12 21.5l6-9.7c.4-.7.3-1.6-.2-2.2Z" fill="currentColor" fillOpacity={0.16} />
      <path d="M12 21.5V12.8" />
      <circle cx="12" cy="11.2" r="1.6" />
      <path d="M8.6 5.6h6.8" />
    </svg>
  );
}

/** A small printer's flourish, for dividers (48 × 12). */
export function Flourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 12" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round">
      <path d="M2 6h14M32 6h14" />
      <path d="M24 2.2 27.8 6 24 9.8 20.2 6Z" fill="currentColor" fillOpacity={0.5} />
      <circle cx="17.6" cy="6" r="0.9" fill="currentColor" />
      <circle cx="30.4" cy="6" r="0.9" fill="currentColor" />
    </svg>
  );
}

/**
 * A section label: the section's mark (§ I, § II…, from the CSS counter of
 * the `se-sec` section it sits in), then the English in small capitals.
 */
export function Eyebrow({ children, light, center, numbered = true, className }: { children: React.ReactNode; light?: boolean; center?: boolean; numbered?: boolean; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3", center && "justify-center", className)}>
      {numbered && <span aria-hidden className={cn("se-num font-display text-[15px] font-semibold italic", light ? "text-se-sepia-2" : "text-se-sepia")} />}
      {numbered && <span aria-hidden className={cn("h-px w-6 shrink-0", light ? "bg-se-sepia-2/50" : "bg-se-sepia/40")} />}
      <span className={cn("text-[12px] font-bold uppercase tracking-[0.22em]", light ? "text-se-teal-2" : "text-se-teal")}>{children}</span>
    </p>
  );
}

/** The key word of a heading: a teal italic with a pen line under it (light teal over a sepia line on dark grounds). */
export function Key({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return <span className={cn("se-key box-decoration-clone font-display", light && "se-key-light")}>{children}</span>;
}
