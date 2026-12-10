import { SITE_STOCK, pickAboutPhoto, stockHero, stockPhoto } from "@/templates/design-photos";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarCheck,
  Car,
  Clock,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Siren,
  Stethoscope,
  Sun,
} from "lucide-react";
import { Gallery } from "@/components/public/Gallery";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { absUrl } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { facilityIcon, initials, LINK_LABELS, serviceGroups } from "@/templates/clinic/helpers";
import { SERVICE_ICONS } from "@/templates/clinic/service-icons";
import { BackToTop, BookDoctor, OpenNow, WeekBoard } from "@/templates/clinic/t2/Interactive";
import { SiteAppointmentForm } from "@/templates/clinic/t2/SiteAppointmentForm";
import { ShowAfter } from "@/templates/portfolio/classic/ShowAfter";
import { CountUp, RevealObserver } from "@/templates/portfolio/t2/Motion";
import type { PublicSiteDoctor, SiteTemplateProps } from "@/templates/types";
import { TreatmentNotes } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Skin clinic design 3 — "Aura" (clinic slot t7; Design 3 in the Skin clinic
 * picker). Warm and friendly: terracotta, sand and deep olive, bold rounded
 * sans-serif headings with a hand-drawn underline, pill buttons and soft
 * rounded cards.
 *
 * A centred hero (name, tagline, buttons and concern chips) over a reel of
 * photos that drifts slowly across the screen, with hours, doctors and
 * location as pills, all inside the first screen on laptops; about with
 * figures; treatments as colour blocks, one per group (Skin, Hair…), with
 * every service and its description visible; treatment notes (the clinic's
 * own treatment photos with a name and a few paragraphs, lib/procedures.ts):
 * a list beside a large photo that follows the pointer, read in a
 * split-screen reader; doctors with round portraits; the first visit beside
 * a photo on olive; timings; facilities and equipment; registration and
 * insurance; gallery; appointment; map; quick facts; olive footer with the
 * clinic login.
 *
 * Every section hides itself when empty. Presentation only: H1, intro, quick
 * facts and JSON-LD come from SiteView. NMC: no ratings, reviews,
 * testimonials, before/after photos or outcome claims. Shared parts (open
 * badge, week table, form, back to top) come from Bright Care, re-coloured
 * by `.au-theme`.
 */

const STOCK = SITE_STOCK["aura"]!;

/** A hand-drawn terracotta underline. */
function Squiggle({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 300 18" preserveAspectRatio="none" className={cn("au-squiggle block h-3 text-au-clay", className)}>
      <path d="M3 12 C 40 2, 70 2, 100 10 S 160 18, 200 8 S 260 2, 297 10" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** A small pill with a sun. */
function Eyebrow({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-bold",
        light ? "bg-white/10 text-au-peach ring-1 ring-white/15" : "bg-white text-au-clay-2 ring-1 ring-au-line",
      )}
    >
      <Sun aria-hidden className="size-4" strokeWidth={2} />
      {children}
    </p>
  );
}

function SectionHead({
  eyebrow,
  title,
  accent,
  intro,
  id,
  light,
  center = true,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  intro?: string;
  id: string;
  light?: boolean;
  center?: boolean;
}) {
  return (
    <div className={cn("cm-reveal mb-12 max-w-2xl", center && "mx-auto text-center")}>
      <Eyebrow light={light}>{eyebrow}</Eyebrow>
      <h2 id={id} className={cn("mt-5 text-[34px] font-extrabold leading-[1.08] tracking-[-0.025em] sm:text-[48px]", light ? "text-white" : "text-au-olive")}>
        {title}
        {accent && (
          <>
            {" "}
            <span className="relative inline-block text-au-clay">
              {accent}
              <Squiggle className="absolute -bottom-2 left-0 w-full" />
            </span>
          </>
        )}
      </h2>
      {intro && <p className={cn("mt-6 text-[17px] leading-relaxed", light ? "text-white/70" : "text-au-muted")}>{intro}</p>}
    </div>
  );
}

