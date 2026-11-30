"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarCheck, ChevronDown, Search, Users } from "lucide-react";
import { cn } from "@/lib/cn";
import { initials } from "@/templates/clinic/helpers";
import { departmentIcon } from "@/templates/hospital/department-icons";
import type { PublicImage, PublicSiteDoctor } from "@/templates/types";

/**
 * Prime Care's interactive parts: the hero's "Find a doctor" card, the
 * departments explorer, the treatments showcase and the doctors directory.
 * "Book" picks the doctor in the appointment form (Bright Care's
 * `bc:pick-doctor` event) and scrolls to it.
 */

export interface Department {
  name: string;
  description?: string;
  doctors: PublicSiteDoctor[];
}

const pick = (name: string) => window.dispatchEvent(new CustomEvent("bc:pick-doctor", { detail: name }));

function DoctorFace({ d, className, sizes = "64px" }: { d: PublicSiteDoctor; className?: string; sizes?: string }) {
  return (
    <span className={cn("relative block overflow-hidden bg-gradient-to-br from-pc-navy to-pc-blue", className)}>
      {d.photo ? (
        <Image src={d.photo.url} alt="" fill sizes={sizes} className="object-cover object-top" />
      ) : (
        <span aria-hidden className="flex size-full items-center justify-center font-extrabold text-white">
          {initials(d.name)}
        </span>
      )}
    </span>
  );
}

// ------------------------------------------------------------ Find a doctor

