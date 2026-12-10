import { SITE_STOCK, pickAboutPhoto, stockHero, stockPhoto } from "@/templates/design-photos";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarCheck,
  Car,
  ChevronDown,
  Clock,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Siren,
  Users,
} from "lucide-react";
import { Gallery } from "@/components/public/Gallery";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { absUrl } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { facilityIcon, initials, LINK_LABELS, serviceGroups } from "@/templates/clinic/helpers";
import { HeroSlides } from "@/templates/clinic/t2/HeroSlides";
import { SERVICE_ICONS } from "@/templates/clinic/service-icons";
import { BackToTop, BookDoctor, OpenNow, WeekBoard } from "@/templates/clinic/t2/Interactive";
import { SiteAppointmentForm } from "@/templates/clinic/t2/SiteAppointmentForm";
import { ShowAfter } from "@/templates/portfolio/classic/ShowAfter";
import { CountUp, RevealObserver } from "@/templates/portfolio/t2/Motion";
import type { PublicSiteDoctor, SiteTemplateProps } from "@/templates/types";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Clinic design — "Emerald Care" (clinic slot t4; Design 3 in the General and
 * Multispecialty clinic pickers). Warm and premium: deep emerald, soft gold
 * and cream, Fraunces serif headings, gold line ornaments.
 *
 * Centred hero over photos that rise in from the bottom, with a glass strip
 * (today, doctors, location) inside the hero so it always fits the first
 * screen; about with a gold-framed photo, drop cap and serif numbers;
 * services as an accordion of numbered categories; doctors with round
 * portraits in gold rings (serif monograms when there is no photo); three
 * generations band; consulting-hours table; facilities on a dark emerald
 * band; gold accreditation seals and insurers; gallery; appointment form;
 * map; quick facts; dark emerald footer with the clinic login.
 *
 * Every section hides itself when empty. Presentation only: H1, intro,
 * quick facts and JSON-LD come from SiteView. NMC: no ratings,
 * reviews, testimonials, before/after or superiority claims. Shared parts
 * (open badge, week table, form, back to top) come from Bright Care,
 * re-coloured by `.ec-theme`.
 */

const STOCK = SITE_STOCK["emerald-care"]!;

/** Gold line–diamond–line. The lines draw in when inside a `cm-reveal` block; `still` ones (hero, footer) are simply shown. */
function Ornament({ light, center, still }: { light?: boolean; center?: boolean; still?: boolean }) {
  return (
    <span aria-hidden className={cn("flex items-center gap-2", center && "justify-center")}>
      <span className={cn("block h-px w-10 origin-right", !still && "ec-ornament", light ? "bg-ec-gold/70" : "bg-ec-gold")} />
      <span className="block size-1.5 rotate-45 bg-ec-gold" />
      <span className={cn("block h-px w-10 origin-left", !still && "ec-ornament", light ? "bg-ec-gold/70" : "bg-ec-gold")} />
    </span>
  );
}

function SectionHead({ eyebrow, title, intro, id, light, center = true }: { eyebrow: string; title: string; intro?: string; id: string; light?: boolean; center?: boolean }) {
  return (
    <div className={cn("cm-reveal mb-12 max-w-2xl", center && "mx-auto text-center")}>
      <Ornament light={light} center={center} />
      <p className={cn("mt-4 text-xs font-bold uppercase tracking-[0.24em]", light ? "text-ec-gold" : "text-ec-gold-2")}>{eyebrow}</p>
      <h2 id={id} className={cn("mt-3 font-display text-[32px] font-semibold leading-[1.12] sm:text-[44px]", light ? "text-white" : "text-ec-forest")}>
        {title}
      </h2>
      {intro && <p className={cn("mt-4 text-[17px] leading-relaxed", light ? "text-white/75" : "text-ec-muted")}>{intro}</p>}
    </div>
  );
}

