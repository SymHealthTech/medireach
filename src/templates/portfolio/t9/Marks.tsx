import { cn } from "@/lib/cn";

/** "Dr. Kabir Sequeira" → "KS". */
export function initials(name: string): string {
  const parts = name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.at(-1)?.[0] ?? "")).toUpperCase();
}

/** A simple tooth outline (24 × 24), Zest's mark. */
export function ToothGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M7.2 2.6c-2.6 0-4.4 2-4.4 4.9 0 2.3.9 3.8 1.5 5.6.7 2.1.9 4.6 1.8 6.8.4 1.1 1.1 1.5 1.8 1.5.9 0 1.3-.9 1.5-2.1l.6-3.3c.2-.9.6-1.3 1.1-1.3h1.8c.5 0 .9.4 1.1 1.3l.6 3.3c.2 1.2.6 2.1 1.5 2.1.7 0 1.4-.4 1.8-1.5.9-2.2 1.1-4.7 1.8-6.8.6-1.8 1.5-3.3 1.5-5.6 0-2.9-1.8-4.9-4.4-4.9-2 0-3.1 1.2-4.8 1.2S9.2 2.6 7.2 2.6z" />
    </svg>
  );
}

/** A label in a small pill with a lime dot (on dark grounds: lime text). */
export function Eyebrow({ children, light, className }: { children: React.ReactNode; light?: boolean; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.16em]",
        light ? "bg-white/10 text-zs-lime" : "bg-white text-zs-ink ring-1 ring-zs-line",
        className,
      )}
    >
      <span aria-hidden className={cn("size-2 rounded-full", light ? "bg-zs-lime" : "bg-zs-lime ring-2 ring-zs-lime-soft")} />
      {children}
    </p>
  );
}

/**
 * A word with a smile drawn under it, the curve of a happy mouth. `now`
 * draws it on load (hero); otherwise it draws when its section comes into
 * view (inside a `cm-reveal`).
 */
export function Smile({ children, now }: { children: React.ReactNode; now?: boolean }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span className="relative z-[1]">{children}</span>
      <svg aria-hidden viewBox="0 0 200 24" preserveAspectRatio="none" className={cn("zs-smile absolute -bottom-[0.16em] left-[-2%] h-[0.32em] w-[104%]", now && "zs-smile-now")}>
        <path d="M4 5 C 50 26, 150 26, 196 5" pathLength={1} fill="none" stroke="#c8f04a" strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}