/** Hero card: choose a department (or speciality), then a doctor, then book. */
export function FindDoctor({ departments, doctors }: { departments: Department[]; doctors: PublicSiteDoctor[] }) {
  // Departments when the hospital lists them, else the doctors' specialities.
  const groups = useMemo<Department[]>(() => {
    if (departments.length) return departments.filter((d) => d.doctors.length);
    const by = new Map<string, PublicSiteDoctor[]>();
    for (const d of doctors) if (d.specialty) by.set(d.specialty, [...(by.get(d.specialty) ?? []), d]);
    return [...by].map(([name, ds]) => ({ name, doctors: ds }));
  }, [departments, doctors]);
  const [group, setGroup] = useState("");
  const list = group ? (groups.find((g) => g.name === group)?.doctors ?? []) : doctors;
  const [doctor, setDoctor] = useState("");
  const chosen = list.find((d) => d.name === doctor) ?? (list.length === 1 ? list[0] : undefined);
  const label = departments.length ? "Department" : "Speciality";

  return (
    <div className="rounded-2xl bg-white p-6 text-pc-text shadow-pc-lg ring-1 ring-white/60">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-pc-green-2">
        <Search aria-hidden className="size-4" strokeWidth={2.4} /> Find a doctor
      </p>
      <p className="mt-1 text-xl font-extrabold tracking-tight text-pc-navy">Book with the right specialist</p>
      <div className="mt-5 space-y-3">
        <label className="block">
          <span className="text-sm font-semibold text-pc-muted">{label}</span>
          <span className="relative mt-1 block">
            <select
              value={group}
              onChange={(e) => {
                setGroup(e.target.value);
                setDoctor("");
              }}
              className="h-12 w-full appearance-none rounded-lg border border-pc-line bg-pc-ice pl-3.5 pr-10 font-semibold text-pc-navy outline-none transition focus:border-pc-blue focus:ring-2 focus:ring-pc-blue/20"
            >
              <option value="">All {label === "Department" ? "departments" : "specialities"}</option>
              {groups.map((g) => (
                <option key={g.name} value={g.name}>
                  {g.name}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-pc-muted" />
          </span>
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-pc-muted">Doctor</span>
          <span className="relative mt-1 block">
            <select
              value={chosen?.name ?? ""}
              onChange={(e) => setDoctor(e.target.value)}
              className="h-12 w-full appearance-none rounded-lg border border-pc-line bg-pc-ice pl-3.5 pr-10 font-semibold text-pc-navy outline-none transition focus:border-pc-blue focus:ring-2 focus:ring-pc-blue/20"
            >
              <option value="">Any doctor</option>
              {list.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                  {d.specialty ? ` – ${d.specialty}` : ""}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-pc-muted" />
          </span>
        </label>
      </div>
      {chosen && (
        <div key={chosen.name} className="pc-in mt-4 flex items-center gap-3 rounded-xl bg-pc-sky/60 p-3">
          <DoctorFace d={chosen} className="size-12 shrink-0 rounded-lg" sizes="48px" />
          <span className="min-w-0">
            <span className="block truncate font-bold text-pc-navy">{chosen.name}</span>
            <span className="block truncate text-sm text-pc-muted">{chosen.specialty ?? chosen.qualifications}</span>
          </span>
        </div>
      )}
      <a
        href="#appointment"
        onClick={() => chosen && pick(chosen.name)}
        className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-lg bg-pc-green font-bold text-white shadow-[0_14px_26px_-14px_rgb(30_158_106/0.9)] transition hover:bg-pc-green-2"
      >
        <CalendarCheck aria-hidden className="size-5" /> Book appointment
      </a>
      <a href="#doctors" className="mt-3 flex items-center justify-center gap-1 text-sm font-bold text-pc-blue hover:text-pc-navy">
        See all {doctors.length} doctors <ArrowRight aria-hidden className="size-4" />
      </a>
    </div>
  );
}

// -------------------------------------------------------------- Departments

/** Departments as tabs (a row of chips on phones), with the open one's description and doctors. */
export function DepartmentExplorer({ departments }: { departments: Department[] }) {
  const [active, setActive] = useState(0);
  const dep = departments[active] ?? departments[0]!;
  const Icon = departmentIcon(dep.name);
  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-8">
      <ul role="tablist" aria-label="Departments" className="pc-noscroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
        {departments.map((d, i) => {
          const DIcon = departmentIcon(d.name);
          const on = i === active;
          return (
            <li key={d.name} className="shrink-0 lg:shrink">
              <button
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="pc-dep-panel"
                onClick={() => setActive(i)}
                className={cn(
                  "group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition lg:py-3.5",
                  on ? "bg-pc-navy text-white shadow-pc-lg" : "bg-white text-pc-navy ring-1 ring-pc-line hover:ring-pc-blue/40",
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-lg transition",
                    on ? "bg-white/10 text-pc-green" : "bg-pc-sky text-pc-blue group-hover:bg-pc-blue group-hover:text-white",
                  )}
                >
                  <DIcon aria-hidden className="size-5" strokeWidth={1.9} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block whitespace-nowrap font-bold lg:whitespace-normal">{d.name}</span>
                  <span className={cn("hidden text-xs font-semibold lg:block", on ? "text-white/60" : "text-pc-muted")}>
                    {d.doctors.length ? `${d.doctors.length} doctor${d.doctors.length === 1 ? "" : "s"}` : "Department"}
                  </span>
                </span>
                <ArrowRight
                  aria-hidden
                  className={cn("hidden size-4 shrink-0 transition lg:block", on ? "translate-x-0 text-pc-green" : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100")}
                />
              </button>
            </li>
          );
        })}
      </ul>

      <div id="pc-dep-panel" role="tabpanel" aria-label={dep.name} className="relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-pc ring-1 ring-pc-line">
        <Icon aria-hidden className="pointer-events-none absolute -right-6 -top-6 size-44 text-pc-sky" strokeWidth={1} />
        <div key={dep.name} className="pc-in relative flex-1 p-6 sm:p-9">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-pc-green text-white shadow-[0_14px_26px_-14px_rgb(30_158_106/0.9)]">
            <Icon aria-hidden className="size-7" strokeWidth={1.8} />
          </span>
          <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-pc-navy sm:text-3xl">{dep.name}</h3>
          {dep.description && <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-pc-muted">{dep.description}</p>}
          {dep.doctors.length > 0 && (
            <>
              <p className="mt-8 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-pc-muted">
                <Users aria-hidden className="size-4" /> Doctors in this department
              </p>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {dep.doctors.map((d) => (
                  <li key={d.name} className="flex flex-col items-start gap-4 rounded-2xl bg-pc-ice p-4 ring-1 ring-pc-line min-[420px]:flex-row min-[420px]:items-center min-[420px]:gap-5">
                    <DoctorFace d={d} className="aspect-[4/5] w-24 shrink-0 rounded-xl sm:w-28" sizes="112px" />
                    <span className="min-w-0 flex-1">
                      {d.role && <span className="mb-1.5 inline-block rounded-md bg-pc-mint px-2 py-0.5 text-xs font-bold text-pc-green-2">{d.role}</span>}
                      <span className="block text-lg font-extrabold leading-snug text-pc-navy">{d.name}</span>
                      {d.specialty && <span className="block text-sm font-semibold text-pc-blue">{d.specialty}</span>}
                      {d.qualifications && <span className="mt-1 block text-sm text-pc-muted">{d.qualifications}</span>}
                      <a
                        href="#appointment"
                        onClick={() => pick(d.name)}
                        className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-bold text-pc-green-2 ring-1 ring-pc-line transition hover:bg-pc-green hover:text-white hover:ring-pc-green"
                      >
                        <CalendarCheck aria-hidden className="size-4" /> Book appointment
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="relative flex flex-col gap-3 border-t border-pc-line bg-pc-ice/60 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-9">
          <p className="text-sm font-semibold text-pc-muted">
            {dep.doctors.length > 0 ? `Need to see someone in ${dep.name}? Send a request and the front desk will call you back.` : `Ask the front desk about ${dep.name}.`}
          </p>
          <a
            href="#appointment"
            onClick={() => dep.doctors.length === 1 && pick(dep.doctors[0]!.name)}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-pc-green px-5 text-sm font-bold text-white transition hover:bg-pc-green-2"
          >
            <CalendarCheck aria-hidden className="size-4" /> Book an appointment
          </a>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------- Treatments

export interface Procedure {
  name: string;
  description: string;
  photo: PublicImage;
}

/**
 * Treatments and procedures: on large screens a big photo beside a numbered
 * list (the open one shows its description; it moves on by itself until the
 * visitor picks one); on phones a row of swipeable cards.
 */
export function ProcedureShowcase({ items }: { items: Procedure[] }) {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Moves on every 6 s while the showcase is on screen, until the visitor hovers or picks one.
  useEffect(() => {
    if (held || items.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      const r = box.current?.getBoundingClientRect();
      if (document.visibilityState === "visible" && r && r.height > 0 && r.top < window.innerHeight && r.bottom > 0) setActive((a) => (a + 1) % items.length);
    }, 6000);
    return () => window.clearInterval(t);
  }, [held, items.length]);

  const cur = items[active] ?? items[0]!;
  return (
    <>
      {/* Phones and tablets: swipeable cards. */}
      <ul className="pc-noscroll -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 lg:hidden">
        {items.map((p, i) => (
          <li key={p.name} className="w-[82%] max-w-[380px] shrink-0 snap-start overflow-hidden rounded-2xl bg-white shadow-pc ring-1 ring-pc-line">
            <div className="relative aspect-[4/3]">
              <Image src={p.photo.url} alt={p.photo.alt} fill sizes="80vw" className="object-cover" />
              <span className="absolute left-3 top-3 rounded-md bg-pc-navy/85 px-2 py-1 text-xs font-bold text-white">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className="p-5">
              <h3 className="text-lg font-extrabold leading-snug text-pc-navy">{p.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-pc-muted">{p.description}</p>
            </div>
          </li>
        ))}
      </ul>

      {/* Large screens: photo + list. */}
      <div ref={box} className="hidden gap-10 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-pc-navy shadow-pc-lg">
          <div key={cur.name} className="pc-fade absolute inset-0">
            <Image src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:1280px) 700px, 58vw" className="object-cover" />
          </div>
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-pc-deep/85 to-transparent" />
          <div key={`t-${cur.name}`} className="pc-in absolute inset-x-0 bottom-0 p-8 text-white">
            <p className="text-sm font-bold text-pc-green">
              {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight">{cur.name}</p>
          </div>
        </div>
        <ol className="flex flex-col justify-center divide-y divide-pc-line border-y border-pc-line">
          {items.map((p, i) => {
            const on = i === active;
            return (
              <li key={p.name}>
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => {
                    setActive(i);
                    setHeld(true);
                  }}
                  className="group flex w-full items-start gap-5 py-5 text-left"
                >
                  <span className={cn("mt-0.5 text-sm font-extrabold tabular-nums transition", on ? "text-pc-green" : "text-pc-muted/70")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-xl font-extrabold tracking-tight transition", on ? "text-pc-navy" : "text-pc-text/60 group-hover:text-pc-navy")}>{p.name}</span>
                    <span className={cn("grid transition-all duration-500", on ? "mt-2 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                      <span className="overflow-hidden text-[15px] leading-relaxed text-pc-muted">{p.description}</span>
                    </span>
                  </span>
                  <ArrowUpRight aria-hidden className={cn("mt-1 size-5 shrink-0 transition", on ? "rotate-45 text-pc-green" : "text-pc-muted/50 group-hover:text-pc-navy")} />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Doctors

/** Doctor cards with filter chips by department (or speciality). */
export function DoctorDirectory({ doctors, departments }: { doctors: PublicSiteDoctor[]; departments: Department[] }) {
  const tags = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const d of doctors) {
      const deps = departments.filter((x) => x.doctors.some((y) => y.name === d.name)).map((x) => x.name);
      m.set(d.name, deps.length ? deps : d.specialty ? [d.specialty] : []);
    }
    return m;
  }, [doctors, departments]);
  // In the hospital's department order; specialities (no departments) as they come.
  const filters = useMemo(() => {
    const used = new Set([...tags.values()].flat());
    return [...departments.map((d) => d.name).filter((n) => used.has(n)), ...[...used].filter((n) => !departments.some((d) => d.name === n))];
  }, [tags, departments]);
  const [filter, setFilter] = useState("");
  const shown = filter ? doctors.filter((d) => tags.get(d.name)?.includes(filter)) : doctors;

  return (
    <>
      {filters.length > 1 && (
        <div className="pc-noscroll -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 sm:flex-wrap sm:justify-center">
          {["", ...filters].map((f) => (
            <button
              key={f || "all"}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                "min-h-10 shrink-0 rounded-full px-4 text-sm font-bold transition",
                filter === f ? "bg-pc-navy text-white shadow-pc" : "bg-white text-pc-navy ring-1 ring-pc-line hover:ring-pc-blue/50",
              )}
            >
              {f || `All doctors (${doctors.length})`}
            </button>
          ))}
        </div>
      )}
      <ul
        key={filter || "all"}
        className={cn(
          "mx-auto grid grid-cols-2 gap-3 sm:gap-5",
          shown.length >= 3 && "lg:grid-cols-3",
          shown.length >= 4 && "xl:grid-cols-4",
          shown.length === 1 && "max-w-sm grid-cols-1 sm:grid-cols-1",
          shown.length === 2 && "max-w-3xl",
        )}
      >
        {shown.map((d, i) => (
          <li key={d.name} className="pc-in" style={{ animationDelay: `${Math.min(i, 7) * 60}ms` }}>
            <article className="pc-doc group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-pc ring-1 ring-pc-line transition duration-300 hover:-translate-y-1 hover:shadow-pc-lg">
              <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-pc-navy to-pc-blue">
                {d.photo ? (
                  <Image src={d.photo.url} alt={d.photo.alt} fill sizes="(min-width:1280px) 300px, (min-width:640px) 45vw, 90vw" className="object-cover object-top" />
                ) : (
                  <span aria-hidden className="flex size-full items-center justify-center text-6xl font-extrabold text-white/90">
                    {initials(d.name)}
                  </span>
                )}
                {d.role && <span className="absolute left-3 top-3 rounded-md bg-pc-green px-2.5 py-1 text-xs font-bold text-white shadow">{d.role}</span>}
                <a
                  href="#appointment"
                  onClick={() => pick(d.name)}
                  className="absolute inset-x-3 bottom-3 flex min-h-11 translate-y-2 items-center justify-center gap-2 rounded-lg bg-white/95 text-sm font-bold text-pc-navy opacity-0 shadow-pc backdrop-blur transition duration-300 hover:bg-pc-green hover:text-white group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
                  tabIndex={-1}
                  aria-hidden
                >
                  <CalendarCheck aria-hidden className="size-4" /> Book appointment
                </a>
              </div>
              <div className="flex flex-1 flex-col p-3.5 sm:p-5">
                <h3 className="text-[15px] font-extrabold leading-snug tracking-tight text-pc-navy sm:text-lg">{d.name}</h3>
                {d.specialty && <p className="mt-0.5 text-sm font-semibold text-pc-blue sm:text-base">{d.specialty}</p>}
                {d.qualifications && <p className="mt-1.5 flex-1 text-xs text-pc-muted sm:text-sm">{d.qualifications}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-pc-line pt-3 sm:mt-4">
                  <a href="#appointment" onClick={() => pick(d.name)} className="inline-flex items-center gap-1.5 text-sm font-bold text-pc-green-2 hover:text-pc-green">
                    <CalendarCheck aria-hidden className="size-4" strokeWidth={2.2} /> Book
                  </a>
                  {d.url && (
                    <a
                      href={d.url}
                      {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
                      className="inline-flex items-center gap-1 text-sm font-bold text-pc-navy hover:text-pc-blue"
                    >
                      View profile <ArrowUpRight aria-hidden className="size-4" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </>
  );
}
