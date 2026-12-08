import { cn } from "@/lib/cn";

export { initials } from "@/templates/portfolio/t9/Marks";

/** A sprig of three leaves on a curved stem (24 × 24), Chandan's mark. */
export function Sprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 21c2.5-5 5.5-10 12-15" />
      <path d="M10.2 13.6C7 13.8 4.6 12.3 3.8 9.4c3-.6 5.6.6 6.4 4.2z" fill="currentColor" fillOpacity={0.2} />
      <path d="M13.8 9.6c-.6-3.1.6-5.8 3.4-7 1 2.9 0 5.7-3.4 7z" fill="currentColor" fillOpacity={0.2} />
      <path d="M13.6 12.2c2.8-1.4 5.7-.8 7.3 1.7-2.6 1.6-5.5 1.3-7.3-1.7z" fill="currentColor" fillOpacity={0.2} />
    </svg>
  );
}

/** A section label: the Devanagari word, a dot, then the English in capitals. */
export function Label({ dev, children, light, center, className }: { dev?: string; children: React.ReactNode; light?: boolean; center?: boolean; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-2.5 gap-y-1", center && "justify-center", className)}>
      {dev && (
        <span lang="hi" className={cn("text-[17px] leading-none", light ? "text-cd-turmeric-2" : "text-cd-clay")}>
          {dev}
        </span>
      )}
      {dev && <span aria-hidden className={cn("size-1 rounded-full", light ? "bg-cd-turmeric" : "bg-cd-turmeric")} />}
      <span className={cn("text-[12px] font-bold uppercase tracking-[0.2em]", light ? "text-white/75" : "text-cd-olive")}>{children}</span>
    </p>
  );
}

/** The key word of a heading, on a turmeric stroke (clay on light grounds, turmeric on dark). */
export function Mark({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return <span className={cn("cd-mark box-decoration-clone px-1", light ? "text-cd-turmeric-2 [background-image:none]" : "text-cd-clay")}>{children}</span>;
}
