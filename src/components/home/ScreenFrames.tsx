import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Frames for real screenshots of the demo websites (lib/design-screens.ts).
 * Decorative copies of pages that are linked next to them, so the frames are
 * hidden from assistive tech; the surrounding card names the design.
 */

/** Browser window: traffic lights, address bar, then the screen (16:10, as captured at 1440 × 900). */
export function BrowserFrame({ url, children, className, dark }: { url?: string; children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <div aria-hidden className={cn("overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgb(10_63_63/0.08),0_24px_60px_-12px_rgb(10_63_63/0.28)] ring-1 ring-ink/10", className)}>
      <div className={cn("flex items-center gap-1.5 px-3 py-2", dark ? "bg-ink-900" : "border-b border-line bg-[#f3f6f7]")}>
        <span className="size-2 rounded-full bg-[#ff5f57]" />
        <span className="size-2 rounded-full bg-[#febc2e]" />
        <span className="size-2 rounded-full bg-[#28c840]" />
        {url && (
          <span className={cn("ml-2 flex min-w-0 flex-1 items-center gap-1.5 truncate rounded-md px-2 py-0.5 text-[10px] sm:text-[11px]", dark ? "bg-white/10 text-white/70" : "bg-white text-muted-foreground ring-1 ring-line")}>
            <svg viewBox="0 0 16 16" className="size-2.5 shrink-0 fill-current opacity-70">
              <path d="M8 1a3 3 0 0 0-3 3v2H4a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-1V4a3 3 0 0 0-3-3Zm-1.5 5V4a1.5 1.5 0 0 1 3 0v2h-3Z" />
            </svg>
            <span className="truncate">{url}</span>
          </span>
        )}
      </div>
      <div className="relative aspect-[16/10] overflow-hidden bg-mist">{children}</div>
    </div>
  );
}

/** A first-screen screenshot filling its frame. */
export function Shot({ src, sizes, priority, className }: { src: string; sizes: string; priority?: boolean; className?: string }) {
  return <Image src={src} alt="" fill sizes={sizes} priority={priority} className={cn("object-cover object-top", className)} />;
}

/**
 * A whole page that scrolls by itself while the card is hovered or focused
 * (CSS only: `.mr-scrollshot` in globals.css), and slides back on leave.
 */
export function ScrollShot({ src, height, sizes }: { src: string; height: number; sizes: string }) {
  const style = {
    "--shift": `${-(1 - 900 / height) * 100}%`,
    "--dur": `${Math.max(3, (height / 900) * 1.6).toFixed(1)}s`,
  } as CSSProperties;
  return (
    <div className="mr-scrollshot absolute inset-0" style={style}>
      <Image src={src} alt="" width={1440} height={height} sizes={sizes} className="mr-scrollshot-img h-auto w-full" />
    </div>
  );
}

/**
 * Phone with a 390 × 844 screenshot. `width` in px; the height follows. The
 * notch sits in the phone's top edge above the screenshot (sized with the
 * phone), so it never covers the top of the page (a name, a logo).
 */
export function PhoneShot({ src, width, sizes, priority, className }: { src: string; width: number; sizes?: string; priority?: boolean; className?: string }) {
  return (
    <div aria-hidden className={cn("relative shrink-0 rounded-[2rem] bg-ink-900 p-[6px] shadow-[0_30px_60px_-15px_rgb(6_42_42/0.45)] ring-1 ring-white/10", className)} style={{ width }}>
      <div className="overflow-hidden rounded-[1.6rem] bg-white">
        <div className="relative bg-ink-900 pt-[9%]">
          <span className="absolute inset-y-[28%] left-1/2 w-[30%] -translate-x-1/2 rounded-full bg-white/12" />
        </div>
        <div className="relative" style={{ aspectRatio: "390 / 844" }}>
          <Image src={src} alt="" fill sizes={sizes ?? `${width * 2}px`} priority={priority} className="object-cover object-top" />
        </div>
      </div>
    </div>
  );
}
