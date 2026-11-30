"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarCheck, GraduationCap } from "lucide-react";
import { ReadMore } from "@/components/public/ReadMore";
import { cn } from "@/lib/cn";
import { initials } from "@/templates/clinic/helpers";
import { Picker } from "@/templates/hospital/Picker";
import type { PublicImage, PublicSiteDoctor } from "@/templates/types";

/**
 * Serene Care's interactive parts: the treatments reader and the doctors
 * directory with a department dropdown. "Book" picks the doctor in the
 * appointment form (Bright Care's `bc:pick-doctor` event).
 */

export interface Department {
  name: string;
  description?: string;
  doctors: PublicSiteDoctor[];
}

const pick = (name: string) => window.dispatchEvent(new CustomEvent("bc:pick-doctor", { detail: name }));

// -------------------------------------------------------------- Treatments

export interface Procedure {
  name: string;
  description: string;
  photo: PublicImage;
}

const firstLine = (t: string) => t.split(/\n+/)[0]!;

/**
 * Treatments and procedures as a reader: on large screens a list of titles
 * with their first lines beside the open article (photo, title, full text
 * with Read more); on phones and tablets each treatment is a card.
 */
export function TreatmentReader({ items }: { items: Procedure[] }) {
  const [active, setActive] = useState(0);
  const cur = items[active] ?? items[0]!;
  return (
    <>
      {/* Phones and tablets: cards. */}
      <ul className="grid gap-6 md:grid-cols-2 lg:hidden">
        {items.map((p, i) => (
          <li key={`${p.name}-${i}`} className="overflow-hidden rounded-3xl bg-white shadow-tc ring-1 ring-tc-line">
            <div className="relative aspect-[16/10]">
              <Image src={p.photo.url} alt={p.photo.alt} fill sizes="(min-width:768px) 46vw, 92vw" className="object-cover" />
              <span className="absolute left-4 top-4 rounded-full bg-tc-amber px-3 py-1 text-xs font-extrabold text-tc-deep">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-extrabold leading-snug tracking-tight text-tc-deep">{p.name}</h3>
              <ReadMore text={p.description} lines={4} className="mt-3 text-[15px] leading-relaxed text-tc-muted" buttonClassName="text-tc-teal hover:text-tc-teal-2" />
            </div>
          </li>
        ))}
      </ul>

      {/* Large screens: list + reading pane. */}
      <div className="hidden gap-8 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <ol role="tablist" aria-label="Treatments" className="space-y-2">
          {items.map((p, i) => {
            const on = i === active;
            return (
              <li key={`${p.name}-${i}`}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="tc-treatment"
                  onClick={() => setActive(i)}
                  className={cn(
                    "group flex w-full items-start gap-4 rounded-2xl p-4 text-left transition",
                    on ? "bg-tc-teal text-white shadow-tc-lg" : "bg-white text-tc-text ring-1 ring-tc-line hover:ring-tc-teal/40",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold tabular-nums",
                      on ? "bg-tc-amber text-tc-deep" : "bg-tc-mint text-tc-teal",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block font-extrabold leading-snug", on ? "text-white" : "text-tc-deep")}>{p.name}</span>
                    <span className={cn("mt-1 line-clamp-2 block text-sm", on ? "text-white/75" : "text-tc-muted")}>{firstLine(p.description)}</span>
                  </span>
                  <ArrowRight aria-hidden className={cn("mt-1 size-4 shrink-0 transition", on ? "text-tc-amber" : "text-tc-muted/60 group-hover:translate-x-0.5")} />
                </button>
              </li>
            );
          })}
        </ol>
        <article id="tc-treatment" role="tabpanel" aria-label={cur.name} key={cur.name} className="tc-in self-start overflow-hidden rounded-3xl bg-white shadow-tc-lg ring-1 ring-tc-line">
          <div className="relative aspect-[16/9]">
            <Image src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:1280px) 700px, 56vw" className="object-cover" />
          </div>
          <div className="p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-tc-amber-2">Treatment {String(active + 1).padStart(2, "0")}</p>
            <h3 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-tc-deep">{cur.name}</h3>
            <ReadMore key={cur.name} text={cur.description} lines={6} className="mt-4 text-[16px] leading-relaxed text-tc-muted" buttonClassName="text-tc-teal hover:text-tc-teal-2" />
            <a href="#appointment" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-tc-mint px-5 text-sm font-bold text-tc-teal-2 transition hover:bg-tc-teal hover:text-white">
              <CalendarCheck aria-hidden className="size-4" /> Ask about this treatment
            </a>
          </div>
        </article>
      </div>
    </>
  );
}

// ----------------------------------------------------------------- Doctors

/** Doctor profile cards (photo beside the details) with a department dropdown. */
export function DoctorDirectory({ doctors, departments }: { doctors: PublicSiteDoctor[]; departments: Department[] }) {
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

  return (
    <>
      {filters.length > 1 && (
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Picker
            label={departments.length ? "Department" : "Speciality"}
            value={filter}
            options={[{ value: "", label: `All doctors (${doctors.length})` }, ...filters.map((f) => ({ value: f, label: f }))]}
            onChange={setFilter}
            className="w-full sm:w-80"
            buttonClassName="rounded-full bg-white"
          />
          <p className="text-sm font-semibold text-tc-muted" aria-live="polite">
            Showing {shown.length} of {doctors.length} doctors
          </p>
        </div>
      )}
      <ul key={filter || "all"} className={cn("grid gap-5", shown.length > 1 && "lg:grid-cols-2")}>
        {shown.map((d, i) => (
          <li key={d.name} className="tc-in" style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
            <article className="group flex h-full gap-4 rounded-3xl bg-white p-3 shadow-tc ring-1 ring-tc-line transition duration-300 hover:-translate-y-0.5 hover:shadow-tc-lg sm:gap-6 sm:p-4">
              <div className="relative aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-tc-teal to-tc-aqua sm:w-40">
                {d.photo ? (
                  <Image src={d.photo.url} alt={d.photo.alt} fill sizes="160px" className="object-cover object-top transition duration-700 group-hover:scale-105" />
                ) : (
                  <span aria-hidden className="flex size-full items-center justify-center text-4xl font-extrabold text-white/90">
                    {initials(d.name)}
                  </span>
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col py-1 sm:py-2">
                {d.role && <span className="mb-1.5 self-start rounded-full bg-tc-amber-soft px-2.5 py-0.5 text-xs font-bold text-tc-amber-2">{d.role}</span>}
                <h3 className="text-lg font-extrabold leading-snug tracking-tight text-tc-deep sm:text-xl">{d.name}</h3>
                {d.specialty && <p className="mt-0.5 text-sm font-bold text-tc-teal sm:text-base">{d.specialty}</p>}
                {d.qualifications && (
                  <p className="mt-2 flex items-start gap-1.5 text-sm text-tc-muted">
                    <GraduationCap aria-hidden className="mt-0.5 size-4 shrink-0 text-tc-aqua" /> {d.qualifications}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                  <a
                    href="#appointment"
                    onClick={() => pick(d.name)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-tc-teal px-4 text-sm font-bold text-white transition hover:bg-tc-teal-2"
                  >
                    <CalendarCheck aria-hidden className="size-4" /> Book
                  </a>
                  {d.url && (
                    <a
                      href={d.url}
                      {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
                      className="inline-flex min-h-10 items-center gap-1 rounded-full px-4 text-sm font-bold text-tc-deep ring-1 ring-tc-line hover:ring-tc-teal"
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
