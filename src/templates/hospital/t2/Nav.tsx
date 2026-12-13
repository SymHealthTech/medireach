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
 * Prime Care header: white and sticky under the emergency strip, with the
 * hospital's logo and name, section links (a green bar marks the section in
 * view), a red emergency call button and the green booking button. Phones
 * get a full-height menu with both buttons.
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
  /** Digits with country code. */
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
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-white/95 backdrop-blur-md transition-shadow duration-300",
        raised ? "border-pc-line shadow-[0_10px_30px_-18px_rgb(13_47_69/0.45)]" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-[76px] max-w-[1280px] items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${name}, back to top`}>
          {logo ? (
            <Image src={logo.url} alt="" width={48} height={48} className="size-12 shrink-0 rounded-xl object-cover" />
          ) : (
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-pc-navy text-lg font-extrabold text-white">{initials}</span>
          )}
          <span className={cn("min-w-0 leading-tight transition-[opacity,visibility] duration-300", !raised && !open && "invisible opacity-0")} aria-hidden={!raised && !open ? true : undefined}>
            <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-lg font-extrabold tracking-tight text-pc-navy">{name}</span>
            {tagline && <span data-fit-name className="block overflow-hidden whitespace-nowrap max-lg:whitespace-normal text-xs font-semibold text-pc-muted">{tagline}</span>}
          </span>
        </a>

        <nav aria-label="Sections" className="ml-auto hidden xl:block">
          <ul className="flex items-center">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={current === l.href ? "true" : undefined}
                  className={cn("relative block px-3 py-2 text-[15px] font-semibold transition-colors", current === l.href ? "text-pc-blue" : "text-pc-text/75 hover:text-pc-navy")}
                >
                  {l.label}
                  <span
                    aria-hidden
                    className={cn("absolute inset-x-3 -bottom-[17px] h-[3px] rounded-full bg-pc-green transition-transform duration-300", current === l.href ? "scale-x-100" : "scale-x-0")}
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
              className="hidden min-h-11 items-center gap-2 rounded-lg bg-pc-red-soft px-3.5 text-sm font-bold text-pc-red-2 transition hover:bg-pc-red hover:text-white md:inline-flex"
            >
              <Phone aria-hidden className="size-4" strokeWidth={2.4} /> Emergency
            </a>
          )}
          <a
            href="#appointment"
            className="hidden min-h-11 items-center gap-2 rounded-lg bg-pc-green px-5 text-sm font-bold text-white shadow-[0_12px_24px_-12px_rgb(30_158_106/0.8)] transition hover:-translate-y-0.5 hover:bg-pc-green-2 sm:inline-flex"
          >
            <CalendarCheck aria-hidden className="size-4" strokeWidth={2.2} />
            Book appointment
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="pc-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-11 items-center justify-center rounded-lg text-pc-navy transition hover:bg-pc-ice xl:hidden"
          >
            {open ? <X className="size-6" strokeWidth={2} /> : <Menu className="size-6" strokeWidth={2} />}
          </button>
        </div>
      </div>

      <div id="pc-menu" hidden={!open} className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-pc-line bg-white px-4 pb-6 pt-2 xl:hidden">
        <ul className="divide-y divide-pc-line">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className={cn("flex min-h-12 items-center text-lg font-bold", current === l.href ? "text-pc-blue" : "text-pc-navy")}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <a href="#appointment" onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-pc-green font-bold text-white">
            <CalendarCheck aria-hidden className="size-5" strokeWidth={2} />
            Book appointment
          </a>
          {emergencyPhone && (
            <a href={`tel:+${emergencyPhone}`} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-pc-red font-bold text-white">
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
