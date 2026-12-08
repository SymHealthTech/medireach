import { cn } from "@/lib/cn";

export { initials, ToothGlyph } from "@/templates/portfolio/t9/Marks";

/** A small label above a heading: a coral dash, then the words. */
export function Kicker({ children, light, className }: { children: React.ReactNode; light?: boolean; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.2em]", light ? "text-cr-coral" : "text-cr-coral-ink", className)}>
      <span aria-hidden className="h-px w-8 bg-current" />
      {children}
    </p>
  );
}

/** The key word of a heading: Fraunces italic, with a coral wave drawn under it. */
export function Wavy({ children, now, light }: { children: React.ReactNode; now?: boolean; light?: boolean }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span className={cn("relative z-[1] font-medium italic", light ? "text-cr-coral" : "text-cr-deep")}>{children}</span>
      <svg aria-hidden viewBox="0 0 200 16" preserveAspectRatio="none" className={cn("cr-wavy absolute -bottom-2 left-0 h-3.5 w-full", now && "cr-wavy-now")}>
        <path
          d="M3 9 C 20 2, 33 2, 50 9 S 80 16, 100 9 S 130 2, 150 9 S 180 16, 197 9"
          pathLength={1}
          fill="none"
          stroke="#f2684f"
          strokeWidth={4}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}

/** Two rows of sea waves for the foot of a section, drifting sideways. */
export function Waves({ className, front = "#fbf7f2", back = "#ddebf4" }: { className?: string; front?: string; back?: string }) {
  const d = "M0 30 C 100 10, 200 10, 300 30 S 500 50, 600 30 S 800 10, 900 30 S 1100 50, 1200 30 V 60 H 0 Z";
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-[60px] overflow-hidden", className)}>
      <div className="cr-drift-slow absolute inset-y-0 left-0 flex w-[200%] opacity-70">
        {[0, 1].map((k) => (
          <svg key={k} viewBox="0 0 1200 60" preserveAspectRatio="none" className="h-full w-1/2">
            <path d={d} fill={back} />
          </svg>
        ))}
      </div>
      <div className="cr-drift absolute inset-y-0 left-0 top-3 flex w-[200%]">
        {[0, 1].map((k) => (
          <svg key={k} viewBox="0 0 1200 60" preserveAspectRatio="none" className="h-full w-1/2">
            <path d={d} fill={front} />
          </svg>
        ))}
      </div>
    </div>
  );
}
