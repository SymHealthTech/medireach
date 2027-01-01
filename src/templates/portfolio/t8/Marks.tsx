import { cn } from "@/lib/cn";

/** "Dr. Rutvik Mandke" → "RM". */
export function initials(name: string): string {
  const parts = name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.at(-1)?.[0] ?? "")).toUpperCase();
}

/** Small spaced capitals with a short rule before them, optionally numbered: Terra's labels. */
export function Eyebrow({ n, children, light, className }: { n?: number; children: React.ReactNode; light?: boolean; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 text-[11.5px] font-bold uppercase tracking-[0.24em]", light ? "text-tr-clay-soft" : "text-tr-clay", className)}>
      {n !== undefined && <span className="tabular-nums">{String(n).padStart(2, "0")}</span>}
      <span aria-hidden className={cn("h-px w-8", light ? "bg-tr-clay-soft/60" : "bg-tr-clay/50")} />
      {children}
    </p>
  );
}
