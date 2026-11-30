"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarCheck, CheckCircle2, ChevronDown, Search, Users } from "lucide-react";
import { ReadMore } from "@/components/public/ReadMore";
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
    <div className="rounded-2xl bg-white p-5 text-pc-text shadow-pc-lg ring-1 ring-white/60 short:p-4">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-pc-green-2">
        <Search aria-hidden className="size-4" strokeWidth={2.4} /> Find a doctor
      </p>
      <p className="mt-1 text-lg font-extrabold tracking-tight text-pc-navy">Book with the right specialist</p>
      <div className="mt-4 space-y-2.5 short:mt-3 short:space-y-2">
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
        <p key={chosen.name} className="pc-in mt-3 flex items-center gap-2 truncate rounded-lg bg-pc-mint/70 px-3 py-2 text-sm text-pc-text">
          <CheckCircle2 aria-hidden className="size-4 shrink-0 text-pc-green-2" />
          <span className="truncate">
            <span className="font-bold text-pc-navy">{chosen.name}</span>
            {chosen.specialty ? ` · ${chosen.specialty}` : ""}
          </span>
        </p>
      )}
      <a
        href="#appointment"
        onClick={() => chosen && pick(chosen.name)}
        className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-pc-green font-bold text-white shadow-[0_14px_26px_-14px_rgb(30_158_106/0.9)] transition hover:bg-pc-green-2"
      >
        <CalendarCheck aria-hidden className="size-5" /> Book appointment
      </a>
      <a href="#doctors" className="mt-2.5 flex items-center justify-center gap-1 text-sm font-bold text-pc-blue hover:text-pc-navy short:hidden">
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
                  <li key={d.name} className="flex items-start gap-4 rounded-2xl bg-pc-ice p-4 ring-1 ring-pc-line">
                    <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-pc-navy text-sm font-extrabold text-white">
                      {initials(d.name)}
                    </span>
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

const SHOW_FIRST = 7;

function TreatmentCard({ p, n, featured }: { p: Procedure; n: number; featured?: boolean }) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-pc ring-1 ring-pc-line transition duration-300 hover:shadow-pc-lg",
        featured && "lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
      )}
    >
      <div className={cn("relative aspect-[16/10] overflow-hidden bg-pc-navy", featured && "lg:aspect-auto lg:min-h-[380px]")}>
        <Image
          src={p.photo.url}
          alt={p.photo.alt}
          fill
          sizes={featured ? "(min-width:1280px) 680px, (min-width:1024px) 54vw, 92vw" : "(min-width:1280px) 400px, (min-width:640px) 45vw, 92vw"}
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-extrabold tabular-nums text-pc-navy shadow">{String(n).padStart(2, "0")}</span>
      </div>
      <div className={cn("flex flex-1 flex-col p-6", featured && "lg:justify-center lg:p-10")}>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-pc-green-2">Treatment</p>
        <h3 className={cn("mt-2 font-extrabold leading-snug tracking-tight text-pc-navy", featured ? "text-2xl sm:text-3xl" : "text-xl")}>{p.name}</h3>
        <span aria-hidden className="mt-4 block h-1 w-10 rounded-full bg-pc-green" />
        <ReadMore text={p.description} lines={featured ? 7 : 4} className="mt-4 text-[15px] leading-relaxed text-pc-muted" buttonClassName="text-pc-green-2 hover:text-pc-green" />
        <a href="#appointment" className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-pc-navy hover:text-pc-blue">
          <CalendarCheck aria-hidden className="size-4 text-pc-green" /> Ask about this treatment
        </a>
      </div>
    </article>
  );
}

/**
 * Treatments and procedures as articles: the first one large, the rest in a
 * grid; each with its photo, name and description (a few lines, "Read more"
 * for the rest). Long lists show the first seven and a "Show all" button.
 */
export function TreatmentArticles({ items }: { items: Procedure[] }) {
  const [all, setAll] = useState(false);
  const [first, ...rest] = items;
  if (!first) return null;
  const shown = all ? rest : rest.slice(0, SHOW_FIRST - 1);
  const cols = rest.length === 1 ? "" : rest.length === 2 || rest.length === 4 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <div className="space-y-6">
      <TreatmentCard p={first} n={1} featured />
      {shown.length > 0 && (
        <ul className={cn("grid gap-6", cols)}>
          {shown.map((p, i) => (
            <li key={`${p.name}-${i}`} className={cn(i >= SHOW_FIRST - 1 && "pc-in")}>
              <TreatmentCard p={p} n={i + 2} />
            </li>
          ))}
        </ul>
      )}
      {rest.length > SHOW_FIRST - 1 && (
        <div className="text-center">
          <button
            type="button"
            aria-expanded={all}
            onClick={() => setAll((a) => !a)}
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-white px-6 font-bold text-pc-navy ring-1 ring-pc-line transition hover:ring-pc-blue"
          >
            {all ? "Show fewer treatments" : `Show all ${items.length} treatments`}
            <ChevronDown aria-hidden className={cn("size-4 transition-transform", all && "rotate-180")} />
          </button>
        </div>
      )}
    </div>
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
        <div className="pc-noscroll -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 py-2 sm:flex-wrap sm:justify-center">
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
