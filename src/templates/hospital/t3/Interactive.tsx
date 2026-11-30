"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarCheck, ChevronDown, Phone, Stethoscope, X } from "lucide-react";
import { ReadMore } from "@/components/public/ReadMore";
import { cn } from "@/lib/cn";
import { initials } from "@/templates/clinic/helpers";
import { departmentIcon } from "@/templates/hospital/department-icons";
import { Picker } from "@/templates/hospital/Picker";
import type { PublicImage, PublicSiteDoctor } from "@/templates/types";

/**
 * Grace Care's interactive parts: the hero booking bar, the specialities grid
 * (each opens a panel with what it treats and its doctors), the treatment
 * stories, the doctors slider and the patient information tabs. "Book" picks
 * the doctor in the appointment form (Bright Care's `bc:pick-doctor` event).
 */

export interface Department {
  name: string;
  description?: string;
  doctors: PublicSiteDoctor[];
}

const pick = (name: string) => window.dispatchEvent(new CustomEvent("bc:pick-doctor", { detail: name }));

/** Departments, or the doctors' specialities when the hospital lists no departments. */
function useGroups(departments: Department[], doctors: PublicSiteDoctor[]) {
  return useMemo<Department[]>(() => {
    if (departments.length) return departments.filter((d) => d.doctors.length);
    const by = new Map<string, PublicSiteDoctor[]>();
    for (const d of doctors) if (d.specialty) by.set(d.specialty, [...(by.get(d.specialty) ?? []), d]);
    return [...by].map(([name, ds]) => ({ name, doctors: ds }));
  }, [departments, doctors]);
}

// ------------------------------------------------------------- Booking bar

