import { cn } from "@/lib/cn";

/** Initials of a doctor's name, without the "Dr." */
export function initials(name: string): string {
  const parts = name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.at(-1)?.[0] ?? "")).toUpperCase();
}

/** Blush's mark: the doctor's initials in serif inside a fine gold ring. */
export function Monogram({ name, className, light }: { name: string; className?: string; light?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full font-display font-medium tracking-tight",
        light ? "bg-white/10 text-white" : "bg-bs-wine text-white",
        className,
      )}
    >
      <span className="absolute inset-[3px] rounded-full ring-1 ring-bs-gold-soft/80" />
      <span className="relative text-[0.42em] leading-none">{initials(name)}</span>
    </span>
  );
}

/** A four-pointed gold sparkle. */
export function Sparkle({ className, delay }: { className?: string; delay?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn("bs-glint", className)} style={delay ? { ["--bs-delay" as string]: `${delay}ms` } : undefined}>
      <path d="M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z" fill="currentColor" />
    </svg>
  );
}

/**
 * The seal by the portrait: "Skin · Hair · Nails" round a circle, turning
 * slowly, with a sparkle in the middle. `id` keeps its text path unique.
 */
export function Seal({ id, text, className }: { id: string; text: string; className?: string }) {
  return (
    <div aria-hidden className={cn("relative rounded-full bg-bs-wine text-bs-gold-soft shadow-bs-lg", className)}>
      <svg viewBox="0 0 120 120" className="bs-spin absolute inset-0 size-full">
        <defs>
          <path id={id} d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
        </defs>
        <text fontSize="10" fill="currentColor" style={{ fontWeight: 600, letterSpacing: "0.12em" }}>
          {/* Stretched to fill the circle exactly, so the words meet end to end. */}
          <textPath href={`#${id}`} textLength="272" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="absolute inset-[30%] flex items-center justify-center rounded-full bg-bs-rose">
        <Sparkle className="size-[55%] text-white" />
      </span>
    </div>
  );
}

/** A hand-drawn stroke under a heading's accent words, drawn in as it scrolls into view. */
export function Stroke({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 14" preserveAspectRatio="none" className={cn("bs-stroke pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full", className)}>
      <path d="M2 9 C 40 3, 80 3, 118 7 S 178 12, 198 5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" pathLength={1} />
    </svg>
  );
}
