import { cn } from "@/lib/cn";

export { initials, ToothGlyph } from "@/templates/portfolio/t9/Marks";

/** A small pill above a heading: a mint dot, then the words. */
export function Tag({ children, light, className }: { children: React.ReactNode; light?: boolean; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.16em]",
        light ? "bg-white/10 text-mn-mint" : "bg-white text-mn-leaf ring-1 ring-mn-line",
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-mn-mint-2" />
      {children}
    </p>
  );
}

/** The key word of a heading, with a mint marker stroke swept under it. */
export function Marker({ children, now, light }: { children: React.ReactNode; now?: boolean; light?: boolean }) {
  return <span className={cn("mn-marker", now && "mn-marker-now", light && "mn-marker-dark")}>{children}</span>;
}