function DoctorCard({ d, i }: { d: PublicSiteDoctor; i: number }) {
  return (
    <li className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 3) * 100}ms` }}>
      <article className="ec-doc group flex h-full flex-col items-center rounded-[6px] border border-ec-line bg-white px-6 pb-7 pt-9 text-center shadow-ec transition duration-300 hover:-translate-y-1 hover:shadow-ec-lg">
        <div className="relative size-48 sm:size-52">
          <span aria-hidden className="ec-ring absolute -inset-2 rounded-full border border-dashed border-ec-gold" />
          <span aria-hidden className="absolute inset-0 rounded-full ring-4 ring-ec-gold-soft" />
          {d.photo ? (
            <span className="relative block size-full overflow-hidden rounded-full">
              <Image src={d.photo.url} alt={d.photo.alt} fill sizes="208px" className="object-cover object-center transition duration-700 group-hover:scale-105" />
            </span>
          ) : (
            <span aria-hidden className="relative flex size-full items-center justify-center rounded-full bg-gradient-to-br from-ec-forest to-ec-emerald">
              <span className="font-display text-6xl font-semibold tracking-wide text-ec-gold">{initials(d.name)}</span>
            </span>
          )}
        </div>
        {/* The badge keeps its space when there is no role, so names line up across cards. */}
        <p className={cn("mt-6 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.12em]", d.role ? "bg-ec-gold-soft text-ec-gold-2" : "invisible")} aria-hidden={!d.role || undefined}>
          {d.role ?? "Doctor"}
        </p>
        <h3 className="mt-3 font-display text-2xl font-semibold text-ec-forest">{d.name}</h3>
        {d.specialty && <p className="mt-1 font-semibold text-ec-emerald">{d.specialty}</p>}
        {d.qualifications && <p className="mt-2 flex-1 text-sm text-ec-muted">{d.qualifications}</p>}
        <div className="mt-5 flex w-full flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-ec-line pt-4">
          <BookDoctor name={d.name} />
          {d.url && (
            <a href={d.url} {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})} className="inline-flex items-center gap-1 text-sm font-bold text-ec-forest hover:text-ec-emerald">
              View profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

export default function ClinicEmeraldCare({ site, seo }: SiteTemplateProps) {
  // General clinics keep one simple gallery: photos given a description join it too.
  const s = { ...site, gallery: [...site.procedures.map((p) => p.photo), ...site.gallery], procedures: [] };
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
  const slides = [...(s.coverPhoto ? [{ src: s.coverPhoto.url, alt: s.coverPhoto.alt }] : []), ...stockHero(STOCK.hero, s.designPhotos)].slice(0, 4);
  const aboutPhoto = pickAboutPhoto("about", s.designPhotos, s.gallery[0], STOCK.about!);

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
  const figures = [
    ...(years ? [{ value: years, suffix: "+", label: "Years in practice" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Doctor" : "Doctors" }] : []),
    ...(s.services.length ? [{ value: s.services.length, suffix: "", label: "Services" }] : []),
  ];

  return (
    <div id="top" className="ec-theme overflow-x-clip bg-ec-cream font-sans text-ec-text">
      <RevealObserver rootId="top" />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section
          id="hero"
          aria-label={s.name}
          className="relative isolate -mt-[78px] flex min-h-[700px] flex-col overflow-hidden pt-[78px] text-white sm:min-h-[760px] lg:h-[calc(100svh-40px)] lg:max-h-[880px] lg:min-h-[600px]"
        >
          <HeroSlides slides={slides} slideClass="ec-slide" imageClass="grayscale" controlsClass="bottom-36 right-6 lg:bottom-40 lg:right-10" />
          {/* Black-and-white photos under one even emerald veil: phones and desktops crop the photos
              differently, and this keeps the shade the same whatever part of the photo shows. */}
          <div aria-hidden className="absolute inset-0 z-[3] bg-ec-forest/75" />

          <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 pb-10 pt-14 text-center sm:px-6 sm:pt-10">
            <div className="cm-rise">
              <Ornament light center still />
              <p className="mt-4 text-xs font-bold uppercase tracking-[0.26em] text-ec-gold sm:text-sm">
                {typeName} · {area}
                {s.yearStarted ? ` · Since ${s.yearStarted}` : ""}
              </p>
            </div>
            <div
              className="cm-rise mt-5 [&>div]:flex [&>div]:flex-col [&>div]:items-center [&_h1]:!text-[38px] [&_h1]:!leading-[1.06] [&_h1]:!text-white sm:[&_h1]:!text-[56px] lg:[&_h1]:!text-[66px] short:[&_h1]:!text-[52px] [&_p]:!justify-center [&_p]:!text-white/80 [&_svg]:!text-ec-gold"
              style={{ ["--cm-delay" as string]: "120ms" }}
            >
              {seo.heading}
            </div>
            {s.tagline && (
              <p className="cm-rise mt-5 max-w-2xl font-display text-xl italic leading-relaxed text-white/90 sm:text-2xl" style={{ ["--cm-delay" as string]: "220ms" }}>
                {s.tagline}
              </p>
            )}
            <div id="hero-actions" className="cm-rise mt-9 grid w-full max-w-sm grid-cols-2 gap-3 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:justify-center" style={{ ["--cm-delay" as string]: "320ms" }}>
              <a href="#appointment" className="col-span-2 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-md bg-ec-gold px-7 text-sm font-bold uppercase tracking-[0.1em] text-ec-forest shadow-[0_16px_30px_-14px_rgb(201_162_77/0.9)] transition hover:-translate-y-0.5 hover:bg-ec-gold-2 hover:text-white">
                <CalendarCheck aria-hidden className="size-5" strokeWidth={2} /> Book appointment
              </a>
              {phone && (
                <a href={`tel:+${phone}`} className={cn("inline-flex min-h-[54px] items-center justify-center gap-2 rounded-md px-6 text-sm font-bold uppercase tracking-[0.1em] text-white ring-1 ring-white/50 transition hover:bg-white/10 hover:ring-white", !wa && "col-span-2")}>
                  <Phone aria-hidden className="size-5" strokeWidth={2} /> Call<span className="hidden sm:inline">&nbsp;the clinic</span>
                </a>
              )}
              {wa && (
                <a href={wa} target="_blank" rel="noopener" className={cn("inline-flex min-h-[54px] items-center justify-center gap-2 rounded-md px-6 text-sm font-bold uppercase tracking-[0.1em] text-white ring-1 ring-white/50 transition hover:bg-white/10 hover:ring-white", !phone && "col-span-2")}>
                  <MessageCircle aria-hidden className="size-5" strokeWidth={2} /> WhatsApp
                </a>
              )}
            </div>
          </div>

          {/* Glass strip inside the hero: always on the first screen. */}
          <div className="relative z-10 border-t border-white/15 bg-ec-forest/55 backdrop-blur-md">
            <ul className="mx-auto grid max-w-[1240px] divide-y divide-white/10 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6">
              <li className="flex items-center gap-4 py-4 sm:justify-center sm:px-4 sm:py-6">
                <Clock aria-hidden className="size-6 shrink-0 text-ec-gold" strokeWidth={1.6} />
                <span className="min-w-0 text-left">
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-white/60">{hourLines[0]?.days ?? "Hours"}</span>
                  <span className="block font-semibold">{s.is24x7 ? "Open 24 hours" : (hourLines[0]?.hours ?? "Call for timings")}</span>
                </span>
              </li>
              <li className="flex items-center gap-4 py-4 sm:justify-center sm:px-4 sm:py-6">
                <Users aria-hidden className="size-6 shrink-0 text-ec-gold" strokeWidth={1.6} />
                <span className="min-w-0 text-left">
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-white/60">Our doctors</span>
                  <span className="block font-semibold">
                    {s.doctors.length ? `${s.doctors.length} doctor${s.doctors.length === 1 ? "" : "s"}${specialties.length > 1 ? `, ${specialties.length} specialities` : ""}` : typeName}
                  </span>
                </span>
              </li>
              <li className="flex items-center gap-4 py-4 sm:justify-center sm:px-4 sm:py-6">
                <MapPin aria-hidden className="size-6 shrink-0 text-ec-gold" strokeWidth={1.6} />
                <span className="min-w-0 text-left">
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-white/60">
                    {area}, {city}
                  </span>
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold hover:text-ec-gold">
                    Get directions <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1240px]">
            <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
              <div className="cm-reveal cm-left relative mx-auto w-full max-w-[460px] pb-8 pl-8">
                <span aria-hidden className="absolute bottom-0 left-0 top-8 w-[88%] rounded-[4px] border border-ec-gold" />
                <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] shadow-ec-lg">
                  <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 420px, 85vw" className="object-cover" />
                </div>
                {s.logo && (
                  <span className="absolute -right-3 bottom-14 flex size-28 items-center justify-center rounded-full bg-ec-cream p-2 shadow-ec-lg ring-1 ring-ec-gold/60 sm:-right-8">
                    <Image src={s.logo.url} alt={s.logo.alt} width={96} height={96} className="size-full rounded-full object-cover" />
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <div className="cm-reveal">
                  <Ornament />
                  <p className="mt-4 text-xs font-bold uppercase tracking-[0.24em] text-ec-gold-2">About us</p>
                  <h2 id="about-title" className="mt-3 font-display text-[32px] font-semibold leading-[1.12] text-ec-forest sm:text-[44px]">
                    {s.yearStarted ? `Looking after families in ${area} since ${s.yearStarted}` : `Welcome to ${s.name}`}
                  </h2>
                </div>
                <div className="cm-reveal mt-6 space-y-4 text-[17px] leading-relaxed text-ec-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                  <div className="font-display text-xl text-ec-forest">{seo.intro}</div>
                  {s.aboutHtml && <div className="prose-bio ec-dropcap" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
                </div>
                {figures.length > 0 && (
                  <ul
                    className={cn("cm-reveal mt-9 grid divide-x divide-ec-gold/50 border-y border-ec-line py-5 sm:flex", figures.length === 3 ? "grid-cols-3" : figures.length === 2 ? "grid-cols-2" : "grid-cols-1")}
                    style={{ ["--cm-delay" as string]: "200ms" }}
                  >
                    {figures.map((f) => (
                      <li key={f.label} className="px-3 first:pl-0 sm:px-6">
                        <span className="block font-display text-3xl font-semibold text-ec-emerald sm:text-4xl">
                          <CountUp value={f.value} suffix={f.suffix} />
                        </span>
                        <span className="mt-1 block text-xs font-bold uppercase tracking-[0.16em] text-ec-muted">{f.label}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="cm-reveal mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ec-text/80" style={{ ["--cm-delay" as string]: "260ms" }}>
                  {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                  {s.registration?.number && (
                    <span className="inline-flex items-center gap-1.5">
                      <BadgeCheck aria-hidden className="size-4 text-ec-emerald" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* -------------------------------------------------------- Services */}
        {shown("services") && groups.length > 0 && (
          <section id="services" aria-labelledby="services-title" className="scroll-mt-24 bg-white px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1040px]">
              <SectionHead id="services-title" eyebrow="Our services" title="Care we offer" intro={`Consultations, tests and treatment at ${s.name}. Tap a category to see its services.`} />
              <div className="border-t border-ec-line">
                {groups.map((g, gi) => (
                  <details key={g.group} open={gi === 0} className="ec-acc cm-reveal group border-b border-ec-line" style={{ ["--cm-delay" as string]: `${gi * 70}ms` }}>
                    <summary className="flex cursor-pointer list-none items-center gap-5 py-6 sm:gap-8">
                      <span className="font-display text-2xl font-semibold text-ec-gold sm:text-3xl">{String(gi + 1).padStart(2, "0")}</span>
                      <span className="flex-1 font-display text-xl font-semibold text-ec-forest transition group-hover:text-ec-emerald sm:text-2xl">{g.group}</span>
                      <span className="hidden rounded-full bg-ec-sand px-3 py-1 text-xs font-bold text-ec-muted sm:inline">
                        {g.items.length} service{g.items.length === 1 ? "" : "s"}
                      </span>
                      <span className="flex size-10 items-center justify-center rounded-full border border-ec-line text-ec-forest transition group-hover:border-ec-gold">
                        <ChevronDown aria-hidden className="ec-chev size-5 transition-transform duration-300" />
                      </span>
                    </summary>
                    <ul className="grid gap-x-10 gap-y-6 pb-8 pl-0 sm:grid-cols-2 sm:pl-16">
                      {g.items.map((it) => {
                        const Icon = SERVICE_ICONS[it.icon];
                        return (
                          <li key={it.name} className="flex gap-4">
                            <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-ec-mint text-ec-emerald">
                              <Icon aria-hidden className="size-5" strokeWidth={1.8} />
                            </span>
                            <span>
                              <span className="block font-bold text-ec-forest">{it.name}</span>
                              <span className="mt-1 block text-[15px] leading-relaxed text-ec-muted">{it.text}</span>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1240px]">
              <SectionHead id="doctors-title" eyebrow="Our doctors" title={s.doctors.length === 1 ? "Your doctor" : "Meet our doctors"} intro={specialties.length > 1 ? specialties.join(" · ") : undefined} />
              <ul
                className={cn(
                  "mx-auto grid gap-6 sm:grid-cols-2",
                  s.doctors.length === 3 && "lg:grid-cols-3",
                  s.doctors.length >= 4 && "xl:grid-cols-4",
                  s.doctors.length === 2 && "max-w-3xl",
                  s.doctors.length === 1 && "max-w-sm sm:grid-cols-1",
                )}
              >
                {s.doctors.map((d, i) => (
                  <DoctorCard key={d.id ?? d.name} d={d} i={i} />
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ------------------------------------------------ Generations band */}
        <section aria-label="Care for the whole family" className="relative isolate overflow-hidden px-4 py-24 text-white sm:px-6 sm:py-32">
          <Image src={stockPhoto(STOCK.band!, "band", s.designPhotos).src} alt="" fill sizes="100vw" className="-z-20 object-cover object-[50%_35%]" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-ec-forest/95 via-ec-forest/80 to-ec-forest/20" />
          <div className="mx-auto max-w-[1240px]">
            <div className="cm-reveal max-w-xl">
              <Ornament light />
              <h2 className="mt-5 font-display text-[34px] font-semibold leading-[1.1] sm:text-[48px]">Care for grandparents, parents and children</h2>
              <p className="mt-5 text-lg text-white/80">
                One clinic in {area} for the whole family{specialties.length ? `: ${specialties.join(", ").toLowerCase()}` : ""}.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-md bg-ec-gold px-6 text-sm font-bold uppercase tracking-[0.1em] text-ec-forest transition hover:-translate-y-0.5 hover:bg-white">
                  Book appointment <ArrowRight aria-hidden className="size-4" />
                </a>
                {wa && (
                  <a href={wa} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center gap-2 rounded-md px-6 text-sm font-bold uppercase tracking-[0.1em] text-white ring-1 ring-white/50 hover:bg-white/10">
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
            <div className="mx-auto grid max-w-[1240px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div className="cm-reveal cm-left">
                <Ornament />
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.24em] text-ec-gold-2">Timings</p>
                <h2 id="timings-title" className="mt-3 font-display text-[32px] font-semibold leading-[1.12] text-ec-forest sm:text-[44px]">
                  Consulting hours
                </h2>
                <div className="mt-6">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </div>
                {s.appointmentNote && <p className="mt-6 border-l-2 border-ec-gold pl-5 font-display text-xl italic leading-relaxed text-ec-forest">{s.appointmentNote}</p>}
                <div className="mt-8 flex flex-wrap gap-3">
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-3 rounded-md bg-ec-forest px-5 font-semibold text-white hover:bg-ec-emerald">
                      <Phone aria-hidden className="size-5 text-ec-gold" /> <span className="tabular-nums">{formatPhone(phone)}</span>
                    </a>
                  )}
                  {s.emergencyPhone && (
                    <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-12 items-center gap-3 rounded-md bg-red-50 px-5 font-semibold text-red-700">
                      <Siren aria-hidden className="size-5" /> Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                    </a>
                  )}
                </div>
              </div>
              <div className="cm-reveal cm-right rounded-[6px] border border-ec-line bg-white p-3 shadow-ec sm:p-5">
                <div className="flex items-center justify-between border-b border-ec-line px-2 pb-4 pt-1">
                  <p className="font-display text-xl font-semibold text-ec-forest">This week</p>
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-ec-muted">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center font-display text-3xl font-semibold text-ec-emerald">Open 24 hours, all 7 days</p>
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
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 bg-ec-forest px-4 py-20 text-white sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1240px]">
              <SectionHead id="facilities-title" light eyebrow="Facilities" title={s.facilities.length && s.equipment.length ? "Facilities and equipment" : s.facilities.length ? "At the clinic" : "Equipment"} />
              {s.facilities.length > 0 && (
                <ul className="grid gap-px overflow-hidden rounded-[6px] bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li key={f.name} className="cm-reveal bg-ec-forest p-7 transition hover:bg-ec-forest-2" style={{ ["--cm-delay" as string]: `${(i % 3) * 90}ms` }}>
                        <Icon aria-hidden className="size-8 text-ec-gold" strokeWidth={1.5} />
                        <h3 className="mt-4 font-display text-xl font-semibold">{f.name}</h3>
                        {f.description && <p className="mt-2 text-[15px] leading-relaxed text-white/70">{f.description}</p>}
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal text-center", s.facilities.length > 0 && "mt-12")}>
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-ec-gold">Equipment</p>
                  <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="rounded-full border border-ec-gold/50 px-4 py-2 text-sm font-semibold text-white/90">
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
        {(s.awards.length > 0 || s.insurance) && (
          <section aria-labelledby="trust-title" className="px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1240px]">
              <SectionHead
                id="trust-title"
                eyebrow={s.awards.length && s.insurance ? "Accreditations and insurance" : s.awards.length ? "Accreditations" : "Insurance"}
                title={s.awards.length ? "Registered and accredited" : "Insurance and cashless treatment"}
              />
              {s.awards.length > 0 && (
                <ul className="flex flex-wrap justify-center gap-10">
                  {s.awards.map((a, i) => (
                    <li key={`${a.title}-${i}`} className="cm-reveal cm-zoom flex w-56 flex-col items-center text-center" style={{ ["--cm-delay" as string]: `${i * 100}ms` }}>
                      <span className="relative flex size-24 items-center justify-center rounded-full bg-ec-gold-soft text-ec-gold-2">
                        <span aria-hidden className="absolute inset-1.5 rounded-full border border-dashed border-ec-gold" />
                        <Award aria-hidden className="size-10" strokeWidth={1.4} />
                      </span>
                      <p className="mt-4 font-display text-lg font-semibold leading-snug text-ec-forest">{a.title}</p>
                      {(a.awardingBody || a.year) && <p className="mt-1 text-sm text-ec-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</p>}
                    </li>
                  ))}
                </ul>
              )}
              {s.insurance && (
                <div className={cn("cm-reveal mx-auto max-w-3xl text-center", s.awards.length > 0 && "mt-14")}>
                  {s.insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-ec-mint px-4 py-2 font-semibold text-ec-emerald">
                      <ShieldCheck aria-hidden className="size-5" /> Cashless treatment available
                    </p>
                  )}
                  {s.insurance.providers.length > 0 && (
                    <>
                      <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-ec-muted">Insurers and TPAs we work with</p>
                      <p className="mt-3 font-display text-lg leading-relaxed text-ec-forest">{s.insurance.providers.join("  ·  ")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-24 bg-white px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1240px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title="Inside the clinic" />
              <div className="cm-reveal [&_button]:!rounded-[4px]">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="scroll-mt-20 bg-ec-sand px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
            <div className="cm-reveal cm-left">
              <Ornament />
              <p className="mt-4 text-xs font-bold uppercase tracking-[0.24em] text-ec-gold-2">Appointments</p>
              <h2 id="appointment-title" className="mt-3 font-display text-[32px] font-semibold leading-[1.12] text-ec-forest sm:text-[44px]">
                Book an appointment
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-ec-muted">Send a request and the front desk will call you back to confirm a time. For anything urgent, please call.</p>
              <ul className="mt-8 space-y-4">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="group flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-full border border-ec-gold/60 text-ec-emerald transition group-hover:bg-ec-forest group-hover:text-ec-gold">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="text-lg font-semibold tabular-nums text-ec-forest">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="group flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-full border border-ec-gold/60 text-ec-emerald transition group-hover:bg-ec-forest group-hover:text-ec-gold">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      <span className="text-lg font-semibold text-ec-forest">WhatsApp the clinic</span>
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="group flex items-center gap-4">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-ec-gold/60 text-ec-emerald transition group-hover:bg-ec-forest group-hover:text-ec-gold">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="break-all text-lg font-semibold text-ec-forest">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right rounded-[6px] border border-ec-line bg-white p-5 shadow-ec-lg sm:p-9">
              <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1240px]">
            <SectionHead id="contact-title" eyebrow="Location" title="Visit us" />
            <div className="grid overflow-hidden rounded-[6px] border border-ec-line bg-white shadow-ec lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 p-7 sm:p-10">
                <p className="font-display text-2xl font-semibold text-ec-forest">{s.name}</p>
                <address className="flex gap-3 not-italic text-ec-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-ec-gold-2" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-ec-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-ec-gold-2" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-ec-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-ec-gold-2" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-ec-emerald px-5 text-sm font-bold uppercase tracking-[0.08em] text-white hover:bg-ec-emerald-2">
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-md px-5 text-sm font-bold uppercase tracking-[0.08em] text-ec-forest ring-1 ring-ec-line hover:ring-ec-gold">
                      <Phone aria-hidden className="size-4" /> Call
                    </a>
                  )}
                </div>
              </div>
              <iframe title={`Map showing ${s.name}`} src={s.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[340px] w-full border-0 sm:h-[440px] lg:h-full lg:min-h-[440px]" />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Quick facts */}
        {shown("quick-facts") && (
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 bg-white px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" eyebrow="Quick facts" title="Good to know" />
            <div className="cm-reveal [&_dd]:!text-ec-muted [&_dl>div]:!rounded-[4px] [&_dl>div]:!bg-ec-cream [&_dl>div]:!shadow-none [&_dl>div]:!ring-ec-line [&_dt]:!font-display [&_dt]:!text-lg [&_dt]:!text-ec-forest">{seo.quickFacts}</div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="bg-ec-forest px-4 text-white sm:px-6">
        <div className="mx-auto max-w-[1240px]">
          <div className="flex flex-col items-center gap-5 border-b border-white/10 py-14 text-center">
            <Ornament light center still />
            <p className="max-w-2xl font-display text-3xl font-semibold leading-tight sm:text-4xl">Your family&apos;s health, close to home in {area}</p>
            <a href="#appointment" className="mt-2 inline-flex min-h-[52px] items-center gap-2 rounded-md bg-ec-gold px-7 text-sm font-bold uppercase tracking-[0.1em] text-ec-forest transition hover:-translate-y-0.5 hover:bg-white">
              <CalendarCheck aria-hidden className="size-5" /> Book appointment
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-full object-cover ring-1 ring-ec-gold/60" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-full bg-white/10 font-display text-lg text-ec-gold">{initials(s.name)}</span>
                )}
                <span>
                  <span className="block font-display text-xl font-semibold leading-tight">{s.name}</span>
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
                      <a href={href} target="_blank" rel="noopener me" className="inline-flex items-center gap-1 rounded-full border border-ec-gold/40 px-3 py-1.5 text-sm text-white/85 transition hover:border-ec-gold hover:text-ec-gold">
                        {LINK_LABELS[key] ?? key}
                        <ArrowUpRight aria-hidden className="size-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <nav aria-label="Footer">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-ec-gold">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/75 transition hover:text-ec-gold">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/75 transition hover:text-ec-gold">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-ec-gold">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-ec-gold" />
                    <a href={`tel:+${p}`} className="hover:text-ec-gold">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-ec-gold" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-ec-gold">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-ec-gold" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-ec-gold">Consulting hours</p>
              {s.is24x7 ? (
                <p className="mt-4 text-sm text-white/80">Open 24 hours, all 7 days</p>
              ) : hourLines.length ? (
                <ul className="mt-4 space-y-2 text-sm text-white/80">
                  {hourLines.map((h) => (
                    <li key={h.days}>
                      <span className="font-semibold text-white">{h.days}</span> · {h.hours}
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
          className="fixed inset-x-0 bottom-0 z-40 border-t border-ec-gold/40 bg-ec-forest/95 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-full sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-2">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-md text-xs font-bold text-white">
                  <Phone aria-hidden className="size-5 text-ec-gold" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-md text-xs font-bold text-white">
                  <MessageCircle aria-hidden className="size-5 text-ec-gold" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-md bg-ec-gold text-xs font-bold text-ec-forest">
                <CalendarCheck aria-hidden className="size-5" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