function DoctorCard({ d, i }: { d: PublicSiteDoctor; i: number }) {
  return (
    <li className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 3) * 110}ms` }}>
      <article className="flex h-full flex-col items-center rounded-[36px] bg-white px-6 pb-7 pt-9 text-center shadow-au ring-1 ring-au-line">
        <div className="relative size-48">
          <svg aria-hidden viewBox="0 0 200 200" className="au-turn absolute inset-0 size-full text-au-clay/60">
            <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-3 overflow-hidden rounded-full bg-au-sand">
            {d.photo ? (
              <Image src={d.photo.url} alt={d.photo.alt} fill sizes="168px" className="object-cover object-top" />
            ) : (
              <span aria-hidden className="flex size-full items-center justify-center bg-au-peach text-5xl font-extrabold text-au-clay">
                {initials(d.name)}
              </span>
            )}
          </div>
          {d.role && (
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-au-clay px-3.5 py-1 text-xs font-bold text-white shadow-au">
              {d.role}
            </span>
          )}
        </div>
        <h3 className="mt-7 text-2xl font-extrabold tracking-tight text-au-olive">{d.name}</h3>
        {d.specialty && <p className="mt-1 font-semibold text-au-clay">{d.specialty}</p>}
        {d.qualifications && <p className="mt-3 flex-1 text-sm leading-relaxed text-au-muted">{d.qualifications}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full bg-au-sand px-4 py-2">
            <BookDoctor name={d.name} className="!text-au-olive hover:!text-au-clay" />
          </span>
          {d.url && (
            <a
              href={d.url}
              {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
              className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-bold text-au-olive ring-1 ring-au-line hover:ring-au-clay"
            >
              Profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

/** Colour blocks for the treatment groups, in turn. */
const TILE = [
  { box: "bg-au-olive text-white", chip: "bg-white/10 text-au-peach", name: "text-white", text: "text-white/70", icon: "bg-white/10 text-au-peach", line: "border-white/10" },
  {
    box: "bg-au-sage text-au-olive",
    chip: "bg-white/70 text-au-olive",
    name: "text-au-olive",
    text: "text-au-olive/70",
    icon: "bg-white text-au-olive",
    line: "border-au-olive/10",
  },
  {
    box: "bg-au-peach text-au-olive",
    chip: "bg-white/70 text-au-clay-2",
    name: "text-au-olive",
    text: "text-au-olive/70",
    icon: "bg-white text-au-clay",
    line: "border-au-clay/15",
  },
  {
    box: "bg-white text-au-olive ring-1 ring-au-line",
    chip: "bg-au-sand text-au-clay-2",
    name: "text-au-olive",
    text: "text-au-muted",
    icon: "bg-au-sand text-au-clay",
    line: "border-au-line",
  },
];

export default function ClinicAura({ site: s, seo }: SiteTemplateProps) {
  const typeName = s.category?.name ?? "Skin Clinic";
  const area = s.address.area.name;
  const city = s.address.city.name;
  const phone = s.phones[0];
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hello ${s.name}, I would like to book a visit.`)}` : undefined;
  const thisYear = new Date().getFullYear();
  const years = s.yearStarted && s.yearStarted < thisYear ? thisYear - s.yearStarted : undefined;
  const hasTimings = s.is24x7 || s.timings.some((t) => t.slots.length > 0);
  const hourLines =
    s.is24x7 || !hasTimings
      ? []
      : openDaysSummary(s.timings)
          .split(" | ")
          .map((line) => ({ days: line.split(" · ")[0]!, hours: line.split(" · ")[1] ?? "" }));
  const groups = serviceGroups(s);
  const chips = s.services.map((x) => x.name).slice(0, 5);
  const reel = [...(s.coverPhoto ? [{ src: s.coverPhoto.url, alt: s.coverPhoto.alt }] : []), ...stockHero(STOCK.hero, s.designPhotos)].slice(0, 6);
  const aboutPhoto = pickAboutPhoto("about", s.designPhotos, s.gallery[0], STOCK.about!);
  const withPhotos = s.doctors.filter((d) => d.photo).slice(0, 3);
  const insurance = s.insurance && (s.insurance.cashless || s.insurance.providers.length > 0) ? s.insurance : undefined;
  // Bento: with 4+ groups the first is tall, and an odd one out at the end spans two columns.
  const bento = groups.length >= 4;

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(s.hiddenSections);
  const nav: NavLink[] = visibleLinks(s.hiddenSections, [
    { label: "About", href: "#about" },
    ...(groups.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(s.procedures.length ? [{ label: "Notes", href: "#journal" }] : []),
    ...(s.doctors.length ? [{ label: s.doctors.length === 1 ? "Doctor" : "Doctors", href: "#doctors" }] : []),
    ...(hasTimings ? [{ label: "Timings", href: "#timings" }] : []),
    { label: "Contact", href: "#contact" },
    ...(s.cardUrl ? [{ label: "Visiting card", href: s.cardUrl }] : []),
  ]);
  const footerLinks: NavLink[] = visibleLinks(s.hiddenSections, [
    ...nav.filter((l) => l.href.startsWith("#")),
    ...(s.gallery.length ? [{ label: "Gallery", href: "#gallery" }] : []),
    ...(s.facilities.length || s.equipment.length ? [{ label: "Facilities", href: "#facilities" }] : []),
  ]);
  const figures = [
    ...(years ? [{ value: years, suffix: "+", label: "Years caring for skin" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Dermatologist" : "Doctors" }] : []),
    ...(s.services.length ? [{ value: s.services.length, suffix: "", label: "Treatments" }] : []),
  ];
  const steps = [
    { title: "Say hello", text: "Call, WhatsApp or send the form, and the clinic confirms a time that suits you." },
    { title: "A proper look", text: "The doctor examines your skin, hair or nails closely and goes through your routine, products and history." },
    { title: "Your plan, written down", text: "Medicines, skin care and, if needed, procedures: how many sessions, how far apart and what aftercare." },
    { title: "Check-ins", text: "Follow-up visits to see how your skin responds, and to change the plan when it needs to." },
  ];

  return (
    <div id="top" className="au-theme overflow-x-clip bg-au-cream font-sans text-au-text">
      <RevealObserver rootId="top" />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate flex flex-col overflow-hidden pt-8 sm:pt-10 lg:min-h-[min(880px,calc(100svh-112px))] short:pt-3">
          <svg aria-hidden viewBox="0 0 200 200" className="au-turn absolute -left-24 top-24 -z-10 hidden size-72 text-au-clay/15 md:block">
            {Array.from({ length: 16 }, (_, i) => (
              <line key={i} x1="100" y1="8" x2="100" y2="34" stroke="currentColor" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 22.5} 100 100)`} />
            ))}
            <circle cx="100" cy="100" r="44" fill="currentColor" />
          </svg>

          <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 text-center sm:px-6">
            <div className="cm-rise">
              <Eyebrow>
                {typeName} · {area}
                {s.yearStarted ? ` · Since ${s.yearStarted}` : ""}
              </Eyebrow>
            </div>
            <div
              className="cm-rise mt-6 short:mt-3 [&_h1]:!font-sans [&_h1]:!text-[42px] [&_h1]:!font-extrabold [&_h1]:!leading-[1.02] [&_h1]:!tracking-[-0.035em] [&_h1]:!text-au-olive sm:[&_h1]:!text-[60px] lg:[&_h1]:!text-[72px] short:[&_h1]:!text-[54px] [&_p]:!mt-3 [&_p]:!justify-center [&_p]:!text-[15px] [&_p]:!font-semibold [&_p]:!text-au-muted [&_svg]:!text-au-clay"
              style={{ ["--cm-delay" as string]: "100ms" }}
            >
              {seo.heading}
            </div>
            {s.tagline && (
              <div className="cm-rise mt-5 short:mt-2" style={{ ["--cm-delay" as string]: "180ms" }}>
                <p className="relative inline-block text-xl font-semibold text-au-clay-2 sm:text-2xl">
                  {s.tagline}
                  <Squiggle className="absolute -bottom-3 left-0 w-full" />
                </p>
              </div>
            )}
            <div
              id="hero-actions"
              className="cm-rise mt-9 grid w-full max-w-md grid-cols-2 gap-3 sm:flex sm:w-auto sm:max-w-none sm:justify-center short:mt-5"
              style={{ ["--cm-delay" as string]: "260ms" }}
            >
              <a
                href="#appointment"
                className="col-span-2 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-au-clay px-7 font-bold text-white shadow-[0_18px_34px_-16px_rgb(181_87_59/0.8)] transition hover:-translate-y-0.5 hover:bg-au-clay-2"
              >
                <CalendarCheck aria-hidden className="size-5" strokeWidth={2} /> Book a visit
              </a>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener"
                  className={cn(
                    "inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-white px-6 font-bold text-au-olive ring-1 ring-au-line transition hover:ring-au-olive",
                    !phone && "col-span-2",
                  )}
                >
                  <MessageCircle aria-hidden className="size-5 text-au-clay" strokeWidth={2} /> WhatsApp
                </a>
              )}
              {phone && (
                <a
                  href={`tel:+${phone}`}
                  className={cn(
                    "inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-white px-6 font-bold text-au-olive ring-1 ring-au-line sm:hidden",
                    !wa && "col-span-2",
                  )}
                >
                  <Phone aria-hidden className="size-5 text-au-clay" strokeWidth={2} /> Call
                </a>
              )}
            </div>
            {chips.length > 0 && (
              <ul className="cm-rise mt-5 hidden flex-wrap justify-center gap-2 sm:flex short:hidden" style={{ ["--cm-delay" as string]: "320ms" }}>
                {chips.map((c) => (
                  <li key={c}>
                    <a
                      href={shown("treatments") ? "#treatments" : undefined}
                      className="block rounded-full bg-au-sand px-3.5 py-1.5 text-sm font-semibold text-au-olive/80 transition hover:bg-au-peach hover:text-au-olive"
                    >
                      {c}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Photo reel: drifts slowly; pauses on hover. */}
          <div className="au-reel-wrap cm-rise relative mt-8 flex flex-1 items-center overflow-hidden py-4 short:mt-4 short:py-2" style={{ ["--cm-delay" as string]: "380ms" }}>
            <div className="au-reel flex w-max items-center">
              {[0, 1].map((k) => (
                <ul key={k} aria-hidden={k === 1 ? true : undefined} className="flex shrink-0 items-center gap-5 pr-5">
                  {reel.map((p, i) => (
                    <li
                      key={`${k}-${p.src}`}
                      className={cn(
                        "relative w-[150px] shrink-0 overflow-hidden rounded-[28px] bg-au-sand shadow-au sm:w-[200px] short:w-[170px]",
                        i % 2 ? "h-[190px] rotate-[2deg] sm:h-[230px] short:h-[160px]" : "h-[220px] -rotate-[2deg] sm:h-[260px] short:h-[185px]",
                      )}
                    >
                      <Image src={p.src} alt={k === 0 ? p.alt : ""} fill priority={k === 0 && i < 3} sizes="(min-width:640px) 220px, 150px" className="object-cover" />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>

          {/* Hours, doctors, location: inside the first screen on laptops. */}
          <ul
            className="cm-rise mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 pb-8 pt-4 sm:flex-row sm:flex-wrap sm:justify-center sm:px-6 lg:flex-nowrap short:pb-4 short:pt-1"
            style={{ ["--cm-delay" as string]: "460ms" }}
          >
            <li className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 shadow-au ring-1 ring-au-line">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-au-peach text-au-clay">
                <Clock aria-hidden className="size-5" strokeWidth={1.8} />
              </span>
              <span className="min-w-0 text-[15px] font-semibold leading-snug text-au-olive">
                {s.is24x7 ? "Open 24 hours, all 7 days" : hourLines[0] ? `${hourLines[0].days} · ${hourLines[0].hours}` : "Please call for timings"}
              </span>
              {hasTimings && (
                <span className="hidden shrink-0 lg:block [&>span]:!px-2.5 [&>span]:!py-1 [&>span]:!text-xs">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </span>
              )}
            </li>
            {shown("doctors") && s.doctors.length > 0 && (
              <li>
                <a href="#doctors" className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 shadow-au ring-1 ring-au-line transition hover:ring-au-clay">
                  {withPhotos.length ? (
                    <span className="flex -space-x-3">
                      {withPhotos.map((d) => (
                        <Image key={d.name} src={d.photo!.url} alt="" width={40} height={40} className="size-10 rounded-full object-cover object-top ring-2 ring-white" />
                      ))}
                    </span>
                  ) : (
                    <span className="flex size-10 items-center justify-center rounded-full bg-au-peach text-au-clay">
                      <Stethoscope aria-hidden className="size-5" strokeWidth={1.8} />
                    </span>
                  )}
                  <span className="text-[15px] font-semibold text-au-olive">
                    {s.doctors.length === 1 ? s.doctors[0]!.name : `${s.doctors.length} doctors`} <span className="text-au-clay">→</span>
                  </span>
                </a>
              </li>
            )}
            <li>
              <a
                href={s.directionsUrl}
                target="_blank"
                rel="noopener"
                className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 shadow-au ring-1 ring-au-line transition hover:ring-au-clay"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-au-peach text-au-clay">
                  <MapPin aria-hidden className="size-5" strokeWidth={1.8} />
                </span>
                <span className="text-[15px] font-semibold text-au-olive">
                  {area}, {city} <ArrowUpRight aria-hidden className="inline size-4 text-au-clay" />
                </span>
              </a>
            </li>
          </ul>
        </section>

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 bg-au-sand px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
            <div className="cm-reveal cm-left relative mx-auto w-full max-w-[440px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[44px] shadow-au-lg">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 440px, 85vw" className="object-cover" />
              </div>
              {s.logo ? (
                <span className="au-bob absolute -bottom-6 -right-3 flex size-32 items-center justify-center rounded-full bg-white p-2 shadow-au-lg sm:-right-8 sm:size-36">
                  <Image src={s.logo.url} alt={s.logo.alt} width={140} height={140} className="size-full rounded-full object-cover" />
                </span>
              ) : (
                years && (
                  <span className="au-bob absolute -bottom-6 -right-3 flex size-32 flex-col items-center justify-center rounded-full bg-au-clay text-center text-white shadow-au-lg sm:-right-8">
                    <span className="text-4xl font-extrabold">{years}+</span>
                    <span className="text-xs font-bold">years</span>
                  </span>
                )
              )}
            </div>
            <div className="min-w-0">
              <div className="cm-reveal">
                <Eyebrow>About the clinic</Eyebrow>
                <h2 id="about-title" className="mt-5 text-[34px] font-extrabold leading-[1.08] tracking-[-0.025em] text-au-olive sm:text-[48px]">
                  {s.yearStarted ? (
                    <>
                      Looking after skin in {area}{" "}
                      <span className="relative inline-block text-au-clay">
                        since {s.yearStarted}
                        <Squiggle className="absolute -bottom-2 left-0 w-full" />
                      </span>
                    </>
                  ) : (
                    <>
                      Hello from <span className="text-au-clay">{s.name}</span>
                    </>
                  )}
                </h2>
              </div>
              <div className="cm-reveal mt-8 space-y-4 text-[17px] leading-relaxed text-au-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="text-xl font-semibold leading-relaxed text-au-olive">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio au-dropcap" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              {figures.length > 0 && (
                <ul className="cm-reveal mt-9 flex flex-wrap gap-3" style={{ ["--cm-delay" as string]: "200ms" }}>
                  {figures.map((f) => (
                    <li key={f.label} className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 ring-1 ring-au-line">
                      <span className="flex h-11 min-w-11 items-center justify-center rounded-full bg-au-olive px-3 text-lg font-extrabold text-au-peach">
                        <CountUp value={f.value} suffix={f.suffix} />
                      </span>
                      <span className="text-sm font-bold text-au-olive">{f.label}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="cm-reveal mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-au-muted" style={{ ["--cm-delay" as string]: "260ms" }}>
                {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && (
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck aria-hidden className="size-4 text-au-clay" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------- Treatments as colour blocks */}
        {shown("treatments") && groups.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="treatments-title"
                eyebrow="What we treat"
                title="Care for every"
                accent="concern"
                intro={`Skin, hair and nail care at ${s.name}, grouped so you can find yours quickly.`}
              />
              <ul
                className={cn(
                  "grid gap-5",
                  groups.length === 1
                    ? "mx-auto max-w-3xl"
                    : groups.length === 2
                      ? "md:grid-cols-2"
                      : groups.length === 3
                        ? "md:grid-cols-2 lg:grid-cols-3"
                        : "md:grid-cols-2 lg:grid-cols-3",
                )}
              >
                {groups.map((g, gi) => {
                  const t = TILE[gi % TILE.length]!;
                  const tall = bento && gi === 0;
                  const wide = bento && gi === groups.length - 1 && (groups.length - 1) % 2 === 1;
                  return (
                    <li key={g.group} className={cn("cm-reveal", tall && "lg:row-span-2", wide && "lg:col-span-2")} style={{ ["--cm-delay" as string]: `${(gi % 3) * 90}ms` }}>
                      <div className={cn("flex h-full flex-col rounded-[36px] p-7 sm:p-8", t.box)}>
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-2xl font-extrabold tracking-tight sm:text-[28px]">{g.group}</h3>
                          <span className={cn("rounded-full px-3 py-1 text-xs font-bold", t.chip)}>
                            {g.items.length} {g.items.length === 1 ? "treatment" : "treatments"}
                          </span>
                        </div>
                        <ul className={cn("mt-6 grid gap-x-8", wide && "sm:grid-cols-2")}>
                          {g.items.map((it) => {
                            const Icon = SERVICE_ICONS[it.icon];
                            return (
                              <li key={it.name} className={cn("flex gap-4 border-t py-4", t.line)}>
                                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", t.icon)}>
                                  <Icon aria-hidden className="size-5" strokeWidth={1.8} />
                                </span>
                                <span className="min-w-0">
                                  <span className={cn("block text-[17px] font-bold leading-snug", t.name)}>{it.name}</span>
                                  {it.text && <span className={cn("mt-1 block text-[15px] leading-relaxed", t.text)}>{it.text}</span>}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}

        {/* ------------------------------------------------- Treatment notes */}
        {shown("journal") && s.procedures.length > 0 && (
          <section id="journal" aria-labelledby="journal-title" className="scroll-mt-24 bg-au-sand px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="journal-title"
                eyebrow="Treatment notes"
                title="Know before"
                accent="you go"
                intro="Notes from the clinic on each treatment: what it is, how a session goes and what to expect afterwards. Read them, then ask the doctor anything."
              />
              <TreatmentNotes items={s.procedures} clinic={s.name} />
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="doctors-title"
                eyebrow="Our doctors"
                title={s.doctors.length === 1 ? "Meet your" : "Meet the"}
                accent={s.doctors.length === 1 ? "doctor" : "doctors"}
              />
              <ul
                className={cn(
                  "mx-auto grid gap-6",
                  s.doctors.length === 1 && "max-w-md",
                  s.doctors.length === 2 && "max-w-4xl sm:grid-cols-2",
                  s.doctors.length >= 3 && "sm:grid-cols-2 lg:grid-cols-3",
                )}
              >
                {s.doctors.map((d, i) => (
                  <DoctorCard key={d.id ?? d.name} d={d} i={i} />
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ------------------------------------------- First visit on olive */}
        <section aria-labelledby="visit-title" className="px-4 sm:px-6">
          <div className="relative isolate mx-auto grid max-w-[1200px] overflow-hidden rounded-[44px] bg-au-olive text-white shadow-au-lg lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div className="relative min-h-[320px] lg:min-h-full">
              <Image src={stockPhoto(STOCK.band!, "band", s.designPhotos).src} alt="" fill sizes="(min-width:1024px) 520px, 100vw" className="object-cover" />
            </div>
            <div className="px-7 py-14 sm:px-12 sm:py-16">
              <div className="cm-reveal">
                <Eyebrow light>Your first visit</Eyebrow>
                <h2 id="visit-title" className="mt-5 text-[32px] font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-[42px]">
                  What to <span className="text-au-peach">expect</span>
                </h2>
              </div>
              <ol className="relative mt-9 space-y-7 before:absolute before:bottom-3 before:left-[19px] before:top-3 before:w-px before:bg-white/20">
                {steps.map((st, i) => (
                  <li key={st.title} className="cm-reveal relative flex gap-5" style={{ ["--cm-delay" as string]: `${i * 110}ms` }}>
                    <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-au-clay text-sm font-extrabold">{i + 1}</span>
                    <span>
                      <span className="block text-lg font-extrabold">{st.title}</span>
                      <span className="mt-1 block text-[15px] leading-relaxed text-white/70">{st.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="cm-reveal mt-10 flex flex-wrap gap-3">
                <a
                  href="#appointment"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-au-peach px-6 font-bold text-au-olive transition hover:-translate-y-0.5 hover:bg-white"
                >
                  Book a visit <ArrowRight aria-hidden className="size-4" />
                </a>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-bold text-white ring-1 ring-white/30 hover:bg-white/10"
                  >
                    <MessageCircle aria-hidden className="size-4" /> WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- Timings */}
        {hasTimings && (
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div className="cm-reveal cm-left">
                <Eyebrow>Timings</Eyebrow>
                <h2 id="timings-title" className="mt-5 text-[34px] font-extrabold leading-[1.08] tracking-[-0.025em] text-au-olive sm:text-[48px]">
                  When we&apos;re{" "}
                  <span className="relative inline-block text-au-clay">
                    open
                    <Squiggle className="absolute -bottom-2 left-0 w-full" />
                  </span>
                </h2>
                <div className="mt-8">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </div>
                {s.appointmentNote && <p className="mt-6 rounded-[24px] bg-au-sand p-5 text-[17px] font-semibold leading-relaxed text-au-olive">{s.appointmentNote}</p>}
                <div className="mt-7 flex flex-wrap gap-3">
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-3 rounded-full bg-au-olive px-6 font-bold text-white hover:bg-au-clay">
                      <Phone aria-hidden className="size-5 text-au-peach" /> <span className="tabular-nums">{formatPhone(phone)}</span>
                    </a>
                  )}
                  {s.emergencyPhone && (
                    <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-12 items-center gap-3 rounded-full bg-red-50 px-6 font-bold text-red-700">
                      <Siren aria-hidden className="size-5" /> Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                    </a>
                  )}
                </div>
              </div>
              <div className="cm-reveal cm-right rounded-[36px] bg-white p-3 shadow-au ring-1 ring-au-line sm:p-5">
                <div className="flex items-center justify-between border-b border-au-line px-3 pb-4 pt-2">
                  <p className="text-xl font-extrabold text-au-olive">This week</p>
                  <span className="rounded-full bg-au-sand px-3 py-1 text-xs font-bold text-au-muted">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center text-3xl font-extrabold text-au-clay">Open 24 hours, all 7 days</p>
                ) : (
                  <div className="pt-2">
                    <WeekBoard timings={s.timings} />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ Facilities */}
        {shown("facilities") && ((s.facilities.length > 0 || s.equipment.length > 0)) && (
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 bg-au-sand px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="facilities-title"
                eyebrow="At the clinic"
                title={s.facilities.length && s.equipment.length ? "Facilities and" : "Our"}
                accent={s.facilities.length && s.equipment.length ? "equipment" : s.facilities.length ? "facilities" : "equipment"}
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li
                        key={f.name}
                        className="cm-reveal rounded-[32px] bg-white p-7 ring-1 ring-au-line transition hover:-translate-y-1 hover:shadow-au"
                        style={{ ["--cm-delay" as string]: `${(i % 4) * 80}ms` }}
                      >
                        <span className="flex size-12 items-center justify-center rounded-full bg-au-peach text-au-clay">
                          <Icon aria-hidden className="size-6" strokeWidth={1.7} />
                        </span>
                        <h3 className="mt-5 text-lg font-extrabold text-au-olive">{f.name}</h3>
                        {f.description && <p className="mt-2 text-[15px] leading-relaxed text-au-muted">{f.description}</p>}
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal text-center", s.facilities.length > 0 && "mt-12")}>
                  {s.facilities.length > 0 && <p className="text-sm font-bold text-au-clay-2">Equipment at the clinic</p>}
                  <ul className="mt-4 flex flex-wrap justify-center gap-2.5">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-au-olive ring-1 ring-au-line">
                        {e.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ------------------------------------- Accreditations and insurance */}
        {(s.awards.length > 0 || insurance) && (
          <section aria-labelledby="trust-title" className="px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="trust-title"
                eyebrow={s.awards.length && insurance ? "Registration and insurance" : s.awards.length ? "Registration" : "Insurance"}
                title={s.awards.length ? "Registered and" : "Insurance and"}
                accent={s.awards.length ? "accredited" : "cashless care"}
              />
              {s.awards.length > 0 && (
                <ul className="flex flex-wrap justify-center gap-4">
                  {s.awards.map((a, i) => (
                    <li
                      key={`${a.title}-${i}`}
                      className="cm-reveal flex max-w-sm items-center gap-4 rounded-[28px] bg-white py-4 pl-4 pr-6 ring-1 ring-au-line"
                      style={{ ["--cm-delay" as string]: `${i * 100}ms` }}
                    >
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-au-sage text-au-olive">
                        <Award aria-hidden className="size-6" strokeWidth={1.6} />
                      </span>
                      <span>
                        <span className="block font-extrabold leading-snug text-au-olive">{a.title}</span>
                        {(a.awardingBody || a.year) && <span className="mt-0.5 block text-sm text-au-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {insurance && (
                <div className={cn("cm-reveal mx-auto max-w-3xl text-center", s.awards.length > 0 && "mt-12")}>
                  {insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-au-sage px-4 py-2 font-bold text-au-olive">
                      <ShieldCheck aria-hidden className="size-5" /> Cashless treatment available
                    </p>
                  )}
                  {insurance.providers.length > 0 && (
                    <>
                      <p className="mt-5 text-sm font-bold text-au-muted">Insurers and TPAs we work with</p>
                      <p className="mt-2 text-lg font-semibold leading-relaxed text-au-olive">{insurance.providers.join("  ·  ")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className={cn("scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28", s.awards.length > 0 || insurance ? "bg-au-sand" : "")}>
            <div className="mx-auto max-w-[1200px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title="Inside the" accent="clinic" />
              <div className="cm-reveal [&_button]:!rounded-[28px]">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
          <div className="relative isolate mx-auto grid max-w-[1200px] gap-10 overflow-hidden rounded-[44px] bg-au-peach/60 p-5 sm:p-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-12 lg:p-14">
            <svg aria-hidden viewBox="0 0 200 200" className="au-turn absolute -bottom-20 -left-20 -z-10 size-72 text-au-clay/15">
              {Array.from({ length: 16 }, (_, i) => (
                <line key={i} x1="100" y1="8" x2="100" y2="34" stroke="currentColor" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 22.5} 100 100)`} />
              ))}
              <circle cx="100" cy="100" r="44" fill="currentColor" />
            </svg>
            <div className="cm-reveal cm-left px-2 pt-2 sm:px-0 sm:pt-0">
              <Eyebrow>Appointments</Eyebrow>
              <h2 id="appointment-title" className="mt-5 text-[34px] font-extrabold leading-[1.08] tracking-[-0.025em] text-au-olive sm:text-[44px]">
                Book a <span className="text-au-clay">visit</span>
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-au-olive/75">
                Send a request and the clinic will call you back to confirm a time. For anything urgent, please call.
              </p>
              <ul className="mt-8 space-y-3">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a
                      href={`tel:+${p}`}
                      className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 font-bold text-au-olive ring-1 ring-au-line transition hover:ring-au-clay"
                    >
                      <span className="flex size-10 items-center justify-center rounded-full bg-au-olive text-au-peach">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener"
                      className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 font-bold text-au-olive ring-1 ring-au-line transition hover:ring-au-clay"
                    >
                      <span className="flex size-10 items-center justify-center rounded-full bg-au-olive text-au-peach">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      WhatsApp the clinic
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a
                      href={`mailto:${s.email}`}
                      className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 font-bold text-au-olive ring-1 ring-au-line transition hover:ring-au-clay"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-au-olive text-au-peach">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 break-all">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right rounded-[32px] bg-white p-5 shadow-au-lg sm:p-9">
              <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead id="contact-title" eyebrow="Location" title="Come and" accent="see us" />
            <div className="grid overflow-hidden rounded-[40px] bg-white shadow-au ring-1 ring-au-line lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 p-7 sm:p-10">
                <p className="text-2xl font-extrabold tracking-tight text-au-olive">{s.name}</p>
                <address className="flex gap-3 not-italic text-au-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-au-clay" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-au-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-au-clay" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-au-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-au-clay" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a
                    href={s.directionsUrl}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-au-clay px-5 text-sm font-bold text-white hover:bg-au-clay-2"
                  >
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a
                      href={`tel:+${phone}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-au-olive ring-1 ring-au-line hover:ring-au-clay"
                    >
                      <Phone aria-hidden className="size-4" /> Call
                    </a>
                  )}
                </div>
              </div>
              <iframe
                title={`Map showing ${s.name}`}
                src={s.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[340px] w-full border-0 sm:h-[440px] lg:h-full lg:min-h-[440px]"
              />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Quick facts */}
        {shown("quick-facts") && (
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 bg-au-sand px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" eyebrow="Quick facts" title="Good to" accent="know" />
            <div className="cm-reveal [&_dd]:!text-au-muted [&_dl>div]:!rounded-[28px] [&_dl>div]:!bg-white [&_dl>div]:!shadow-none [&_dl>div]:!ring-au-line [&_dt]:!text-lg [&_dt]:!font-extrabold [&_dt]:!text-au-olive">
              {seo.quickFacts}
            </div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="bg-au-olive px-4 text-white sm:px-6">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col items-center gap-6 border-b border-white/10 py-16 text-center">
            <Sun aria-hidden className="au-turn size-8 text-au-peach" strokeWidth={1.6} />
            <p className="max-w-2xl text-[32px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[44px]">
              Skin, hair and nail care in <span className="text-au-peach">{area}</span>
            </p>
            <a
              href="#appointment"
              className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-au-clay px-7 font-bold text-white transition hover:-translate-y-0.5 hover:bg-au-peach hover:text-au-olive"
            >
              <CalendarCheck aria-hidden className="size-5" /> Book a visit
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-full object-cover ring-2 ring-white/20" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-full bg-au-clay text-lg font-extrabold">{initials(s.name)}</span>
                )}
                <span>
                  <span className="block text-lg font-extrabold leading-tight">{s.name}</span>
                  <span className="block text-sm text-white/60">
                    {typeName} · {area}, {city}
                  </span>
                </span>
              </div>
              {s.shortDescription && <p className="max-w-sm text-sm leading-relaxed text-white/65">{s.shortDescription}</p>}
              {Object.keys(s.links).length > 0 && (
                <ul className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(s.links).map(([key, href]) => (
                    <li key={key}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener me"
                        className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white/85 transition hover:bg-au-peach hover:text-au-olive"
                      >
                        {LINK_LABELS[key] ?? key}
                        <ArrowUpRight aria-hidden className="size-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <nav aria-label="Footer">
              <p className="text-sm font-extrabold text-au-peach">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/75 transition hover:text-au-peach">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/75 transition hover:text-au-peach">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-sm font-extrabold text-au-peach">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-au-peach" />
                    <a href={`tel:+${p}`} className="hover:text-au-peach">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-au-peach" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-au-peach">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-au-peach" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-extrabold text-au-peach">Consultation hours</p>
              {s.is24x7 ? (
                <p className="mt-4 text-sm text-white/80">Open 24 hours, all 7 days</p>
              ) : hourLines.length ? (
                <ul className="mt-4 space-y-2 text-sm text-white/80">
                  {hourLines.map((h) => (
                    <li key={h.days}>
                      <span className="font-bold text-white">{h.days}</span> · {h.hours}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-white/80">Please call for timings.</p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {thisYear} {s.name}. Information provided by the clinic.
            </p>
            <p className="flex flex-wrap gap-x-4 gap-y-1">
              <span>
                Website by{" "}
                <a href={absUrl("/")} className="underline underline-offset-2 hover:text-white">
                  MediReach
                </a>
              </span>
              <a href={s.loginUrl ?? absUrl(`/doctor-login?s=${s.id}`)} rel="nofollow" className="underline underline-offset-2 hover:text-white">
                {s.kind === "hospital" ? "Hospital login" : "Clinic login"}
              </a>
            </p>
          </div>
        </div>
        <div aria-hidden className="h-20 sm:hidden" />
      </footer>

      <BackToTop raised={s.id.startsWith("demo-")} />

      <ShowAfter targetId="hero-actions">
        <nav
          aria-label="Contact"
          className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 rounded-full bg-au-olive/95 p-1.5 shadow-au-lg backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-[150%] sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-1.5">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <Phone aria-hidden className="size-4 text-au-peach" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <MessageCircle aria-hidden className="size-4 text-au-peach" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-au-clay text-sm font-bold text-white">
                <CalendarCheck aria-hidden className="size-4" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
