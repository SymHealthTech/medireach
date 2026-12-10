import { SITE_STOCK, pickAboutPhoto, stockHero, stockPhoto } from "@/templates/design-photos";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarCheck,
  Car,
  Check,
  Clock,
  HeartHandshake,
  Landmark,
  Languages,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Siren,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import { Gallery } from "@/components/public/Gallery";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { absUrl } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { facilityIcon, initials, LINK_LABELS, serviceGroups } from "@/templates/clinic/helpers";
import { HeroSlides } from "@/templates/clinic/t2/HeroSlides";
import { BackToTop, BookDoctor, OpenNow } from "@/templates/clinic/t2/Interactive";
import { SiteAppointmentForm } from "@/templates/clinic/t2/SiteAppointmentForm";
import { ShowAfter } from "@/templates/portfolio/classic/ShowAfter";
import { CountUp, RevealObserver } from "@/templates/portfolio/t2/Motion";
import type { PublicSiteDoctor, SiteTemplateProps } from "@/templates/types";
import { THEME_ICONS } from "@/themes/icons";
import { getTheme } from "@/themes/specialty";
import { DoctorSlider, ServiceSidebar, WeekStrip } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Clinic design — "Fresh Wellness" (clinic slot t3; first in the General and
 * Multispecialty clinic pickers). Light and calm: deep indigo, violet
 * actions, fresh mint and lavender washes, rounded everything.
 *
 * Floating pill navbar; bright hero over photos that open from the centre,
 * with drifting colour blobs and a "our team" card; a quick bar (hours,
 * call, location, book) that overlaps the hero and fits the first screen;
 * services ticker; about with a bento of facts; services by category;
 * doctors in a slider; "every generation" band; the week as day tiles;
 * facilities; accreditations and insurers; gallery; appointment form; map;
 * quick facts; light footer with the clinic login.
 *
 * Every section hides itself when empty. Presentation only: H1, intro,
 * quick facts and JSON-LD come from SiteView. NMC: no ratings,
 * reviews, testimonials, before/after or superiority claims. Shared parts
 * (open badge, form, back to top) come from Bright Care, re-coloured by
 * `.fw-theme`.
 */

const STOCK = SITE_STOCK["fresh-wellness"]!;

function Eyebrow({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={cn("inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em]", light ? "text-fw-mint" : "text-fw-mint-2")}>
      <span aria-hidden className="relative flex size-2.5">
        <span className="absolute inset-0 rounded-full bg-fw-mint opacity-40 blur-[3px]" />
        <span className="relative size-2.5 rounded-full bg-fw-mint" />
      </span>
      {children}
    </p>
  );
}

function SectionHead({ eyebrow, title, intro, id, light, center }: { eyebrow: string; title: string; intro?: string; id: string; light?: boolean; center?: boolean }) {
  return (
    <div className={cn("cm-reveal mb-10 max-w-2xl sm:mb-12", center && "mx-auto text-center")}>
      <Eyebrow light={light}>{eyebrow}</Eyebrow>
      <h2 id={id} className={cn("mt-3 text-[30px] font-extrabold leading-[1.1] tracking-tight sm:text-[42px]", light ? "text-white" : "text-fw-ink")}>
        {title}
      </h2>
      <span aria-hidden className={cn("fw-underline mt-4 block h-1.5 w-20 rounded-full bg-gradient-to-r from-fw-violet to-fw-mint", center && "mx-auto")} />
      {intro && <p className={cn("mt-4 text-[17px] leading-relaxed", light ? "text-white/75" : "text-fw-muted")}>{intro}</p>}
    </div>
  );
}

function DoctorCard({ d }: { d: PublicSiteDoctor }) {
  return (
    <li className="w-[78vw] max-w-[300px] shrink-0 snap-start sm:w-[300px]">
      <article className="fw-doc group flex h-full flex-col rounded-[30px] bg-fw-lav p-3 ring-1 ring-fw-line transition duration-300 hover:-translate-y-1 hover:shadow-fw-lg">
        <div className="relative aspect-[4/4.4] overflow-hidden rounded-[24px] bg-gradient-to-br from-fw-lav-2 to-white">
          {d.photo ? (
            <Image src={d.photo.url} alt={d.photo.alt} fill sizes="300px" className="object-cover object-top" />
          ) : (
            <span aria-hidden className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-fw-indigo to-fw-violet">
              <span className="text-6xl font-extrabold tracking-tight text-white/90">{initials(d.name)}</span>
              <Stethoscope className="absolute bottom-5 right-5 size-8 text-white/30" strokeWidth={1.5} />
            </span>
          )}
          {d.role && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-fw-indigo shadow-sm">{d.role}</span>}
        </div>
        <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
          {d.specialty && <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-fw-mint-2">{d.specialty}</p>}
          <h3 className="mt-1 text-xl font-extrabold tracking-tight text-fw-ink">{d.name}</h3>
          {d.qualifications && <p className="mt-1 flex-1 text-sm text-fw-muted">{d.qualifications}</p>}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <BookDoctor name={d.name} />
            {d.url && (
              <a href={d.url} {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})} className="inline-flex items-center gap-1 text-sm font-bold text-fw-violet hover:text-fw-ink">
                Profile <ArrowUpRight aria-hidden className="size-4" />
              </a>
            )}
          </div>
        </div>
      </article>
    </li>
  );
}

