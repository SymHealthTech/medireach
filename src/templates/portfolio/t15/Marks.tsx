import { cn } from "@/lib/cn";

export { initials } from "@/templates/portfolio/t9/Marks";

/** A homoeopathic remedy bottle with its dropper cap and a few globules beside it (24 × 24), Cobalt's mark. */
export function Bottle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.2 2.2h4.6v3H8.2z" fill="currentColor" fillOpacity={0.35} />
      <path d="M8.9 5.2v2.1c-1.9.8-3.1 2.4-3.1 4.4v8.1c0 1.1.9 2 2 2h5.4c1.1 0 2-.9 2-2v-8.1c0-2-1.2-3.6-3.1-4.4V5.2" />
      <path d="M5.8 13.2h9.4v4.6H5.8z" fill="currentColor" fillOpacity={0.2} />
      <circle cx="19.2" cy="18.6" r="1.6" fill="currentColor" fillOpacity={0.3} />
      <circle cx="20.4" cy="14.6" r="1.1" fill="currentColor" fillOpacity={0.3} />
    </svg>
  );
}

/** A section label: a globule, then the English in capitals. */
export function Eyebrow({ children, light, center, className }: { children: React.ReactNode; light?: boolean; center?: boolean; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3", center && "justify-center", className)}>
      <span aria-hidden className={cn("cb-globule size-3 shrink-0", light && "opacity-90")} />
      <span className={cn("text-[12px] font-bold uppercase tracking-[0.22em]", light ? "text-cb-arnica-2" : "text-cb-cobalt")}>{children}</span>
    </p>
  );
}

/** The key word of a heading: serif italic over a line of globules (arnica on dark grounds, cobalt on light). */
export function Key({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span className={cn("cb-key box-decoration-clone", light ? "text-cb-arnica-2 [--cb-dot:var(--color-cb-arnica)]" : "text-cb-cobalt [--cb-dot:var(--color-cb-arnica)]")}>
      {children}
    </span>
  );
}

/** A few loose globules, for decoration. */
export function Globules({ className, n = 5 }: { className?: string; n?: number }) {
  const spots = [
    [0, 10, 18],
    [22, 0, 13],
    [30, 22, 16],
    [8, 34, 11],
    [46, 8, 10],
    [50, 30, 14],
  ].slice(0, n);
  return (
    <span aria-hidden className={cn("relative block size-16", className)}>
      {spots.map(([x, y, s], i) => (
        <span key={i} className="cb-globule absolute" style={{ left: x, top: y, width: s, height: s }} />
      ))}
    </span>
  );
}
