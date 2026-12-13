"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { CalendarCheck, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/cn";

import { NavFit } from "@/templates/shared/NavFit";
export interface NavLink {
  label: string;
  href: string;
}

/**
 * Grace Care header: white and sticky under the plum info strip; serif name
 * beside the logo, links with a rose dot under the section in view, a red
 * emergency call button and the rose booking pill. Phones get a full menu.
 */
export function Nav({
  name,
  tagline,
  logo,
  initials,
  links,
  emergencyPhone,
}: {
  name: string;
  tagline?: string;
  logo?: { url: string; alt: string };
  initials: string;
  links: NavLink[];
  emergencyPhone?: string;
}) {
  const [open, setOpen] = useState(false);
  const [raised, setRaised] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setRaised(window.scrollY > 60);
      const y = window.scrollY + 170;
      let active = "";
      for (const l of links) {
        if (!l.href.startsWith("#")) continue;
        const el = document.querySelector<HTMLElement>(l.href);
        if (el && el.getBoundingClientRect().top + window.scrollY <= y) active = l.href;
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
    <header className={cn("sticky top-0 z-40 bg-white/95 backdrop-blur-md transition-shadow duration-300", raised && "shadow-[0_12px_30px_-20px_rgb(75_29_63/0.5)]")}>
      <div className="mx-auto flex h-20 max-w-[1280px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={48} height={48} className="size-12 shrink-0 rounded-2xl object-cover" />
          ) : (
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gc-plum font-display text-lg font-semibold text-white">{initials}</span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !raised && !open && "invisible opacity-0")} aria-hidden={!raised && !open ? true : undefined}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap font-display text-[17px] font-semibold leading-tight text-gc-plum max-lg:whitespace-normal sm:text-xl xl:text-lg">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-xs font-semibold text-gc-muted">{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="ml-auto hidden xl:block">
          <ul className="flex items-center">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn("relative block whitespace-nowrap px-2.5 py-2 text-[15px] font-semibold transition-colors", current === l.href ? "text-gc-rose" : "text-gc-text/75 hover:text-gc-plum")}
                >
                  {l.label}
                  <span
                    aria-hidden
                    className={cn("absolute bottom-0 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-gc-rose transition", current === l.href ? "scale-100 opacity-100" : "scale-0 opacity-0")}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-3">
          {emergencyPhone && (
            <a
              href={`tel:+${emergencyPhone}`}
              aria-label="Call emergency"
              className="hidden size-11 items-center justify-center rounded-full bg-gc-red-soft text-gc-red-2 transition hover:bg-gc-red hover:text-white md:flex"
            >
              <Phone aria-hidden className="size-5" strokeWidth={2.2} />
            </a>
          )}
          <a
            href="#appointment"
            className="hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-gc-rose px-5 text-sm font-bold text-white shadow-[0_12px_24px_-12px_rgb(194_56_107/0.9)] transition hover:-translate-y-0.5 hover:bg-gc-rose-2 sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" strokeWidth={2.2} />
            Book appointment
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="gc-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-11 items-center justify-center rounded-full text-gc-plum transition hover:bg-gc-blush xl:hidden"
          >
            {open ? <X className="size-6" strokeWidth={2} /> : <Menu className="size-6" strokeWidth={2} />}
          </button>
        </div>
      </div>

      <div id="gc-menu" hidden={!open} className="max-h-[calc(100dvh-80px)] overflow-y-auto border-t border-gc-line bg-white px-4 pb-6 pt-2 xl:hidden">
        <ul className="divide-y divide-gc-line">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className={cn("flex min-h-12 items-center font-display text-lg font-semibold", current === l.href ? "text-gc-rose" : "text-gc-plum")}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <a href="#appointment" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-gc-rose font-bold text-white">
            <CalendarCheck aria-hidden className="size-5" strokeWidth={2} />
            Book appointment
          </a>
          {emergencyPhone && (
            <a href={`tel:+${emergencyPhone}`} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-gc-red font-bold text-white">
              <Phone aria-hidden className="size-5" strokeWidth={2} />
              Emergency 24×7
            </a>
          )}
        </div>
      </div>
      <NavFit />
    </header>
  );
}
