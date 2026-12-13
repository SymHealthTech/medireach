"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarCheck, MapPin, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Calendula header: a thin teal strip with the area and the phone number,
 * then a cream bar with the clinic's name, the sections (the one in view is
 * underlined with a marigold petal) and a marigold "Book" button. On phones
 * the menu drops down as a full-height cream sheet with numbered links.
 */
export function Nav({
  name,
  tagline,
  logo,
  initials,
  links,
  phone,
  place,
  directionsUrl,
}: {
  name: string;
  tagline?: string;
  logo?: { url: string; alt: string };
  initials: string;
  links: NavLink[];
  phone?: string;
  place: string;
  directionsUrl: string;
}) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 40);
      const y = window.scrollY + 170;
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
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <div className="bg-ca-ink text-[13px] text-white/85">
        <div className="mx-auto flex h-10 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
          <a href={directionsUrl} target="_blank" rel="noopener" className="flex min-w-0 items-center gap-1.5 hover:text-white">
            <MapPin aria-hidden className="size-3.5 shrink-0 text-ca-petal" />
            <span className="truncate">{place}</span>
          </a>
          {phone && (
            <a href={`tel:+${phone}`} className="flex shrink-0 items-center gap-1.5 font-semibold hover:text-white">
              <Phone aria-hidden className="size-3.5 text-ca-petal" />
              <span className="tabular-nums">{formatPhone(phone)}</span>
            </a>
          )}
        </div>
      </div>
      <header className={cn("sticky top-0 z-40 transition-all duration-300", solid || open ? "bg-ca-cream/92 shadow-[0_1px_0_var(--color-ca-line)] backdrop-blur-md" : "bg-ca-cream")}>
        <div className="mx-auto flex h-[74px] max-w-[1280px] items-center gap-4 px-4 sm:px-6">
          <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
            {logo ? (
              <Image src={logo.url} alt="" width={46} height={46} className="size-[46px] shrink-0 rounded-[14px] object-cover" />
            ) : (
              <span className="flex size-[46px] shrink-0 items-center justify-center rounded-[14px] bg-ca-ink font-display text-lg font-semibold text-ca-petal">{initials}</span>
            )}
            <span className="min-w-0 leading-tight xl:max-2xl:hidden">
              <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal font-display text-[19px] font-semibold tracking-[-0.01em] text-ca-ink">{name}</span>
              {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-[12px] font-semibold text-ca-muted">{tagline}</span>}
            </span>
          </a>

          <nav aria-label="Sections" className="ml-auto hidden xl:block">
            <ul className="flex items-center">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-current={current === l.href ? "true" : undefined}
                    className={cn(
                      "relative block whitespace-nowrap px-3.5 py-2 text-[14.5px] font-semibold transition-colors",
                      current === l.href ? "text-ca-ink" : "text-ca-muted hover:text-ca-ink",
                    )}
                  >
                    {l.label}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-3.5 -bottom-0.5 h-[3px] rounded-full bg-ca-marigold transition-transform duration-300",
                        current === l.href ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 xl:ml-4">
            <a
              href="#appointment"
              className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-ca-marigold px-5 py-3 text-sm font-bold text-ca-ink shadow-ca transition hover:bg-ca-ink hover:text-white sm:inline-flex"
            >
              <CalendarCheck aria-hidden className="size-4" />
              Book a visit
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="ca-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="flex size-12 items-center justify-center rounded-full bg-ca-ink text-white transition hover:bg-ca-teal xl:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <div id="ca-menu" hidden={!open} className="h-[calc(100dvh-74px)] overflow-y-auto bg-ca-cream px-5 pb-8 pt-2 sm:px-6 xl:hidden">
          <ol className="divide-y divide-ca-line border-y border-ca-line">
            {links.map((l, i) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn("flex items-center gap-4 py-4 font-display text-[26px] font-medium tracking-[-0.01em]", current === l.href ? "text-ca-amber" : "text-ca-ink")}
                >
                  <span className="w-7 font-sans text-xs font-bold tabular-nums text-ca-muted">{String(i + 1).padStart(2, "0")}</span>
                  {l.label}
                  <ArrowRight aria-hidden className="ml-auto size-5 text-ca-marigold" />
                </a>
              </li>
            ))}
          </ol>
          <a href="#appointment" onClick={() => setOpen(false)} className="mt-6 flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-ca-marigold font-bold text-ca-ink">
            <CalendarCheck aria-hidden className="size-5" />
            Book a visit
          </a>
        </div>
        <NavFit />
      </header>
    </>
  );
}
