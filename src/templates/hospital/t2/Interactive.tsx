"use client";

import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarCheck, Check, ChevronDown, Phone, Search, Stethoscope, Users } from "lucide-react";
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

interface PickerOption {
  value: string;
  label: string;
  sub?: string;
}

/**
 * A small dropdown that closes as soon as an option is picked (or on a click
 * outside, Escape or Tab). Its list floats over what is below, so the hero
 * never cuts it off. Keyboard: arrows move, Enter picks.
 */
function Picker({ label, value, options, onChange }: { label: string; value: string; options: PickerOption[]; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0]!;

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const choose = (v: string) => {
    onChange(v);
    setOpen(false);
    button.current?.focus();
  };
  const show = () => {
    setActive(
      Math.max(
        0,
        options.findIndex((o) => o.value === value),
      ),
    );
    setOpen(true);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" || e.key === "Tab") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return show();
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length);
    }
    if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      choose(options[active]!.value);
    }
  };

  return (
    <div ref={root} className="relative" onKeyDown={onKey}>
      <span id={`${id}-label`} className="text-xs font-bold uppercase tracking-[0.12em] text-pc-muted">
        {label}
      </span>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? setOpen(false) : show())}
        className={cn(
          "mt-1 flex h-11 w-full items-center gap-2 rounded-lg border bg-pc-ice pl-3.5 pr-3 text-left font-semibold text-pc-navy outline-none transition",
          open ? "border-pc-blue ring-2 ring-pc-blue/20" : "border-pc-line hover:border-pc-blue/50 focus-visible:border-pc-blue focus-visible:ring-2 focus-visible:ring-pc-blue/20",
        )}
      >
        <span id={`${id}-value`} className="min-w-0 flex-1 truncate">
          {current.label}
          {current.sub && <span className="font-normal text-pc-muted"> · {current.sub}</span>}
        </span>
        <ChevronDown aria-hidden className={cn("size-5 shrink-0 text-pc-muted transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-labelledby={`${id}-label`}
          className="pc-in absolute inset-x-0 top-full z-50 mt-1.5 max-h-64 overflow-y-auto rounded-xl bg-white py-1.5 shadow-pc-lg ring-1 ring-pc-line"
        >
          {options.map((o, i) => (
            <li
              key={o.value || "all"}
              role="option"
              aria-selected={o.value === value}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(o.value)}
              className={cn("flex cursor-pointer items-center gap-2 px-3.5 py-2.5 text-sm", i === active && "bg-pc-sky/70", o.value === value ? "font-bold text-pc-navy" : "text-pc-text")}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate">{o.label}</span>
                {o.sub && <span className="block truncate text-xs font-normal text-pc-muted">{o.sub}</span>}
              </span>
              {o.value === value && <Check aria-hidden className="size-4 shrink-0 text-pc-green-2" strokeWidth={2.6} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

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
  const byDepartment = departments.length > 0;

  return (
    <div className="rounded-2xl bg-white p-5 text-pc-text shadow-pc-lg ring-1 ring-white/60 short:p-4">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-pc-green-2">
        <Search aria-hidden className="size-4" strokeWidth={2.4} /> Find a doctor
      </p>
      <p className="mt-1 text-lg font-extrabold tracking-tight text-pc-navy">Book with the right specialist</p>
      <div className="mt-4 space-y-3 short:mt-3 short:space-y-2.5">
        <Picker
          label={byDepartment ? "Department" : "Speciality"}
          value={group}
          options={[{ value: "", label: byDepartment ? "All departments" : "All specialities" }, ...groups.map((g) => ({ value: g.name, label: g.name }))]}
          onChange={(v) => {
            setGroup(v);
            setDoctor("");
          }}
        />
        <Picker
          label="Doctor"
          value={chosen?.name ?? ""}
          options={[{ value: "", label: "Any doctor" }, ...list.map((d) => ({ value: d.name, label: d.name, ...(d.specialty ? { sub: d.specialty } : {}) }))]}
          onChange={setDoctor}
        />
      </div>
      <a
        href="#appointment"
        onClick={() => chosen && pick(chosen.name)}
        className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-pc-green font-bold text-white shadow-[0_14px_26px_-14px_rgb(30_158_106/0.9)] transition hover:bg-pc-green-2"
      >
        <CalendarCheck aria-hidden className="size-5" /> {chosen ? `Book with ${chosen.name}` : "Book appointment"}
      </a>
      <a href="#doctors" className="mt-2.5 flex items-center justify-center gap-1 text-sm font-bold text-pc-blue hover:text-pc-navy short:hidden">
        See all {doctors.length} doctors <ArrowRight aria-hidden className="size-4" />
      </a>
    </div>
  );
}

// -------------------------------------------------------------- Departments

/** Shows the doctors of one department in the doctors section ("Meet the doctors"). */
const showDoctors = (department: string) => window.dispatchEvent(new CustomEvent("pc:filter-doctors", { detail: department }));

/**
 * Departments as cards: icon, name, what it treats, its doctors by name,
 * and links to book or to meet the doctors (the doctors section filters to
 * the department). A navy card at the end helps visitors who aren't sure
 * which department they need.
 */
export function DepartmentGrid({ departments, phone }: { departments: Department[]; phone?: string }) {
  const cells = departments.length + 1;
  return (
    <ul className={cn("grid gap-5 sm:grid-cols-2 lg:grid-cols-3", cells % 4 === 0 && cells % 3 !== 0 && "xl:grid-cols-4")}>
      {departments.map((d, i) => {
        const Icon = departmentIcon(d.name);
        return (
          <li key={d.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 4) * 80}ms` }}>
            <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white p-6 shadow-pc ring-1 ring-pc-line transition duration-300 hover:-translate-y-1 hover:shadow-pc-lg sm:p-7">
              <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-pc-green to-pc-blue transition-transform duration-500 group-hover:scale-x-100" />
              <span aria-hidden className="absolute right-6 top-5 text-4xl font-extrabold tabular-nums text-pc-sky transition group-hover:text-pc-mint">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex size-14 items-center justify-center rounded-2xl bg-pc-sky text-pc-blue transition duration-300 group-hover:bg-pc-green group-hover:text-white group-hover:shadow-[0_14px_26px_-14px_rgb(30_158_106/0.9)]">
                <Icon aria-hidden className="size-7" strokeWidth={1.7} />
              </span>
              <h3 className="mt-5 pr-10 text-xl font-extrabold leading-snug tracking-tight text-pc-navy">{d.name}</h3>
              {d.description && <p className="mt-2 text-[15px] leading-relaxed text-pc-muted">{d.description}</p>}
              {d.doctors.length > 0 && (
                <ul className="mt-5 space-y-1.5 border-t border-dashed border-pc-line pt-4">
                  {d.doctors.map((doc) => (
                    <li key={doc.name} className="flex items-baseline gap-2 text-sm">
                      <Stethoscope aria-hidden className="size-4 shrink-0 translate-y-0.5 text-pc-green-2" />
                      <span className="min-w-0">
                        <span className="font-bold text-pc-navy">{doc.name}</span>
                        {doc.specialty && <span className="text-pc-muted"> · {doc.specialty}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
                <a
                  href="#appointment"
                  onClick={() => d.doctors.length === 1 && pick(d.doctors[0]!.name)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-pc-green-2 hover:text-pc-green"
                >
                  <CalendarCheck aria-hidden className="size-4" /> Book appointment
                </a>
                {d.doctors.length > 0 && (
                  <a href="#doctors" onClick={() => showDoctors(d.name)} className="inline-flex items-center gap-1 text-sm font-bold text-pc-navy hover:text-pc-blue">
                    Meet the {d.doctors.length === 1 ? "doctor" : "doctors"} <ArrowRight aria-hidden className="size-4 transition group-hover:translate-x-0.5" />
                  </a>
                )}
              </div>
            </article>
          </li>
        );
      })}
      <li className="cm-reveal" style={{ ["--cm-delay" as string]: `${(departments.length % 4) * 80}ms` }}>
        <div className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-pc-navy p-6 text-white shadow-pc-lg sm:p-7">
          <span aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-pc-blue/40 blur-2xl" />
          <span className="relative flex size-14 items-center justify-center rounded-2xl bg-white/10 text-pc-green">
            <Users aria-hidden className="size-7" strokeWidth={1.7} />
          </span>
          <h3 className="relative mt-5 text-xl font-extrabold leading-snug tracking-tight">Not sure which department?</h3>
          <p className="relative mt-2 text-[15px] leading-relaxed text-white/75">Tell us what the problem is when you book or call. The front desk will guide you to the right doctor.</p>
          <div className="relative mt-auto flex flex-wrap gap-2 pt-6">
            <a href="#appointment" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-pc-green px-4 text-sm font-bold text-white transition hover:bg-pc-green-2">
              <CalendarCheck aria-hidden className="size-4" /> Book appointment
            </a>
            {phone && (
              <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-bold text-white ring-1 ring-white/30 transition hover:bg-white/10">
                <Phone aria-hidden className="size-4" /> Call us
              </a>
            )}
          </div>
        </div>
      </li>
    </ul>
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
  useEffect(() => {
    const on = (e: Event) => {
      const dep = (e as CustomEvent<string>).detail;
      if (filters.includes(dep)) setFilter(dep);
    };
    window.addEventListener("pc:filter-doctors", on);
    return () => window.removeEventListener("pc:filter-doctors", on);
  }, [filters]);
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
