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
} from "lucide-react";
import { Gallery } from "@/components/public/Gallery";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { absUrl } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { facilityIcon, initials, LINK_LABELS, serviceGroups } from "@/templates/clinic/helpers";
import { BackToTop, BookDoctor, OpenNow, WeekBoard } from "@/templates/clinic/t2/Interactive";
import { SiteAppointmentForm } from "@/templates/clinic/t2/SiteAppointmentForm";
import { ShowAfter } from "@/templates/portfolio/classic/ShowAfter";
import { CountUp, RevealObserver } from "@/templates/portfolio/t2/Motion";
import type { PublicSiteDoctor, SiteTemplateProps } from "@/templates/types";
import { ConcernIndex, JournalRail, PanelSlides, RotatingWord } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Skin clinic design 2 — "Velvet" (clinic slot t6; Design 2 in the Skin
 * clinic picker). A modern, editorial skin clinic: ink black, champagne and
 * nude, light sans-serif headings with an italic serif word, sharp corners,
 * fine gold rules and confident motion (photos wipe in, headings rise out of
 * a mask, rules draw themselves).
 *
 * Ink hero split in two: the clinic's name, tagline, a rotating concern
 * ("Consultations for acne…") and an info row (hours, doctors, location)
 * inside the first screen on the left; a full-height photo panel on the
 * right. Then about with figures; an editorial concern index (numbered rows
 * that open, grouped by Skin / Hair…); the treatment journal on ink as a
 * rail of tall articles with a side reader (lib/procedures.ts; the clinic
 * adds them itself in its dashboard); doctors (one doctor gets a feature
 * layout); a split photo band; the first visit in four steps; timings on
 * ink; facilities and equipment; registration and insurance; gallery;
 * appointment; map; quick facts; ink footer with the clinic login.
 *
 * Every section hides itself when empty. Presentation only: H1, intro, quick
 * facts and JSON-LD come from SiteView. NMC: no ratings, reviews,
 * testimonials, before/after photos or outcome claims. Shared parts (open
 * badge, week table, form, back to top) come from Bright Care, re-coloured
 * by `.vv-theme`.
 */

const STOCK = SITE_STOCK["velvet"]!;

/** Small caps label with a gold rule before it. */
function Eyebrow({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={cn("flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.26em]", light ? "text-vv-gold" : "text-vv-gold-2")}>
      <span aria-hidden className="h-px w-8 bg-current" />
      {children}
    </p>
  );
}

/** Light sans heading with an italic serif word; each line rises out of a mask. */
function Heading({ id, lines, accent, light, className }: { id: string; lines: string[]; accent?: string; light?: boolean; className?: string }) {
  return (
    <h2 id={id} className={cn("text-[36px] font-light leading-[1.06] tracking-[-0.02em] sm:text-[52px]", light ? "text-white" : "text-vv-ink", className)}>
      {lines.map((l, i) => (
        <span key={i} className="vv-mask">
          <span style={{ transitionDelay: `${i * 110}ms` }}>
            {l}
            {accent && i === lines.length - 1 && <span className={cn("font-display italic", light ? "text-vv-nude" : "text-vv-gold-2")}> {accent}</span>}
          </span>
        </span>
      ))}
    </h2>
  );
}

function SectionHead({
  eyebrow,
  lines,
  accent,
  intro,
  id,
  light,
  center,
}: {
  eyebrow: string;
  lines: string[];
  accent?: string;
  intro?: string;
  id: string;
  light?: boolean;
  center?: boolean;
}) {
  return (
    <div className={cn("cm-reveal mb-14 max-w-2xl", center && "mx-auto text-center [&>p:first-child]:justify-center")}>
      <Eyebrow light={light}>{eyebrow}</Eyebrow>
      <Heading id={id} lines={lines} accent={accent} light={light} className="mt-5" />
      {intro && <p className={cn("mt-6 text-[17px] leading-relaxed", light ? "text-white/65" : "text-vv-muted")}>{intro}</p>}
    </div>
  );
}

