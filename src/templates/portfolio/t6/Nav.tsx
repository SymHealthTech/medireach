"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/** Lumen's mark: a small lens with a crosshair. */
export function LensMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={className}>
      <circle cx="20" cy="20" r="18" fill="currentColor" />
      <circle cx="20" cy="20" r="11" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="6" fill="#f7a58b" />
      <path d="M20 4.5v4M20 31.5v4M4.5 20h4M31.5 20h4" stroke="#fff" strokeOpacity=".7" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Lumen header: a pearl bar with the lens mark; the section you are reading
 * gets a peach dot under its link. The name shows only after scrolling (the
 * hero already gives it). On phones a panel drops down from the top
 * with large serif links.
 */
export function Nav({ name, tagline, links }: { name: string; tagline?: string; links: NavLink[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const y = window.scrollY + 180;
      let active = "";
      for (const l of links) {
        if (!l.href.startsWith("#")) continue;
        const el = document.querySelector<HTMLElement>(l.href);
        if (el && el.offsetTop <= y) active = l.href;
      }
      setCurrent(active);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [links]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header className={cn("sticky top-0 z-40 transition-[background-color,box-shadow] duration-300", scrolled || open ? "bg-lm-pearl/95 shadow-lm backdrop-blur-xl" : "bg-lm-pearl")}>
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center gap-4 px-4 sm:px-6">
          <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)}>
            <LensMark className="size-10 shrink-0 text-lm-ink" />
            <span className={cn("min-w-0 leading-tight transition-opacity duration-500", scrolled ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!scrolled}>
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-[19px] font-medium tracking-tight text-lm-ink">{name}</span>
              {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-xs font-semibold uppercase tracking-[0.16em] text-lm-iris">{tagline}</span>}
            </span>
          </a>
          <nav aria-label="Sections" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-0.5">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-current={current === l.href ? "true" : undefined}
                    className={cn(
                      "relative block whitespace-nowrap px-2.5 py-2 text-[13px] font-semibold transition xl:px-3.5 xl:text-sm",
                      current === l.href ? "text-lm-ink" : "text-lm-muted hover:text-lm-ink",
                    )}
                  >
                    {l.label}
                    <span
                      aria-hidden
                      className={cn("absolute bottom-0 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-lm-peach transition-transform duration-300", current === l.href ? "scale-100" : "scale-0")}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <a
              href="#appointment"
              className="hidden items-center gap-2 rounded-full bg-lm-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-lm-iris sm:inline-flex"
            >
              <CalendarCheck aria-hidden className="size-4" /> Book a visit
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="lm-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="flex size-11 items-center justify-center rounded-full bg-white text-lm-ink ring-1 ring-lm-line lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        <NavFit />
      </header>

      {/* Phone panel, dropping down under the bar */}
      <div className={cn("fixed inset-x-0 bottom-0 top-[72px] z-30 lg:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className={cn("absolute inset-0 bg-lm-ink/40 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        />
        <div
          id="lm-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "absolute inset-x-0 top-0 max-h-full overflow-y-auto rounded-b-[28px] bg-lm-pearl px-5 pb-6 pt-2 shadow-lm-lg transition-[transform,opacity] duration-300",
            open ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0",
          )}
        >
          <ul className="divide-y divide-lm-line">
            {links.map((l, i) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn("flex min-h-14 items-center justify-between font-display text-2xl font-medium", current === l.href ? "text-lm-iris" : "text-lm-ink")}
                >
                  {l.label}
                  <span className="text-xs font-semibold tabular-nums text-lm-muted">{String(i + 1).padStart(2, "0")}</span>
                </a>
              </li>
            ))}
          </ul>
          <a
            href="#appointment"
            onClick={() => setOpen(false)}
            className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-full bg-lm-iris font-semibold text-white"
          >
            <CalendarCheck aria-hidden className="size-5" /> Book a visit
          </a>
        </div>
      </div>
    </>
  );
}