export default function ClinicFreshWellness({ site, seo }: SiteTemplateProps) {
  // General clinics keep one simple gallery: photos given a description join it too.
  const s = { ...site, gallery: [...site.procedures.map((p) => p.photo), ...site.gallery], procedures: [] };
  const theme = getTheme(s.themeKey, s.kind);
  const TypeIcon = THEME_ICONS[theme.icon];
  const typeName = s.category?.name ?? (s.kind === "hospital" ? "Hospital" : "Clinic");
  const area = s.address.area.name;
  const city = s.address.city.name;
  const phone = s.phones[0];
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hello ${s.name}, I would like to book an appointment.`)}` : undefined;
  const thisYear = new Date().getFullYear();
  const years = s.yearStarted && s.yearStarted < thisYear ? thisYear - s.yearStarted : undefined;
  const hasTimings = s.is24x7 || s.timings.some((t) => t.slots.length > 0);
  const hourLines = s.is24x7 || !hasTimings ? [] : openDaysSummary(s.timings).split(" | ").map((line) => ({ days: line.split(" · ")[0]!, hours: line.split(" · ")[1] ?? "" }));
  const specialties = [...new Set(s.doctors.map((d) => d.specialty).filter((x): x is string => Boolean(x)))];
  const groups = serviceGroups(s);
  const slides = [...(s.coverPhoto ? [{ src: s.coverPhoto.url, alt: s.coverPhoto.alt }] : []), ...stockHero(STOCK.hero, s.designPhotos)].slice(0, 5);
  const team = s.doctors.slice(0, 3);
  const aboutPhoto = pickAboutPhoto("about", s.designPhotos, s.gallery[0], STOCK.about!);
  const ticker = s.services.map((x) => x.name).slice(0, 16);

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(site.hiddenSections);
  const nav: NavLink[] = visibleLinks(site.hiddenSections, [
    { label: "About", href: "#about" },
    ...(groups.length ? [{ label: "Services", href: "#services" }] : []),
    ...(s.doctors.length ? [{ label: "Doctors", href: "#doctors" }] : []),
    ...(hasTimings ? [{ label: "Timings", href: "#timings" }] : []),
    ...(s.gallery.length ? [{ label: "Gallery", href: "#gallery" }] : []),
    { label: "Contact", href: "#contact" },
    ...(s.cardUrl ? [{ label: "Visiting card", href: s.cardUrl }] : []),
  ]);
  const footerLinks: NavLink[] = visibleLinks(site.hiddenSections, [
    ...nav.filter((l) => l.href.startsWith("#")),
    ...(s.facilities.length || s.equipment.length ? [{ label: "Facilities", href: "#facilities" }] : []),
  ]);

  return (
    <div id="top" className="fw-theme overflow-x-clip bg-white font-sans text-fw-text">
      <RevealObserver rootId="top" />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section
          id="hero"
          aria-label={s.name}
          className="relative isolate -mt-[76px] flex min-h-[650px] flex-col justify-start overflow-hidden pb-28 pt-[140px] sm:min-h-[700px] sm:justify-center sm:pt-[124px] lg:h-[calc(100svh-120px)] lg:max-h-[820px] lg:min-h-[560px] lg:pb-28 lg:pt-[96px]"
        >
          <HeroSlides slides={slides} slideClass="fw-slide" controlsClass="bottom-28 right-6 lg:bottom-24 lg:right-10" />
          {/* Light veil: text sits on white at the left, the photos show at the right. */}
          <div aria-hidden className="absolute inset-0 z-[3] bg-white/80 sm:bg-transparent sm:bg-gradient-to-r sm:from-white sm:via-white/85 sm:to-white/0 lg:via-white/80 lg:to-white/0" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 z-[3] h-32 bg-gradient-to-t from-white/70 to-transparent" />

          <div className="relative z-10 mx-auto grid w-full max-w-[1220px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_330px] lg:gap-14">
            <div className="min-w-0 max-w-3xl">
              <div className="cm-rise flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full bg-fw-mint-soft px-3.5 py-1.5 text-sm font-bold text-fw-mint-2 ring-1 ring-fw-mint/20">
                  <TypeIcon aria-hidden className="size-4" strokeWidth={2} />
                  {s.yearStarted ? `Caring since ${s.yearStarted}` : `${area}, ${city}`}
                </span>
                <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
              </div>
              <div
                className="cm-rise mt-6 [&_h1]:!font-sans [&_h1]:!text-[36px] [&_h1]:!font-extrabold [&_h1]:!leading-[1.05] [&_h1]:!tracking-tight [&_h1]:!text-fw-ink sm:[&_h1]:!text-[52px] lg:[&_h1]:!text-[60px] short:[&_h1]:!text-[48px] [&_p]:!text-fw-muted [&_svg]:!text-fw-mint-2"
                style={{ ["--cm-delay" as string]: "120ms" }}
              >
                {seo.heading}
              </div>
              {s.tagline && (
                <p className="cm-rise mt-5 max-w-2xl text-lg font-semibold leading-relaxed text-fw-indigo sm:text-xl" style={{ ["--cm-delay" as string]: "220ms" }}>
                  {s.tagline}
                </p>
              )}
              {s.shortDescription && (
                <p
                  className="cm-rise mt-3 hidden max-w-xl text-[17px] leading-relaxed text-fw-muted sm:block [@media(min-width:64rem)_and_(max-height:820px)]:hidden"
                  style={{ ["--cm-delay" as string]: "300ms" }}
                >
                  {s.shortDescription}
                </p>
              )}
              <div id="hero-actions" className="cm-rise mt-9 flex flex-wrap gap-3 sm:mt-8 short:mt-6" style={{ ["--cm-delay" as string]: "380ms" }}>
                <a href="#appointment" className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-fw-violet px-7 font-bold text-white shadow-[0_16px_30px_-14px_rgb(91_79_224/0.95)] transition hover:-translate-y-0.5 hover:bg-fw-violet-2">
                  <CalendarCheck aria-hidden className="size-5" strokeWidth={2.2} /> Book a visit
                </a>
                {phone && (
                  <a href={`tel:+${phone}`} className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-white px-6 font-bold text-fw-ink ring-1 ring-fw-line transition hover:-translate-y-0.5 hover:ring-fw-violet/40">
                    <Phone aria-hidden className="size-5 text-fw-violet" strokeWidth={2} /> Call the clinic
                  </a>
                )}
                {wa && (
                  <a href={wa} target="_blank" rel="noopener" aria-label="WhatsApp the clinic" className="inline-flex size-[54px] items-center justify-center rounded-full bg-fw-mint text-white transition hover:-translate-y-0.5 hover:bg-fw-mint-2">
                    <MessageCircle aria-hidden className="size-6" strokeWidth={2} />
                  </a>
                )}
              </div>
            </div>

            {/* "Our team" card (large screens). */}
            {team.length > 0 && (
              <div className="cm-rise relative hidden lg:block [@media(min-width:64rem)_and_(max-height:700px)]:hidden" style={{ ["--cm-delay" as string]: "500ms" }}>
                <div className="rounded-[30px] bg-white/90 p-5 shadow-fw-lg ring-1 ring-fw-line backdrop-blur-xl">
                  <p className="flex items-center justify-between text-sm font-extrabold uppercase tracking-[0.14em] text-fw-indigo">
                    Our doctors
                    <span className="rounded-full bg-fw-mint-soft px-2.5 py-1 text-xs tracking-normal text-fw-mint-2">{s.doctors.length}</span>
                  </p>
                  <ul className="mt-4 space-y-3">
                    {team.map((d) => (
                      <li key={d.name} className="flex items-center gap-3">
                        {d.photo ? (
                          <span className="relative size-12 shrink-0 overflow-hidden rounded-2xl">
                            <Image src={d.photo.url} alt="" fill sizes="48px" className="object-cover object-top" />
                          </span>
                        ) : (
                          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-fw-indigo text-sm font-extrabold text-white">{initials(d.name)}</span>
                        )}
                        <span className="min-w-0">
                          <span className="block truncate font-bold text-fw-ink">{d.name}</span>
                          {d.specialty && <span className="block truncate text-sm text-fw-muted">{d.specialty}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {shown("doctors") && (
                  <a href="#doctors" className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-fw-lav py-3 text-sm font-bold text-fw-indigo transition hover:bg-fw-lav-2">
                    Meet the team <ArrowRight aria-hidden className="size-4" />
                  </a>
                  )}
                </div>
                <span aria-hidden className="fw-drift absolute -right-3 -top-4 flex size-12 items-center justify-center rounded-2xl bg-fw-mint text-white shadow-lg">
                  <Sparkles className="size-6" strokeWidth={2} />
                </span>
              </div>
            )}
          </div>
        </section>

        {/* -------------------------------------------- Quick bar over the hero */}
        <section aria-label="At a glance" className="relative z-10 -mt-16 px-4 sm:px-6">
          <div className="cm-rise mx-auto grid max-w-[1220px] overflow-hidden rounded-[28px] bg-white shadow-fw-lg ring-1 ring-fw-line sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_auto]" style={{ ["--cm-delay" as string]: "450ms" }}>
            <div className="flex items-center gap-4 border-b border-fw-line p-5 sm:border-r lg:border-b-0">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-fw-lav-2 text-fw-indigo">
                <Clock aria-hidden className="size-6" strokeWidth={1.9} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-fw-muted">{hourLines[0] ? hourLines[0].days : "Clinic hours"}</span>
                <span className="block font-bold leading-snug text-fw-ink">{s.is24x7 ? "Open 24 hours, all 7 days" : (hourLines[0]?.hours ?? "Call for timings")}</span>
              </span>
            </div>
            <div className="flex items-center gap-4 border-b border-fw-line p-5 lg:border-b-0 lg:border-r">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-fw-mint-soft text-fw-mint-2">
                <Phone aria-hidden className="size-6" strokeWidth={1.9} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-fw-muted">Call or WhatsApp</span>
                {phone ? (
                  <a href={`tel:+${phone}`} className="block font-bold tabular-nums text-fw-ink hover:text-fw-violet">
                    {formatPhone(phone)}
                  </a>
                ) : (
                  <span className="block font-bold text-fw-ink">—</span>
                )}
              </span>
            </div>
            <div className="flex items-center gap-4 border-b border-fw-line p-5 sm:border-b-0 sm:border-r">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-fw-lav-2 text-fw-indigo">
                <MapPin aria-hidden className="size-6" strokeWidth={1.9} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-fw-muted">
                  {area}, {city}
                </span>
                <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-bold text-fw-violet hover:text-fw-ink">
                  Get directions <ArrowUpRight aria-hidden className="size-4" />
                </a>
              </span>
            </div>
            <a href="#appointment" className="group flex items-center justify-center gap-3 bg-fw-indigo p-5 text-white transition hover:bg-fw-violet sm:col-span-2 lg:col-span-1 lg:px-8">
              <CalendarCheck aria-hidden className="size-6" strokeWidth={1.9} />
              <span className="font-bold">Book appointment</span>
              <ArrowRight aria-hidden className="size-5 transition group-hover:translate-x-1" />
            </a>
          </div>
        </section>

        {/* ---------------------------------------------------- Services ticker */}
        {ticker.length > 3 && (
          <div aria-hidden className="fw-marquee-wrap mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
            <ul className="fw-marquee flex w-max gap-3 py-1">
              {[...ticker, ...ticker].map((t, i) => (
                <li key={`${t}-${i}`} className="flex items-center gap-2 whitespace-nowrap rounded-full bg-fw-lav px-4 py-2 text-sm font-semibold text-fw-indigo">
                  <span className="size-1.5 rounded-full bg-fw-mint" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-16">
          <div className="mx-auto max-w-[1220px]">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
              <div className="min-w-0">
                <div className="cm-reveal">
                  <Eyebrow>About us</Eyebrow>
                  <h2 id="about-title" className="mt-3 text-[30px] font-extrabold leading-[1.1] tracking-tight text-fw-ink sm:text-[42px]">
                    {s.yearStarted ? `Family care in ${area} since ${s.yearStarted}` : `Welcome to ${s.name}`}
                  </h2>
                  <span aria-hidden className="fw-underline mt-4 block h-1.5 w-20 rounded-full bg-gradient-to-r from-fw-violet to-fw-mint" />
                </div>
                <div className="cm-reveal mt-6 space-y-4 text-[17px] leading-relaxed text-fw-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                  <div className="text-lg font-semibold text-fw-indigo">{seo.intro}</div>
                  {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
                </div>
                <div className="cm-reveal mt-8 flex flex-wrap gap-3" style={{ ["--cm-delay" as string]: "200ms" }}>
                  <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-fw-violet px-6 font-bold text-white transition hover:-translate-y-0.5 hover:bg-fw-violet-2">
                    Book a visit <ArrowRight aria-hidden className="size-4" />
                  </a>
                  {shown("doctors") && s.doctors.length > 0 && (
                    <a href="#doctors" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-fw-lav px-6 font-bold text-fw-indigo transition hover:bg-fw-lav-2">
                      Meet our doctors
                    </a>
                  )}
                </div>
              </div>

              {/* Bento of facts */}
              <div className="grid auto-rows-[minmax(120px,auto)] grid-cols-2 gap-3 sm:gap-4">
                <div className="cm-reveal cm-zoom relative row-span-2 min-h-[260px] overflow-hidden rounded-[28px]">
                  <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 280px, 50vw" className="object-cover" />
                </div>
                {years ? (
                  <div className="cm-reveal flex flex-col justify-between rounded-[28px] bg-fw-indigo p-5 text-white" style={{ ["--cm-delay" as string]: "80ms" }}>
                    <span className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                      <CountUp value={years} suffix="+" />
                    </span>
                    <span className="text-sm font-semibold text-white/75">Years of care in {area}</span>
                  </div>
                ) : (
                  <div className="cm-reveal flex flex-col justify-between rounded-[28px] bg-fw-indigo p-5 text-white">
                    <TypeIcon aria-hidden className="size-8 text-fw-mint" />
                    <span className="font-bold">{typeName}</span>
                  </div>
                )}
                {s.doctors.length > 0 ? (
                  <div className="cm-reveal flex flex-col justify-between rounded-[28px] bg-fw-mint p-5 text-white" style={{ ["--cm-delay" as string]: "160ms" }}>
                    <span className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                      <CountUp value={s.doctors.length} />
                    </span>
                    <span className="text-sm font-semibold text-white/85">{s.doctors.length === 1 ? "Doctor" : `Doctors${specialties.length > 1 ? `, ${specialties.length} specialities` : ""}`}</span>
                  </div>
                ) : (
                  <div className="cm-reveal flex flex-col justify-between rounded-[28px] bg-fw-mint p-5 text-white">
                    <Users aria-hidden className="size-8" />
                    <span className="font-bold">{s.services.length} services</span>
                  </div>
                )}
                {s.logo && (
                  <div className="cm-reveal flex items-center justify-center rounded-[28px] bg-white p-5 ring-1 ring-fw-line" style={{ ["--cm-delay" as string]: "240ms" }}>
                    <Image src={s.logo.url} alt={s.logo.alt} width={120} height={120} className="max-h-24 w-auto rounded-2xl object-contain" />
                  </div>
                )}
                {s.languages.length > 0 && (
                  <div className={cn("cm-reveal flex gap-3 rounded-[28px] bg-fw-lav p-5", !s.logo && "col-span-1")} style={{ ["--cm-delay" as string]: "300ms" }}>
                    <Languages aria-hidden className="size-6 shrink-0 text-fw-violet" />
                    <span>
                      <span className="block text-xs font-extrabold uppercase tracking-wider text-fw-muted">We speak</span>
                      <span className="mt-1 block font-semibold text-fw-ink">{s.languages.join(", ")}</span>
                    </span>
                  </div>
                )}
                {(s.registration?.number || s.insurance?.cashless) && (
                  <div className="cm-reveal col-span-2 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[28px] bg-white px-5 py-4 text-sm ring-1 ring-fw-line" style={{ ["--cm-delay" as string]: "360ms" }}>
                    {s.registration?.number && (
                      <span className="flex items-center gap-2 text-fw-text">
                        <BadgeCheck aria-hidden className="size-5 text-fw-mint-2" />
                        Registered: {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                      </span>
                    )}
                    {s.insurance?.cashless && (
                      <span className="flex items-center gap-2 text-fw-text">
                        <ShieldCheck aria-hidden className="size-5 text-fw-mint-2" /> Cashless treatment available
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* -------------------------------------------------------- Services */}
        {shown("services") && groups.length > 0 && (
          <section id="services" aria-labelledby="services-title" className="scroll-mt-24 bg-fw-lav px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1220px]">
              <SectionHead id="services-title" eyebrow="Services" title="How we can help" intro={`Consultations, tests and treatment at ${s.name}. Not listed? Ask the front desk.`} />
              <ServiceSidebar groups={groups} />
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1220px]">
              <SectionHead id="doctors-title" eyebrow="Our doctors" title={s.doctors.length === 1 ? "Your doctor" : "The doctors who look after you"} intro={specialties.length > 1 ? specialties.join(" · ") : undefined} />
              <DoctorSlider count={s.doctors.length}>
                {s.doctors.map((d) => (
                  <DoctorCard key={d.id ?? d.name} d={d} />
                ))}
              </DoctorSlider>
            </div>
          </section>
        )}

        {/* ------------------------------------------- Every generation band */}
        <section aria-label="Care for the family" className="px-4 sm:px-6">
          <div className="mx-auto grid max-w-[1220px] overflow-hidden rounded-[36px] bg-fw-indigo text-white lg:grid-cols-2">
            <div className="relative min-h-[260px] lg:min-h-[420px]">
              <Image src={stockPhoto(STOCK.band!, "band", s.designPhotos).src} alt="Grandparents laughing with their grandchild in the garden" fill sizes="(min-width:1024px) 610px, 100vw" className="object-cover" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-fw-indigo/50 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-fw-indigo/40" />
            </div>
            <div className="cm-reveal p-8 sm:p-12">
              <Eyebrow light>Close to home</Eyebrow>
              <h2 className="mt-3 text-[30px] font-extrabold leading-[1.1] tracking-tight sm:text-[40px]">Care for every generation in {area}</h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {(specialties.length ? specialties : s.services.map((x) => x.name)).slice(0, 6).map((x) => (
                  <li key={x} className="flex items-center gap-2.5 font-semibold text-white/90">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-fw-mint">
                      <Check aria-hidden className="size-3.5" strokeWidth={3} />
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-bold text-fw-ink transition hover:-translate-y-0.5">
                  <CalendarCheck aria-hidden className="size-5 text-fw-violet" /> Book a visit
                </a>
                {wa && (
                  <a href={wa} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-fw-mint px-6 font-bold text-white transition hover:-translate-y-0.5 hover:bg-fw-mint-2">
                    <MessageCircle aria-hidden className="size-5" /> WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- Timings */}
        {hasTimings && (
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1220px]">
              <div className="flex flex-wrap items-end justify-between gap-x-6">
                <SectionHead id="timings-title" eyebrow="Timings" title="When to visit" />
                <div className="cm-reveal -mt-4 mb-8 flex flex-wrap items-center gap-3 sm:mb-12 sm:mt-0">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                  {s.appointmentNote && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-fw-lav px-4 py-1.5 text-sm font-semibold text-fw-indigo">
                      <CalendarCheck aria-hidden className="size-4" /> {s.appointmentNote}
                    </span>
                  )}
                </div>
              </div>
              {s.is24x7 ? (
                <div className="cm-reveal rounded-[28px] bg-fw-violet p-10 text-center text-white">
                  <p className="text-6xl font-extrabold">24×7</p>
                  <p className="mt-2 text-lg font-semibold text-white/85">Open 24 hours, all 7 days</p>
                </div>
              ) : (
                <WeekStrip timings={s.timings} />
              )}
              {(phone || s.emergencyPhone) && (
                <div className="cm-reveal mt-8 flex flex-wrap gap-3">
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-3 rounded-full bg-fw-lav px-5 font-bold text-fw-ink hover:bg-fw-lav-2">
                      <Phone aria-hidden className="size-5 text-fw-violet" /> Call to book · <span className="tabular-nums">{formatPhone(phone)}</span>
                    </a>
                  )}
                  {s.emergencyPhone && (
                    <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-12 items-center gap-3 rounded-full bg-red-50 px-5 font-bold text-red-700">
                      <Siren aria-hidden className="size-5" /> Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ Facilities */}
        {shown("facilities") && ((s.facilities.length > 0 || s.equipment.length > 0)) && (
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 bg-fw-lav px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1220px]">
              <SectionHead id="facilities-title" eyebrow="Facilities" title={s.facilities.length && s.equipment.length ? "Facilities and equipment" : s.facilities.length ? "At the clinic" : "Equipment"} />
              <div className={cn("grid gap-6", s.facilities.length && s.equipment.length && "lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]")}>
                {s.facilities.length > 0 && (
                  <ul className="grid gap-4 sm:grid-cols-2">
                    {s.facilities.map((f, i) => {
                      const Icon = facilityIcon(f.name);
                      return (
                        <li key={f.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 2) * 90}ms` }}>
                          <div className="group flex h-full gap-4 rounded-[24px] bg-white p-5 ring-1 ring-fw-line transition hover:-translate-y-0.5 hover:shadow-fw">
                            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-fw-mint-soft text-fw-mint-2 transition group-hover:bg-fw-mint group-hover:text-white">
                              <Icon aria-hidden className="size-6" strokeWidth={1.8} />
                            </span>
                            <span className="min-w-0">
                              <span className="block font-bold text-fw-ink">{f.name}</span>
                              {f.description && <span className="mt-1 block text-[15px] leading-relaxed text-fw-muted">{f.description}</span>}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {s.equipment.length > 0 && (
                  <div className="cm-reveal cm-right self-start rounded-[28px] bg-white p-6 ring-1 ring-fw-line sm:p-8">
                    <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-fw-indigo">Equipment</p>
                    <ul className="mt-5 space-y-3.5">
                      {s.equipment.map((e) => (
                        <li key={e.name} className="flex gap-3">
                          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-fw-violet text-white">
                            <Check aria-hidden className="size-3.5" strokeWidth={3} />
                          </span>
                          <span>
                            <span className="block font-semibold text-fw-ink">{e.name}</span>
                            {e.description && <span className="block text-sm text-fw-muted">{e.description}</span>}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------- Accreditations and insurance */}
        {(s.awards.length > 0 || s.insurance) && (
          <section aria-labelledby="trust-title" className="px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1220px]">
              <SectionHead
                id="trust-title"
                center
                eyebrow={s.awards.length && s.insurance ? "Accreditations and insurance" : s.awards.length ? "Accreditations" : "Insurance"}
                title={s.awards.length ? "Certified and recognised" : "Insurance and cashless treatment"}
              />
              {s.awards.length > 0 && (
                <ul className="flex flex-wrap justify-center gap-4">
                  {s.awards.map((a, i) => (
                    <li key={`${a.title}-${i}`} className="cm-reveal cm-zoom w-full sm:w-[340px]" style={{ ["--cm-delay" as string]: `${i * 90}ms` }}>
                      <div className="flex h-full items-center gap-4 rounded-full bg-fw-lav py-3 pl-3 pr-6">
                        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-fw-violet shadow-fw">
                          <Award aria-hidden className="size-7" strokeWidth={1.8} />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-bold leading-snug text-fw-ink">{a.title}</span>
                          {(a.awardingBody || a.year) && <span className="block text-sm text-fw-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {s.insurance && (
                <div className={cn("cm-reveal text-center", s.awards.length > 0 && "mt-12")}>
                  {s.insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-fw-mint-soft px-4 py-2 font-bold text-fw-mint-2">
                      <ShieldCheck aria-hidden className="size-5" /> Cashless treatment available
                    </p>
                  )}
                  {s.insurance.providers.length > 0 && (
                    <>
                      <p className="mt-4 text-sm font-semibold text-fw-muted">Insurers and TPAs we work with</p>
                      <ul className="mx-auto mt-4 flex max-w-4xl flex-wrap justify-center gap-2.5">
                        {s.insurance.providers.map((p) => (
                          <li key={p} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-fw-ink ring-1 ring-fw-line">
                            {p}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-24 bg-fw-lav px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1220px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title="A look inside" />
              <div className="cm-reveal [&_button]:!rounded-[24px]">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="scroll-mt-20 px-4 py-20 sm:px-6 sm:py-24">
          <div className="mx-auto grid max-w-[1220px] gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="cm-reveal cm-left rounded-[32px] bg-white p-5 shadow-fw-lg ring-1 ring-fw-line sm:p-8">
              <Eyebrow>Appointments</Eyebrow>
              <h2 id="appointment-title" className="mb-6 mt-3 text-[28px] font-extrabold leading-tight tracking-tight text-fw-ink sm:text-[36px]">
                Book a visit
              </h2>
              <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
            </div>
            <div className="cm-reveal cm-right flex flex-col gap-4">
              <div className="relative overflow-hidden rounded-[32px] bg-fw-indigo p-7 text-white">
                <div aria-hidden className="fw-drift absolute -right-16 -top-16 size-56 rounded-full bg-fw-violet/50 blur-2xl" />
                <p className="relative text-xl font-extrabold">We&apos;ll call you back</p>
                <p className="relative mt-2 text-white/75">Send a request and the front desk will call to confirm a time. For anything urgent, please call.</p>
                <ul className="relative mt-6 space-y-3">
                  {s.phones.map((p) => (
                    <li key={p}>
                      <a href={`tel:+${p}`} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 font-bold tabular-nums transition hover:bg-white/20">
                        <Phone aria-hidden className="size-5 text-fw-mint" /> {formatPhone(p)}
                      </a>
                    </li>
                  ))}
                  {wa && (
                    <li>
                      <a href={wa} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-2xl bg-fw-mint px-4 py-3 font-bold transition hover:bg-fw-mint-2">
                        <MessageCircle aria-hidden className="size-5" /> WhatsApp the clinic
                      </a>
                    </li>
                  )}
                  {s.email && (
                    <li>
                      <a href={`mailto:${s.email}`} className="flex items-center gap-3 break-all rounded-2xl bg-white/10 px-4 py-3 font-bold transition hover:bg-white/20">
                        <Mail aria-hidden className="size-5 shrink-0 text-fw-mint" /> {s.email}
                      </a>
                    </li>
                  )}
                </ul>
              </div>
              {hourLines.length > 0 && (
                <div className="rounded-[32px] bg-fw-lav p-7">
                  <p className="flex items-center gap-2 font-extrabold text-fw-ink">
                    <Clock aria-hidden className="size-5 text-fw-violet" /> Clinic hours
                  </p>
                  <ul className="mt-3 space-y-2 text-[15px]">
                    {hourLines.map((h) => (
                      <li key={h.days} className="flex flex-wrap justify-between gap-x-4">
                        <span className="font-semibold text-fw-ink">{h.days}</span>
                        <span className="text-fw-muted">{h.hours}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-24">
          <div className="mx-auto max-w-[1220px]">
            <SectionHead id="contact-title" eyebrow="Location" title="Find us" />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
              <div className="cm-reveal cm-left flex flex-col gap-4 rounded-[32px] bg-fw-lav p-7">
                <p className="text-lg font-extrabold text-fw-ink">{s.name}</p>
                <address className="flex gap-3 not-italic text-fw-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-fw-violet" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-fw-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-fw-mint-2" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-fw-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-fw-mint-2" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fw-violet px-5 text-sm font-bold text-white hover:bg-fw-violet-2">
                    <MapPin aria-hidden className="size-4" /> Get directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-fw-ink ring-1 ring-fw-line hover:ring-fw-violet/40">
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
                className="cm-reveal cm-right h-[340px] w-full rounded-[32px] border-0 ring-1 ring-fw-line sm:h-[420px]"
              />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Quick facts */}
        {shown("quick-facts") && (
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 bg-fw-lav px-4 py-20 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" center eyebrow="Quick facts" title="Good to know" />
            <div className="cm-reveal [&_dd]:!text-fw-muted [&_dl>div]:!rounded-[24px] [&_dl>div]:!shadow-none [&_dl>div]:!ring-fw-line [&_dt]:!font-bold [&_dt]:!text-fw-ink">{seo.quickFacts}</div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="bg-white px-4 pt-16 sm:px-6">
        <div className="mx-auto max-w-[1220px]">
          <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-fw-indigo to-fw-violet p-8 text-white sm:p-12">
            <div aria-hidden className="fw-drift absolute -bottom-20 -right-10 size-72 rounded-full bg-fw-mint/40 blur-3xl" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-2xl font-extrabold tracking-tight sm:text-3xl">Feeling unwell? We&apos;re close by.</p>
                <p className="mt-2 text-white/75">
                  {s.name}, {area}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href="#appointment" className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-white px-7 font-bold text-fw-ink transition hover:-translate-y-0.5">
                  <CalendarCheck aria-hidden className="size-5 text-fw-violet" /> Book a visit
                </a>
                {phone && (
                  <a href={`tel:+${phone}`} className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-white/15 px-6 font-bold text-white ring-1 ring-white/30 transition hover:bg-white/25">
                    <Phone aria-hidden className="size-5" /> Call the clinic
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-full object-cover ring-2 ring-fw-lav-2" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-full bg-fw-indigo font-extrabold text-white">{initials(s.name)}</span>
                )}
                <span>
                  <span className="block text-lg font-extrabold leading-tight text-fw-ink">{s.name}</span>
                  <span className="block text-sm text-fw-muted">
                    {typeName} · {area}, {city}
                  </span>
                </span>
              </div>
              {s.shortDescription && <p className="max-w-sm text-sm leading-relaxed text-fw-muted">{s.shortDescription}</p>}
              {Object.keys(s.links).length > 0 && (
                <ul className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(s.links).map(([key, href]) => (
                    <li key={key}>
                      <a href={href} target="_blank" rel="noopener me" className="inline-flex items-center gap-1 rounded-full bg-fw-lav px-3 py-1.5 text-sm font-semibold text-fw-indigo transition hover:bg-fw-indigo hover:text-white">
                        {LINK_LABELS[key] ?? key}
                        <ArrowUpRight aria-hidden className="size-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <nav aria-label="Footer">
              <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-fw-mint-2">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-fw-text/75 transition hover:text-fw-violet">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-fw-text/75 transition hover:text-fw-violet">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-fw-mint-2">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-fw-text/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-fw-violet" />
                    <a href={`tel:+${p}`} className="hover:text-fw-violet">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-fw-violet" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-fw-violet">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-fw-violet" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-fw-mint-2">Hours</p>
              {s.is24x7 ? (
                <p className="mt-4 text-sm text-fw-text/80">Open 24 hours, all 7 days</p>
              ) : hourLines.length ? (
                <ul className="mt-4 space-y-2 text-sm text-fw-text/80">
                  {hourLines.map((h) => (
                    <li key={h.days}>
                      <span className="font-semibold text-fw-ink">{h.days}</span> · {h.hours}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-fw-text/80">Please call for timings.</p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2 border-t border-fw-line py-6 text-sm text-fw-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {thisYear} {s.name}. Information provided by the clinic.
            </p>
            <p className="flex flex-wrap gap-x-4 gap-y-1">
              <span>
                Website by{" "}
                <a href={absUrl("/")} className="underline underline-offset-2 hover:text-fw-violet">
                  MediReach
                </a>
              </span>
              <a href={s.loginUrl ?? absUrl(`/doctor-login?s=${s.id}`)} rel="nofollow" className="underline underline-offset-2 hover:text-fw-violet">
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
          className="fixed inset-x-3 bottom-3 z-40 rounded-full bg-white/95 p-1.5 shadow-fw-lg ring-1 ring-fw-line backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-[150%] sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-1.5">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-fw-ink">
                  <Phone aria-hidden className="size-4 text-fw-violet" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-fw-ink">
                  <MessageCircle aria-hidden className="size-4 text-fw-mint-2" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-fw-violet text-sm font-bold text-white">
                <HeartHandshake aria-hidden className="size-4" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