function DoctorCard({ d, i }: { d: PublicSiteDoctor; i: number }) {
  return (
    <li className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 3) * 110}ms` }}>
      <article className="vv-card group flex h-full flex-col">
        <div className="relative aspect-[4/5] overflow-hidden bg-vv-linen">
          {d.photo ? (
            <Image src={d.photo.url} alt={d.photo.alt} fill sizes="(min-width:1024px) 400px, (min-width:640px) 46vw, 92vw" className="object-cover object-top" />
          ) : (
            <span aria-hidden className="flex size-full items-center justify-center bg-vv-ink">
              <span className="font-display text-7xl italic text-vv-gold">{initials(d.name)}</span>
            </span>
          )}
          {d.role && <span className="absolute left-0 top-6 bg-vv-ink px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-vv-gold">{d.role}</span>}
        </div>
        <div className="flex flex-1 flex-col border-b border-vv-line py-6">
          <h3 className="text-[26px] font-light tracking-tight text-vv-ink">{d.name}</h3>
          {d.specialty && <p className="mt-1 font-display italic text-vv-gold-2">{d.specialty}</p>}
          {d.qualifications && <p className="mt-3 flex-1 text-sm leading-relaxed text-vv-muted">{d.qualifications}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <BookDoctor name={d.name} className="!text-vv-ink uppercase tracking-[0.14em] hover:!text-vv-gold-2" />
            {d.url && (
              <a
                href={d.url}
                {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
                className="inline-flex items-center gap-1 text-sm font-bold uppercase tracking-[0.14em] text-vv-muted hover:text-vv-ink"
              >
                Profile <ArrowUpRight aria-hidden className="size-4" />
              </a>
            )}
          </div>
        </div>
      </article>
    </li>
  );
}

/** A single doctor: a large portrait beside the name, with the clinic's story. */
function DoctorFeature({ d, about }: { d: PublicSiteDoctor; about?: string }) {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
      <div className="cm-reveal cm-left relative mx-auto w-full max-w-[460px] pb-6 pl-6">
        <span aria-hidden className="absolute bottom-0 left-0 right-6 top-6 border border-vv-gold/60" />
        <div className="relative aspect-[4/5] overflow-hidden bg-vv-linen shadow-vv-lg">
          {d.photo ? (
            <Image src={d.photo.url} alt={d.photo.alt} fill sizes="(min-width:1024px) 440px, 88vw" className="object-cover object-top" />
          ) : (
            <span aria-hidden className="flex size-full items-center justify-center bg-vv-ink font-display text-8xl italic text-vv-gold">
              {initials(d.name)}
            </span>
          )}
        </div>
      </div>
      <div className="cm-reveal min-w-0" style={{ ["--cm-delay" as string]: "120ms" }}>
        {d.role && <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-vv-gold-2">{d.role}</p>}
        <h3 className="mt-3 text-[40px] font-light leading-[1.05] tracking-[-0.02em] text-vv-ink sm:text-[56px]">{d.name}</h3>
        {d.specialty && <p className="mt-3 font-display text-2xl italic text-vv-gold-2">{d.specialty}</p>}
        {d.qualifications && <p className="mt-5 border-l border-vv-gold pl-5 text-[15px] leading-relaxed text-vv-muted">{d.qualifications}</p>}
        {about && <p className="mt-6 text-[17px] leading-relaxed text-vv-text/85">{about}</p>}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            href="#appointment"
            className="inline-flex min-h-12 items-center gap-2 bg-vv-ink px-6 text-[12px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-vv-gold-2"
          >
            <CalendarCheck aria-hidden className="size-4" /> Book a consultation
          </a>
          {d.url && (
            <a
              href={d.url}
              {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
              className="inline-flex min-h-12 items-center gap-1.5 px-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-vv-ink hover:text-vv-gold-2"
            >
              View profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ClinicVelvet({ site: s, seo }: SiteTemplateProps) {
  const typeName = s.category?.name ?? "Skin Clinic";
  const area = s.address.area.name;
  const city = s.address.city.name;
  const phone = s.phones[0];
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hello ${s.name}, I would like to book a consultation.`)}` : undefined;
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
  // Short concern names for the hero's rotating line.
  const words = s.services
    .map((x) => x.name)
    .filter((n) => n.length <= 24)
    .slice(0, 5)
    .map((n) => n.charAt(0).toLowerCase() + n.slice(1));
  const slides = [...(s.coverPhoto ? [{ src: s.coverPhoto.url, alt: s.coverPhoto.alt }] : []), ...stockHero(STOCK.hero, s.designPhotos)].slice(0, 4);
  const aboutPhoto = pickAboutPhoto("about", s.designPhotos, s.gallery[0], STOCK.about!);
  const insurance = s.insurance && (s.insurance.cashless || s.insurance.providers.length > 0) ? s.insurance : undefined;
  const one = s.doctors.length === 1 ? s.doctors[0] : undefined;

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(s.hiddenSections);
  const nav: NavLink[] = visibleLinks(s.hiddenSections, [
    { label: "About", href: "#about" },
    ...(groups.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(s.procedures.length ? [{ label: "Journal", href: "#journal" }] : []),
    ...(s.doctors.length ? [{ label: one ? "Doctor" : "Doctors", href: "#doctors" }] : []),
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
    ...(years ? [{ value: years, suffix: "+", label: "Years in practice" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Dermatologist" : "Doctors" }] : []),
    ...(s.services.length ? [{ value: s.services.length, suffix: "", label: "Treatments" }] : []),
    ...(s.procedures.length ? [{ value: s.procedures.length, suffix: "", label: "Journal articles" }] : []),
  ].slice(0, 3);
  const steps = [
    { title: "Book", text: "Call, WhatsApp or send the form, and the clinic confirms a time with you." },
    { title: "Consult", text: "The doctor examines your skin, hair or nails up close and asks about your routine, products and history." },
    { title: "Plan", text: "Medicines, skin care and, where needed, procedures: the number of sessions, the gaps and the aftercare, written down." },
    { title: "Review", text: "Follow-up visits to see how your skin responds, and to change the plan when it needs to." },
  ];
  const info = [
    { icon: Clock, label: "Hours", value: s.is24x7 ? "Open 24 hours" : hourLines[0] ? `${hourLines[0].days} · ${hourLines[0].hours}` : "Please call for timings" },
    {
      icon: Stethoscope,
      label: s.doctors.length === 1 ? "Your doctor" : "Doctors",
      value: s.doctors.length ? (one ? one.name : `${s.doctors[0]!.name} + ${s.doctors.length - 1}`) : typeName,
    },
    { icon: MapPin, label: `${area}, ${city}`, value: "Get directions", href: s.directionsUrl },
  ];

  return (
    <div id="top" className="vv-theme overflow-x-clip bg-vv-porcelain font-sans text-vv-text">
      <RevealObserver rootId="top" />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section
          id="hero"
          aria-label={s.name}
          className="relative isolate -mt-[76px] overflow-hidden bg-vv-ink pt-[76px] text-white flex flex-col lg:flex-row lg:min-h-[min(900px,calc(100svh-36px))]"
        >
          <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-col px-4 sm:px-6 lg:px-10">
            <div className="flex flex-1 flex-col justify-center pb-10 pt-10 lg:w-[54%] lg:pr-12 lg:pt-6 short:pt-2">
              <div className="cm-rise">
                <Eyebrow light>
                  {typeName} · {area}
                  {s.yearStarted ? ` · Since ${s.yearStarted}` : ""}
                </Eyebrow>
              </div>
              <div
                className="cm-rise mt-6 [&_h1]:!font-sans [&_h1]:!text-[40px] [&_h1]:!font-light [&_h1]:!leading-[1.04] [&_h1]:!tracking-[-0.025em] [&_h1]:!text-white sm:[&_h1]:!text-[58px] lg:[&_h1]:!text-[66px] short:[&_h1]:!text-[52px] [&_p]:!mt-4 [&_p]:!text-sm [&_p]:!font-semibold [&_p]:!uppercase [&_p]:!tracking-[0.2em] [&_p]:!text-white/55 [&_svg]:!text-vv-gold"
                style={{ ["--cm-delay" as string]: "100ms" }}
              >
                {seo.heading}
              </div>
              {s.tagline && (
                <p
                  className="cm-rise mt-6 max-w-xl font-display text-[22px] italic leading-snug text-vv-nude sm:text-[26px] short:mt-4"
                  style={{ ["--cm-delay" as string]: "200ms" }}
                >
                  {s.tagline}
                </p>
              )}
              {words.length > 0 && (
                <p
                  className="cm-rise mt-6 flex flex-wrap items-baseline gap-x-2 text-lg font-light text-white/75 sm:text-xl short:hidden"
                  style={{ ["--cm-delay" as string]: "260ms" }}
                >
                  Consultations for <span className="font-medium text-vv-gold">{words.length > 1 ? <RotatingWord words={words} /> : words[0]}</span>
                </p>
              )}
              <div
                id="hero-actions"
                className="cm-rise mt-9 grid max-w-md grid-cols-2 gap-3 sm:flex sm:max-w-none sm:flex-wrap short:mt-7"
                style={{ ["--cm-delay" as string]: "320ms" }}
              >
                <a
                  href="#appointment"
                  className="col-span-2 inline-flex min-h-[54px] items-center justify-center gap-2.5 bg-vv-gold px-7 text-[13px] font-semibold uppercase tracking-[0.18em] text-vv-ink transition hover:bg-white"
                >
                  <CalendarCheck aria-hidden className="size-5" strokeWidth={1.75} /> Book a consultation
                </a>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener"
                    className={cn(
                      "inline-flex min-h-[54px] items-center justify-center gap-2 px-6 text-[13px] font-semibold uppercase tracking-[0.18em] text-white ring-1 ring-inset ring-white/35 transition hover:bg-white hover:text-vv-ink",
                      !phone && "col-span-2",
                    )}
                  >
                    <MessageCircle aria-hidden className="size-5" strokeWidth={1.75} /> WhatsApp
                  </a>
                )}
                {phone && (
                  <a
                    href={`tel:+${phone}`}
                    className={cn(
                      "inline-flex min-h-[54px] items-center justify-center gap-2 px-6 text-[13px] font-semibold uppercase tracking-[0.18em] text-white ring-1 ring-inset ring-white/35 sm:hidden",
                      !wa && "col-span-2",
                    )}
                  >
                    <Phone aria-hidden className="size-5" strokeWidth={1.75} /> Call
                  </a>
                )}
              </div>
            </div>

            {/* Info row: inside the first screen on laptops. */}
            <ul className="cm-rise relative z-10 grid border-t border-white/15 sm:grid-cols-3 lg:w-[54%] lg:pr-12" style={{ ["--cm-delay" as string]: "420ms" }}>
              {info.map((x, i) => (
                <li key={x.label} className={cn("flex items-start gap-3 py-5 sm:py-6", i > 0 && "border-t border-white/10 sm:border-l sm:border-t-0 sm:pl-5")}>
                  <x.icon aria-hidden className="mt-0.5 size-5 shrink-0 text-vv-gold" strokeWidth={1.5} />
                  <span className="min-w-0">
                    <span className="block truncate text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50">{x.label}</span>
                    {x.href ? (
                      <a href={x.href} target="_blank" rel="noopener" className="mt-1 inline-flex items-center gap-1 text-[15px] text-white hover:text-vv-gold">
                        {x.value} <ArrowUpRight aria-hidden className="size-4" />
                      </a>
                    ) : (
                      <span className="mt-1 block text-[15px] leading-snug text-white">{x.value}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Photo panel: full height on the right on laptops (below the bar), first on phones. */}
          <div className="relative order-first h-[52vh] max-h-[520px] min-h-[340px] lg:absolute lg:bottom-0 lg:right-0 lg:top-[76px] lg:order-none lg:h-auto lg:max-h-none lg:w-[44%]">
            <div className="cm-rise absolute inset-0 overflow-hidden bg-vv-ink-2" style={{ ["--cm-delay" as string]: "150ms" }}>
              <PanelSlides slides={slides} />
            </div>
            <span aria-hidden className="absolute -left-px bottom-24 top-24 z-10 hidden w-px bg-vv-gold/70 lg:block" />
          </div>
        </section>

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
          <div className="mx-auto grid max-w-[1320px] items-center gap-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-24">
            <div className="min-w-0">
              <div className="cm-reveal">
                <Eyebrow>About the clinic</Eyebrow>
                <Heading
                  id="about-title"
                  className="mt-5"
                  lines={s.yearStarted ? ["Caring for skin in", `${area} since`] : ["Welcome to", s.name]}
                  accent={s.yearStarted ? String(s.yearStarted) : undefined}
                />
                <span aria-hidden className="vv-rule mt-8 block h-px w-24 bg-vv-gold" />
              </div>
              <div className="cm-reveal mt-8 space-y-4 text-[17px] leading-relaxed text-vv-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="text-xl font-light leading-relaxed text-vv-ink">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio vv-dropcap" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              {figures.length > 0 && (
                <ul className="cm-reveal mt-12 grid grid-cols-3 border-y border-vv-line" style={{ ["--cm-delay" as string]: "200ms" }}>
                  {figures.map((f, i) => (
                    <li key={f.label} className={cn("py-6 pr-3", i > 0 && "border-l border-vv-line pl-4 sm:pl-6")}>
                      <span className="block text-4xl font-extralight tabular-nums tracking-tight text-vv-ink sm:text-5xl">
                        <CountUp value={f.value} suffix={f.suffix} />
                      </span>
                      <span className="mt-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-vv-muted">{f.label}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="cm-reveal mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-vv-muted" style={{ ["--cm-delay" as string]: "260ms" }}>
                {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && (
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck aria-hidden className="size-4 text-vv-gold-2" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                  </span>
                )}
              </div>
            </div>
            <div className="cm-reveal cm-right relative mx-auto w-full max-w-[460px] pb-8 pr-8">
              <span aria-hidden className="absolute bottom-0 left-8 right-0 top-8 bg-vv-nude" />
              <div className="relative aspect-[4/5] overflow-hidden shadow-vv-lg">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 430px, 85vw" className="object-cover" />
              </div>
              {s.logo ? (
                <span className="absolute -left-4 bottom-14 flex size-32 items-center justify-center rounded-full bg-vv-ink p-2 shadow-vv-lg ring-1 ring-vv-gold/50 sm:-left-10 sm:size-36">
                  <Image src={s.logo.url} alt={s.logo.alt} width={140} height={140} className="size-full rounded-full object-cover" />
                </span>
              ) : (
                years &&
                figures.length === 0 && (
                  <span className="absolute -left-4 bottom-16 flex flex-col bg-vv-ink px-6 py-5 text-white shadow-vv-lg sm:-left-10">
                    <span className="text-4xl font-extralight tabular-nums text-vv-gold">{years}+</span>
                    <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/65">years in {area}</span>
                  </span>
                )
              )}
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------------- Concern index */}
        {shown("treatments") && groups.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 bg-white px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
            <div className="mx-auto grid max-w-[1320px] gap-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <SectionHead
                  id="treatments-title"
                  eyebrow="What we treat"
                  lines={["Treatments", "by"]}
                  accent="concern"
                  intro={`Skin, hair and nail care at ${s.name}. Open a concern to see what it involves.`}
                />
                <div className="cm-reveal hidden lg:block" style={{ ["--cm-delay" as string]: "150ms" }}>
                  <a
                    href="#appointment"
                    className="inline-flex min-h-12 items-center gap-2 bg-vv-ink px-6 text-[12px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-vv-gold-2"
                  >
                    Ask about a concern <ArrowRight aria-hidden className="size-4" />
                  </a>
                </div>
              </div>
              <div className="cm-reveal min-w-0">
                <ConcernIndex groups={groups} />
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------ Treatment journal */}
        {shown("journal") && s.procedures.length > 0 && (
          <section id="journal" aria-labelledby="journal-title" className="relative isolate scroll-mt-24 overflow-hidden bg-vv-ink px-4 py-24 text-white sm:px-6 sm:py-32 lg:px-10">
            <div className="mx-auto max-w-[1320px]">
              <div className="mb-14 grid items-end gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
                <div className="cm-reveal">
                  <Eyebrow light>Treatment journal</Eyebrow>
                  <Heading id="journal-title" light className="mt-5" lines={["Treatments,"]} accent="explained" />
                </div>
                <p className="cm-reveal text-[17px] leading-relaxed text-white/65" style={{ ["--cm-delay" as string]: "120ms" }}>
                  Written by the clinic: what each treatment is, how a session goes and what to expect afterwards. Read before your visit, then ask the doctor anything.
                </p>
              </div>
              <div className="cm-reveal">
                <JournalRail items={s.procedures} clinic={s.name} />
              </div>
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
            <div className="mx-auto max-w-[1320px]">
              {one ? (
                <>
                  <h2 id="doctors-title" className="sr-only">
                    Your doctor
                  </h2>
                  <div className="cm-reveal mb-12">
                    <Eyebrow>Your doctor</Eyebrow>
                  </div>
                  <DoctorFeature d={one} about={s.shortDescription} />
                </>
              ) : (
                <>
                  <SectionHead id="doctors-title" eyebrow="Our doctors" lines={["Meet the"]} accent="doctors" />
                  <ul
                    className={cn(
                      "grid gap-x-8 gap-y-12 sm:grid-cols-2",
                      s.doctors.length === 2 && "mx-auto max-w-4xl",
                      s.doctors.length >= 3 && "lg:grid-cols-3",
                      s.doctors.length >= 4 && "xl:grid-cols-4",
                    )}
                  >
                    {s.doctors.map((d, i) => (
                      <DoctorCard key={d.id ?? d.name} d={d} i={i} />
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ Photo band */}
        <section aria-label="Book a consultation" className="grid bg-vv-nude md:grid-cols-2">
          <div className="relative min-h-[380px] md:min-h-[560px]">
            <Image src={stockPhoto(STOCK.band!, "band", s.designPhotos).src} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-[50%_35%]" />
          </div>
          <div className="cm-reveal flex flex-col justify-center px-6 py-16 sm:px-14 lg:px-20">
            <Eyebrow>
              {typeName} in {area}
            </Eyebrow>
            <h2 className="mt-6 text-[38px] font-light leading-[1.05] tracking-[-0.02em] text-vv-ink sm:text-[54px]">
              Good skin care begins with a <span className="font-display italic text-vv-gold-2">diagnosis.</span>
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-vv-text/75">Book a consultation at {s.name}. Bring the creams you use and any old prescriptions or reports.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#appointment"
                className="inline-flex min-h-12 items-center gap-2 bg-vv-ink px-6 text-[12px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-vv-gold-2"
              >
                Book a consultation <ArrowRight aria-hidden className="size-4" />
              </a>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-12 items-center gap-2 px-6 text-[12px] font-semibold uppercase tracking-[0.18em] text-vv-ink ring-1 ring-inset ring-vv-ink/40 transition hover:bg-vv-ink hover:text-white"
                >
                  <MessageCircle aria-hidden className="size-4" /> WhatsApp
                </a>
              )}
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------- First visit */}
        <section aria-labelledby="visit-title" className="px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
          <div className="mx-auto max-w-[1320px]">
            <SectionHead id="visit-title" eyebrow="Your first visit" lines={["What to"]} accent="expect" />
            <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {steps.map((st, i) => (
                <li key={st.title} className="cm-reveal" style={{ ["--cm-delay" as string]: `${i * 110}ms` }}>
                  <span aria-hidden className="vv-rule block h-px w-full bg-vv-ink/80" />
                  <p className="mt-6 font-display text-5xl italic text-vv-gold-2">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-4 text-2xl font-light tracking-tight text-vv-ink">{st.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-vv-muted">{st.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* --------------------------------------------------------- Timings */}
        {hasTimings && (
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 bg-vv-ink px-4 py-24 text-white sm:px-6 sm:py-32 lg:px-10">
            <div className="mx-auto grid max-w-[1320px] gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
              <div className="cm-reveal cm-left">
                <Eyebrow light>Timings</Eyebrow>
                <Heading id="timings-title" light className="mt-5" lines={["Consultation"]} accent="hours" />
                <div className="mt-8">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="dark" />
                </div>
                {s.appointmentNote && <p className="mt-8 border-l border-vv-gold pl-5 font-display text-xl italic leading-relaxed text-vv-nude">{s.appointmentNote}</p>}
                <div className="mt-9 flex flex-wrap gap-3">
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-3 bg-vv-gold px-6 font-semibold text-vv-ink transition hover:bg-white">
                      <Phone aria-hidden className="size-5" /> <span className="tabular-nums">{formatPhone(phone)}</span>
                    </a>
                  )}
                  {s.emergencyPhone && (
                    <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-12 items-center gap-3 bg-red-50 px-6 font-semibold text-red-700">
                      <Siren aria-hidden className="size-5" /> Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                    </a>
                  )}
                </div>
              </div>
              <div className="cm-reveal cm-right bg-vv-porcelain p-4 text-vv-text sm:p-7">
                <div className="flex items-center justify-between border-b border-vv-line px-1 pb-4">
                  <p className="text-xl font-light text-vv-ink">This week</p>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-vv-muted">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center text-3xl font-light text-vv-ink">Open 24 hours, all 7 days</p>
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
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 bg-vv-linen px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
            <div className="mx-auto max-w-[1320px]">
              <SectionHead
                id="facilities-title"
                eyebrow="At the clinic"
                lines={[s.facilities.length && s.equipment.length ? "Facilities and" : "Our"]}
                accent={s.facilities.length && s.equipment.length ? "equipment" : s.facilities.length ? "facilities" : "equipment"}
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-px bg-vv-line ring-1 ring-vv-line sm:grid-cols-2 lg:grid-cols-4">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li key={f.name} className="cm-reveal group bg-vv-porcelain p-8 transition-colors hover:bg-white" style={{ ["--cm-delay" as string]: `${(i % 4) * 80}ms` }}>
                        <Icon aria-hidden className="size-7 text-vv-gold-2 transition-transform duration-500 group-hover:-translate-y-1" strokeWidth={1.25} />
                        <h3 className="mt-8 text-xl font-light tracking-tight text-vv-ink">{f.name}</h3>
                        {f.description && <p className="mt-2 text-[15px] leading-relaxed text-vv-muted">{f.description}</p>}
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal", s.facilities.length > 0 && "mt-16")}>
                  {s.facilities.length > 0 && <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-vv-gold-2">Equipment</p>}
                  <ul className="mt-5 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="flex items-center gap-4 border-b border-vv-line py-4 text-[16px] text-vv-ink">
                        <span aria-hidden className="h-px w-5 shrink-0 bg-vv-gold" /> {e.name}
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
          <section aria-labelledby="trust-title" className="px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
            <div className="mx-auto max-w-[1320px]">
              <SectionHead
                id="trust-title"
                eyebrow={s.awards.length && insurance ? "Registration and insurance" : s.awards.length ? "Registration" : "Insurance"}
                lines={[s.awards.length ? "Registered and" : "Insurance and"]}
                accent={s.awards.length ? "accredited" : "cashless care"}
              />
              {s.awards.length > 0 && (
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {s.awards.map((a, i) => (
                    <li key={`${a.title}-${i}`} className="cm-reveal flex gap-5 border-t border-vv-ink/80 pt-6" style={{ ["--cm-delay" as string]: `${i * 100}ms` }}>
                      <Award aria-hidden className="size-8 shrink-0 text-vv-gold-2" strokeWidth={1.25} />
                      <div>
                        <p className="text-lg font-light leading-snug text-vv-ink">{a.title}</p>
                        {(a.awardingBody || a.year) && <p className="mt-1 text-sm text-vv-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {insurance && (
                <div className={cn("cm-reveal max-w-3xl", s.awards.length > 0 && "mt-14")}>
                  {insurance.cashless && (
                    <p className="inline-flex items-center gap-2 bg-vv-ink px-4 py-2 text-sm font-semibold text-vv-gold">
                      <ShieldCheck aria-hidden className="size-5" /> Cashless treatment available
                    </p>
                  )}
                  {insurance.providers.length > 0 && (
                    <>
                      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-vv-muted">Insurers and TPAs we work with</p>
                      <p className="mt-3 text-lg font-light leading-relaxed text-vv-ink">{insurance.providers.join("  ·  ")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section
            id="gallery"
            aria-labelledby="gallery-title"
            className={cn("scroll-mt-24 px-4 py-24 sm:px-6 sm:py-32 lg:px-10", s.awards.length > 0 || insurance ? "bg-white" : "")}
          >
            <div className="mx-auto max-w-[1320px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" lines={["Inside the"]} accent="clinic" />
              <div className="cm-reveal [&_button]:!rounded-none">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="scroll-mt-20 px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
          <div className="mx-auto grid max-w-[1320px] shadow-vv-lg lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="cm-reveal cm-left bg-vv-ink p-8 text-white sm:p-12">
              <Eyebrow light>Appointments</Eyebrow>
              <Heading id="appointment-title" light className="mt-5 !text-[36px] sm:!text-[46px]" lines={["Book a"]} accent="consultation" />
              <p className="mt-6 text-[17px] leading-relaxed text-white/65">
                Send a request and the clinic will call you back to confirm a time. For anything urgent, please call.
              </p>
              <ul className="mt-10 space-y-5">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="group flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-full text-vv-gold ring-1 ring-vv-gold/50 transition group-hover:bg-vv-gold group-hover:text-vv-ink">
                        <Phone aria-hidden className="size-5" strokeWidth={1.5} />
                      </span>
                      <span className="text-lg tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="group flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-full text-vv-gold ring-1 ring-vv-gold/50 transition group-hover:bg-vv-gold group-hover:text-vv-ink">
                        <MessageCircle aria-hidden className="size-5" strokeWidth={1.5} />
                      </span>
                      <span className="text-lg">WhatsApp the clinic</span>
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="group flex items-center gap-4">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-full text-vv-gold ring-1 ring-vv-gold/50 transition group-hover:bg-vv-gold group-hover:text-vv-ink">
                        <Mail aria-hidden className="size-5" strokeWidth={1.5} />
                      </span>
                      <span className="break-all text-lg">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            {/* The shared form, squared off to match the design. */}
            <div className="cm-reveal cm-right bg-white p-6 sm:p-12 [&_button]:!rounded-none [&_button]:!shadow-none [&_input]:!rounded-none [&_select]:!rounded-none [&_textarea]:!rounded-none">
              <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 bg-white px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
          <div className="mx-auto max-w-[1320px]">
            <SectionHead id="contact-title" eyebrow="Location" lines={["Visit"]} accent="us" />
            <div className="grid ring-1 ring-vv-line lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 p-7 sm:p-10">
                <p className="text-2xl font-light tracking-tight text-vv-ink">{s.name}</p>
                <address className="flex gap-3 not-italic text-vv-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-vv-gold-2" strokeWidth={1.5} />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-vv-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-vv-gold-2" strokeWidth={1.5} /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-vv-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-vv-gold-2" strokeWidth={1.5} /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <a
                    href={s.directionsUrl}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-11 items-center gap-2 bg-vv-ink px-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-vv-gold-2"
                  >
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a
                      href={`tel:+${phone}`}
                      className="inline-flex min-h-11 items-center gap-2 px-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-vv-ink ring-1 ring-inset ring-vv-line hover:ring-vv-ink"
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
                className="h-[340px] w-full border-0 grayscale-[35%] sm:h-[440px] lg:h-full lg:min-h-[440px]"
              />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Quick facts */}
        {shown("quick-facts") && (
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" eyebrow="Quick facts" lines={["Good to"]} accent="know" />
            <div className="cm-reveal [&_dd]:!text-vv-muted [&_dl>div]:!rounded-none [&_dl>div]:!bg-white [&_dl>div]:!shadow-none [&_dl>div]:!ring-vv-line [&_dt]:!text-lg [&_dt]:!font-normal [&_dt]:!text-vv-ink">
              {seo.quickFacts}
            </div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="bg-vv-ink px-4 text-white sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 py-16 md:flex-row md:items-end">
            <p className="max-w-2xl text-[34px] font-light leading-[1.1] tracking-[-0.02em] sm:text-[46px]">
              Skin, hair and nail care in <span className="font-display italic text-vv-nude">{area}</span>
            </p>
            <a
              href="#appointment"
              className="inline-flex min-h-[54px] shrink-0 items-center gap-2.5 bg-vv-gold px-7 text-[13px] font-semibold uppercase tracking-[0.18em] text-vv-ink transition hover:bg-white"
            >
              <CalendarCheck aria-hidden className="size-5" strokeWidth={1.75} /> Book a consultation
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-full object-cover ring-1 ring-vv-gold/50" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-full font-display text-lg italic text-vv-gold ring-1 ring-vv-gold/50">{initials(s.name)}</span>
                )}
                <span>
                  <span className="block text-lg font-medium leading-tight">{s.name}</span>
                  <span className="block text-sm text-white/55">
                    {typeName} · {area}, {city}
                  </span>
                </span>
              </div>
              {s.shortDescription && <p className="max-w-sm text-sm leading-relaxed text-white/60">{s.shortDescription}</p>}
              {Object.keys(s.links).length > 0 && (
                <ul className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(s.links).map(([key, href]) => (
                    <li key={key}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener me"
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-white/80 ring-1 ring-inset ring-white/20 transition hover:text-vv-gold hover:ring-vv-gold"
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
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-vv-gold">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/70 transition hover:text-vv-gold">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/70 transition hover:text-vv-gold">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-vv-gold">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/75">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-vv-gold" strokeWidth={1.5} />
                    <a href={`tel:+${p}`} className="hover:text-vv-gold">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-vv-gold" strokeWidth={1.5} />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-vv-gold">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-vv-gold" strokeWidth={1.5} />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-vv-gold">Consultation hours</p>
              {s.is24x7 ? (
                <p className="mt-4 text-sm text-white/75">Open 24 hours, all 7 days</p>
              ) : hourLines.length ? (
                <ul className="mt-4 space-y-2 text-sm text-white/75">
                  {hourLines.map((h) => (
                    <li key={h.days}>
                      <span className="font-semibold text-white">{h.days}</span> · {h.hours}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-white/75">Please call for timings.</p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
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
          className="fixed inset-x-0 bottom-0 z-40 border-t border-vv-gold/30 bg-vv-ink/95 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-full sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-2">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 flex-col items-center justify-center gap-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-white">
                  <Phone aria-hidden className="size-5 text-vv-gold" strokeWidth={1.5} /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener"
                  className="flex min-h-12 flex-col items-center justify-center gap-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-white"
                >
                  <MessageCircle aria-hidden className="size-5 text-vv-gold" strokeWidth={1.5} /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a
                href="#appointment"
                className="flex min-h-12 flex-col items-center justify-center gap-0.5 bg-vv-gold text-xs font-semibold uppercase tracking-[0.12em] text-vv-ink"
              >
                <CalendarCheck aria-hidden className="size-5" strokeWidth={1.5} /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
