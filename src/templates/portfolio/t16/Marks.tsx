import { cn } from "@/lib/cn";

export { initials } from "@/templates/portfolio/t9/Marks";

/** A mortar and pestle with a sprig (24 × 24), Iris's mark: the homoeopathic pharmacy. */
export function Mortar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 11.5h17" />
      <path d="M4.6 11.5c.4 4.1 3.4 7 7.4 7s7-2.9 7.4-7" fill="currentColor" fillOpacity={0.18} />
      <path d="M9.2 18.1 8.4 21h7.2l-.8-2.9" />
      <path d="m13.4 11.2 5.9-7.6a1.4 1.4 0 0 1 2.1 1.8l-6.6 6.9" />
      <path d="M8.6 11.2C8.2 8.4 6.6 6.4 4.2 5.6" />
      <path d="M6.9 7.1c.9-.6 1.2-1.6.8-2.6-1 .1-1.8.8-1.9 1.8" fill="currentColor" fillOpacity={0.3} />
    </svg>
  );
}

/** A five-petalled calendula flower, for decoration (24 × 24). */
export function Flower({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="12" cy="6.2" rx="3.3" ry="5.4" transform={`rotate(${a} 12 12)`} fillOpacity={0.55} />
      ))}
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** A section label: a short calendula stroke, then the English in capitals. */
export function Eyebrow({ children, light, center, className }: { children: React.ReactNode; light?: boolean; center?: boolean; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3", center && "justify-center", className)}>
      <span aria-hidden className="h-[3px] w-7 shrink-0 rounded-full bg-ir-calendula" />
      <span className={cn("text-[12px] font-bold uppercase tracking-[0.22em]", light ? "text-ir-iris-2" : "text-ir-iris")}>{children}</span>
    </p>
  );
}

/** The key word of a heading: iris italic over a lavender swipe (light violet over a plum swipe on dark grounds). */
export function Key({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return <span className={cn("ir-key box-decoration-clone font-display", light && "[--ir-key:var(--color-ir-calendula-2)] [--ir-swipe:rgb(239_138_44/0.28)]")}>{children}</span>;
}