/** Hero booking bar: speciality, doctor, book. */
export function BookingBar({ departments, doctors, phone }: { departments: Department[]; doctors: PublicSiteDoctor[]; phone?: string }) {
  const groups = useGroups(departments, doctors);
  const [group, setGroup] = useState("");
  const [doctor, setDoctor] = useState("");
  const list = group ? (groups.find((g) => g.name === group)?.doctors ?? []) : doctors;
  const chosen = list.find((d) => d.name === doctor) ?? (list.length === 1 ? list[0] : undefined);
  return (
    <div className="grid items-end gap-3 rounded-[1.75rem] bg-white p-4 shadow-gc-lg ring-1 ring-gc-line sm:p-5 md:grid-cols-[1fr_1fr_auto]">
      <Picker
        label="Speciality"
        value={group}
        options={[{ value: "", label: "All specialities" }, ...groups.map((g) => ({ value: g.name, label: g.name }))]}
        onChange={(v) => {
          setGroup(v);
          setDoctor("");
        }}
        buttonClassName="rounded-full"
      />
      <Picker
        label="Doctor"
        value={chosen?.name ?? ""}
        options={[{ value: "", label: "Any doctor" }, ...list.map((d) => ({ value: d.name, label: d.name, ...(d.specialty ? { sub: d.specialty } : {}) }))]}
        onChange={setDoctor}
        buttonClassName="rounded-full"
      />
      <div className="flex items-center gap-3">
        <a
          href="#appointment"
          onClick={() => chosen && pick(chosen.name)}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gc-rose px-6 font-bold text-white shadow-[0_14px_26px_-14px_rgb(194_56_107/0.9)] transition hover:bg-gc-rose-2 md:flex-none"
        >
          <CalendarCheck aria-hidden className="size-5" /> Book now
        </a>
        {phone && (
          <a
            href={`tel:+${phone}`}
            aria-label="Call the hospital"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gc-blush text-gc-plum ring-1 ring-gc-line transition hover:bg-gc-plum hover:text-white"
          >
            <Phone aria-hidden className="size-5" />
          </a>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------ Specialities

/**
 * Specialities as tiles; each opens a panel (a dialog) with what it treats,
 * its doctors by name and a booking button. Works with the keyboard; Escape
 * or the backdrop closes it.
 */
export function SpecialityGrid({ departments, phone }: { departments: Department[]; phone?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Department | null>(null);
  const show = (d: Department) => {
    setOpen(d);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const Icon = open ? departmentIcon(open.name) : Stethoscope;

  return (
    <>
      <ul className={cn("grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3", departments.length % 4 === 0 || departments.length >= 7 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
        {departments.map((d, i) => {
          const DIcon = departmentIcon(d.name);
          return (
            <li key={d.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 4) * 70}ms` }}>
              <button
                type="button"
                onClick={() => show(d)}
                aria-haspopup="dialog"
                className="group relative flex h-full w-full flex-col items-start overflow-hidden rounded-[1.75rem] bg-white p-5 text-left shadow-gc ring-1 ring-gc-line transition duration-300 hover:-translate-y-1 hover:shadow-gc-lg hover:ring-gc-rose/40 sm:p-6"
              >
                <span aria-hidden className="absolute -right-8 -top-8 size-28 rounded-full bg-gc-blush transition duration-500 group-hover:scale-[2.6] group-hover:bg-gc-rose-soft" />
                <span className="relative flex size-14 items-center justify-center rounded-2xl bg-gc-plum text-white transition duration-300 group-hover:bg-gc-rose">
                  <DIcon aria-hidden className="size-7" strokeWidth={1.6} />
                </span>
                <span className="relative mt-5 font-display text-lg font-semibold leading-snug text-gc-plum sm:text-xl">{d.name}</span>
                <span className="relative mt-1 text-sm text-gc-muted">{d.doctors.length ? `${d.doctors.length} doctor${d.doctors.length === 1 ? "" : "s"}` : "Department"}</span>
                <span className="relative mt-4 inline-flex items-center gap-1 text-sm font-bold text-gc-rose">
                  Learn more <ArrowRight aria-hidden className="size-4 transition group-hover:translate-x-1" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && close()}
        aria-label={open?.name}
        className="gc-dialog m-auto w-[min(640px,calc(100vw-2rem))] max-w-none overflow-visible bg-transparent p-0 text-gc-text"
      >
        {open && (
          <div className="gc-in relative max-h-[85dvh] overflow-y-auto rounded-[2rem] bg-white shadow-gc-lg">
            <div className="relative overflow-hidden bg-gc-plum px-7 pb-8 pt-7 text-white sm:px-9">
              <span aria-hidden className="absolute -right-10 -top-10 size-48 rounded-full bg-gc-rose/30 blur-2xl" />
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
              >
                <X aria-hidden className="size-5" />
              </button>
              <span className="relative flex size-14 items-center justify-center rounded-2xl bg-white/10 text-gc-rose-soft">
                <Icon aria-hidden className="size-7" strokeWidth={1.6} />
              </span>
              <h3 className="relative mt-5 pr-10 font-display text-3xl font-semibold">{open.name}</h3>
              {open.description && <p className="relative mt-2 text-white/80">{open.description}</p>}
            </div>
            <div className="px-7 py-6 sm:px-9">
              {open.doctors.length > 0 && (
                <>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-gc-muted">{open.doctors.length === 1 ? "Your doctor" : "Doctors"}</p>
                  <ul className="mt-3 divide-y divide-gc-line">
                    {open.doctors.map((d) => (
                      <li key={d.name} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <span className="min-w-0">
                          <span className="block font-bold text-gc-plum">{d.name}</span>
                          <span className="block text-sm text-gc-muted">{[d.specialty, d.qualifications].filter(Boolean).join(" · ")}</span>
                        </span>
                        <a
                          href="#appointment"
                          onClick={() => {
                            pick(d.name);
                            close();
                          }}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gc-blush px-4 text-sm font-bold text-gc-rose-2 ring-1 ring-gc-line transition hover:bg-gc-rose hover:text-white"
                        >
                          <CalendarCheck aria-hidden className="size-4" /> Book
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <div className="mt-6 flex flex-wrap gap-2">
                <a href="#appointment" onClick={close} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gc-rose px-5 text-sm font-bold text-white transition hover:bg-gc-rose-2">
                  <CalendarCheck aria-hidden className="size-4" /> Book an appointment
                </a>
                {phone && (
                  <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-gc-plum ring-1 ring-gc-line transition hover:ring-gc-rose">
                    <Phone aria-hidden className="size-4" /> Call
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

// -------------------------------------------------------------- Treatments

export interface Procedure {
  name: string;
  description: string;
  photo: PublicImage;
}

const SHOW_FIRST = 4;

/**
 * Treatments and procedures as stories: photo and text side by side,
 * alternating sides; each description shows a few lines with "Read more".
 * Long lists show the first four and a "Show all" button.
 */
export function TreatmentStories({ items }: { items: Procedure[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, SHOW_FIRST);
  return (
    <div>
      <ol className="space-y-14 sm:space-y-20">
        {shown.map((p, i) => (
          <li key={`${p.name}-${i}`} className={cn("grid items-center gap-8 md:grid-cols-2 lg:gap-16", i >= SHOW_FIRST ? "gc-in" : "cm-reveal")}>
            <div className={cn("relative", i % 2 === 1 && "md:order-2")}>
              <span aria-hidden className={cn("absolute -bottom-4 size-2/3 rounded-[2rem] bg-gc-rose-soft", i % 2 === 1 ? "-left-4" : "-right-4")} />
              <div className="group relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-gc-lg">
                <Image src={p.photo.url} alt={p.photo.alt} fill sizes="(min-width:1024px) 560px, (min-width:768px) 46vw, 92vw" className="object-cover transition duration-700 group-hover:scale-105" />
              </div>
            </div>
            <div className={cn(i % 2 === 1 && "md:order-1")}>
              <p className="flex items-center gap-3 text-sm font-bold text-gc-rose">
                <span className="font-display text-3xl font-semibold text-gc-rose-soft [-webkit-text-stroke:1px_var(--color-gc-rose)]">{String(i + 1).padStart(2, "0")}</span>
                Treatment
              </p>
              <h3 className="mt-3 font-display text-[28px] font-semibold leading-tight text-gc-plum sm:text-[34px]">{p.name}</h3>
              <ReadMore text={p.description} lines={5} className="mt-4 text-[16px] leading-relaxed text-gc-muted" buttonClassName="text-gc-rose hover:text-gc-rose-2" />
              <a
                href="#appointment"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-gc-plum ring-1 ring-gc-line transition hover:bg-gc-plum hover:text-white"
              >
                <CalendarCheck aria-hidden className="size-4" /> Ask about this treatment
              </a>
            </div>
          </li>
        ))}
      </ol>
      {items.length > SHOW_FIRST && (
        <div className="mt-14 text-center">
          <button
            type="button"
            aria-expanded={all}
            onClick={() => setAll((a) => !a)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gc-plum px-7 font-bold text-white transition hover:bg-gc-rose"
          >
            {all ? "Show fewer treatments" : `Show all ${items.length} treatments`}
            <ChevronDown aria-hidden className={cn("size-4 transition-transform", all && "rotate-180")} />
          </button>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------- Doctors

/** Doctors in a swipeable row with arrows, filtered by department (or speciality). */
export function DoctorSlider({ doctors, departments }: { doctors: PublicSiteDoctor[]; departments: Department[] }) {
  const tags = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const d of doctors) {
      const deps = departments.filter((x) => x.doctors.some((y) => y.name === d.name)).map((x) => x.name);
      m.set(d.name, deps.length ? deps : d.specialty ? [d.specialty] : []);
    }
    return m;
  }, [doctors, departments]);
  const filters = useMemo(() => {
    const used = new Set([...tags.values()].flat());
    return [...departments.map((d) => d.name).filter((n) => used.has(n)), ...[...used].filter((n) => !departments.some((d) => d.name === n))];
  }, [tags, departments]);
  const [filter, setFilter] = useState("");
  const shown = filter ? doctors.filter((d) => tags.get(d.name)?.includes(filter)) : doctors;
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const on = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    on();
    el.scrollTo({ left: 0 });
    el.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      el.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [filter]);

  const move = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 300) + 20), behavior: "smooth" });
  };

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {filters.length > 1 ? (
          <div className="gc-noscroll -mx-4 flex gap-2 overflow-x-auto px-4 py-1.5 sm:mx-0 sm:flex-wrap sm:px-0">
            {["", ...filters].map((f) => (
              <button
                key={f || "all"}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  "min-h-10 shrink-0 rounded-full px-4 text-sm font-bold transition",
                  filter === f ? "bg-gc-plum text-white" : "bg-white text-gc-plum ring-1 ring-gc-line hover:ring-gc-rose/50",
                )}
              >
                {f || "All"}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <div className="hidden shrink-0 gap-2 sm:flex">
          <button
            type="button"
            aria-label="Previous doctors"
            disabled={edge.start}
            onClick={() => move(-1)}
            className="flex size-12 items-center justify-center rounded-full bg-white text-gc-plum ring-1 ring-gc-line transition hover:bg-gc-plum hover:text-white disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-gc-plum"
          >
            <ArrowLeft aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            aria-label="More doctors"
            disabled={edge.end}
            onClick={() => move(1)}
            className="flex size-12 items-center justify-center rounded-full bg-gc-plum text-white transition hover:bg-gc-rose disabled:opacity-40 disabled:hover:bg-gc-plum"
          >
            <ArrowRight aria-hidden className="size-5" />
          </button>
        </div>
      </div>
      <ul ref={row} key={filter || "all"} className="gc-noscroll -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
        {shown.map((d, i) => (
          <li key={d.name} className="gc-in w-[78%] max-w-[300px] shrink-0 snap-start sm:w-[280px]" style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
            <article className="group flex h-full flex-col">
              <div className="relative aspect-[4/5] overflow-hidden rounded-b-[1.75rem] rounded-t-[999px] bg-gradient-to-b from-gc-rose-soft to-gc-blush ring-1 ring-gc-line">
                {d.photo ? (
                  <Image src={d.photo.url} alt={d.photo.alt} fill sizes="300px" className="object-cover object-top transition duration-700 group-hover:scale-105" />
                ) : (
                  <span aria-hidden className="flex size-full items-center justify-center font-display text-6xl font-semibold text-gc-plum/80">
                    {initials(d.name)}
                  </span>
                )}
                {d.role && <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-gc-rose-2 shadow">{d.role}</span>}
              </div>
              <div className="flex flex-1 flex-col px-1 pt-4 text-center">
                <h3 className="font-display text-xl font-semibold text-gc-plum">{d.name}</h3>
                {d.specialty && <p className="mt-0.5 text-sm font-bold text-gc-rose">{d.specialty}</p>}
                {d.qualifications && <p className="mt-1 flex-1 text-sm text-gc-muted">{d.qualifications}</p>}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <a
                    href="#appointment"
                    onClick={() => pick(d.name)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gc-plum px-4 text-sm font-bold text-white transition hover:bg-gc-rose"
                  >
                    <CalendarCheck aria-hidden className="size-4" /> Book
                  </a>
                  {d.url && (
                    <a
                      href={d.url}
                      {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
                      className="inline-flex min-h-10 items-center gap-1 rounded-full px-4 text-sm font-bold text-gc-plum ring-1 ring-gc-line hover:ring-gc-rose"
                    >
                      Profile <ArrowUpRight aria-hidden className="size-4" />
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

// ------------------------------------------------------------ Info tabs

export interface InfoTab {
  key: string;
  label: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

/** Patient and visitor information in tabs (a row of chips on phones). */
export function InfoTabs({ tabs }: { tabs: InfoTab[] }) {
  const [active, setActive] = useState(tabs[0]?.key ?? "");
  const cur = tabs.find((t) => t.key === active) ?? tabs[0];
  if (!cur) return null;
  return (
    <div className="overflow-hidden rounded-[2rem] bg-white shadow-gc-lg ring-1 ring-gc-line">
      <div role="tablist" aria-label="Patient information" className="gc-noscroll flex gap-1 overflow-x-auto border-b border-gc-line bg-gc-blush/60 p-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`gc-tab-${t.key}`}
            aria-selected={t.key === cur.key}
            aria-controls="gc-tab-panel"
            onClick={() => setActive(t.key)}
            className={cn(
              "flex min-h-12 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-bold transition",
              t.key === cur.key ? "bg-white text-gc-rose shadow-gc" : "text-gc-plum/70 hover:text-gc-plum",
            )}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>
      <div id="gc-tab-panel" role="tabpanel" aria-labelledby={`gc-tab-${cur.key}`} key={cur.key} className="gc-in p-6 sm:p-10">
        {cur.content}
      </div>
    </div>
  );
}
