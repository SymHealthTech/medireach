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
  Sparkles,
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
import { ConcernTabs, FrameSlides, TreatmentJournal } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Skin clinic design — "Radiance" (clinic slot t5; Design 1 in the Skin
 * clinic picker). Made to feel like a calm, premium skin studio: soft ivory
 * and blush, deep cocoa, rose gold, Fraunces serif headings with italic
 * accents, rounded photo frames and slow, gentle motion.
 *
 * Light hero with the clinic's name beside a framed photo carousel, a slowly
 * turning text badge, floating "open now" and doctors chips, and an info bar
 * (hours, doctors, location) inside the first screen; a ribbon of concerns;
 * about with a photo collage and the logo; treatments by concern (tabs);
 * the treatment journal: the clinic's own treatment photos with a name and
 * a few paragraphs, shown as a featured article and article cards with a
 * reader (lib/procedures.ts; the clinic adds them itself in its dashboard);
 * doctors with tall portraits; a split photo band; the first visit in four
 * steps; timings; facilities and equipment on cocoa; accreditations; gallery;
 * appointment form; map; quick facts; cocoa footer with the clinic login.
 *
 * Every section hides itself when empty. Presentation only: H1, intro,
 * quick facts and JSON-LD come from SiteView. NMC: no ratings, reviews,
 * testimonials, before/after photos or outcome claims. Shared parts (open
 * badge, week table, form, back to top) come from Bright Care, re-coloured
 * by `.rd-theme`.
 */

const STOCK = SITE_STOCK["radiance"]!;

/** Eyebrow with a twinkling sparkle. */
function Eyebrow({ children, light, center }: { children: React.ReactNode; light?: boolean; center?: boolean }) {
  return (
    <p className={cn("flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em]", center && "justify-center", light ? "text-rd-gold" : "text-rd-rose-2")}>
      <Sparkles aria-hidden className="rd-twinkle size-3.5" strokeWidth={2} />
      {children}
    </p>
  );
}

function SectionHead({ eyebrow, title, accent, intro, id, light, center = true }: { eyebrow: string; title: string; accent?: string; intro?: string; id: string; light?: boolean; center?: boolean }) {
  return (
    <div className={cn("cm-reveal mb-12 max-w-2xl", center && "mx-auto text-center")}>
      <Eyebrow light={light} center={center}>
        {eyebrow}
      </Eyebrow>
      <h2 id={id} className={cn("mt-4 font-display text-[34px] font-semibold leading-[1.1] tracking-tight sm:text-[46px]", light ? "text-white" : "text-rd-cocoa")}>
        {title}
        {accent && <span className={cn("font-medium italic", light ? "text-rd-blush" : "text-rd-rose")}> {accent}</span>}
      </h2>
      <span aria-hidden className={cn("rd-line mt-5 block h-px w-20", center && "rd-center mx-auto", light ? "bg-rd-gold" : "bg-rd-rose")} />
      {intro && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/75" : "text-rd-muted")}>{intro}</p>}
    </div>
  );
}

function DoctorCard({ d, i }: { d: PublicSiteDoctor; i: number }) {
  return (
    <li className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 3) * 110}ms` }}>
      <article className="group flex h-full flex-col">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[30px] bg-rd-sand shadow-rd-lg">
          {d.photo ? (
            <Image src={d.photo.url} alt={d.photo.alt} fill sizes="(min-width:1024px) 380px, (min-width:640px) 46vw, 92vw" className="object-cover object-top transition duration-[1200ms] group-hover:scale-105" />
          ) : (
            <span aria-hidden className="flex size-full items-center justify-center bg-gradient-to-br from-rd-blush to-rd-rose-soft">
              <span className="font-display text-7xl font-semibold text-rd-rose-2">{initials(d.name)}</span>
            </span>
          )}
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-rd-cocoa/35 to-transparent" />
          {d.role && <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-rd-rose-2 backdrop-blur">{d.role}</span>}
        </div>
        <div className="relative mx-4 -mt-14 flex flex-1 flex-col rounded-[22px] bg-white p-6 text-center shadow-rd ring-1 ring-rd-line sm:mx-6">
          <h3 className="font-display text-2xl font-semibold text-rd-cocoa">{d.name}</h3>
          {d.specialty && <p className="mt-1 font-semibold text-rd-rose-2">{d.specialty}</p>}
          {d.qualifications && <p className="mt-2 flex-1 text-sm leading-relaxed text-rd-muted">{d.qualifications}</p>}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-rd-line pt-4">
            <BookDoctor name={d.name} className="!text-rd-rose-2 hover:!text-rd-cocoa" />
            {d.url && (
              <a href={d.url} {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})} className="inline-flex items-center gap-1 text-sm font-semibold text-rd-cocoa hover:text-rd-rose-2">
                View profile <ArrowUpRight aria-hidden className="size-4" />
              </a>
            )}
          </div>
        </div>
      </article>
    </li>
  );
}

/** A turning ring of text with the logo (or a sparkle) in the middle. */
function SpinBadge({ text, logo }: { text: string; logo?: { url: string; alt: string } }) {
  return (
    <span className="relative flex size-28 items-center justify-center rounded-full bg-rd-ivory shadow-rd-lg ring-1 ring-rd-rose/30 sm:size-32">
      <svg aria-hidden viewBox="0 0 120 120" className="rd-spin absolute inset-0 size-full">
        <defs>
          <path id="rd-ring" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
        </defs>
        <text className="fill-rd-rose-2 text-[10.5px] font-bold uppercase" style={{ letterSpacing: "0.22em" }}>
          <textPath href="#rd-ring" textLength="272" lengthAdjust="spacingAndGlyphs">
            {text}
          </textPath>
        </text>
      </svg>
      {logo ? (
        <Image src={logo.url} alt="" width={56} height={56} className="relative size-12 rounded-full object-cover sm:size-14" />
      ) : (
        <Sparkles aria-hidden className="relative size-7 text-rd-rose" strokeWidth={1.6} />
      )}
    </span>
  );
}

export default function ClinicRadiance({ site: s, seo }: SiteTemplateProps) {
  const typeName = s.category?.name ?? "Skin Clinic";
  const area = s.address.area.name;
  const city = s.address.city.name;
  const phone = s.phones[0];
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hello ${s.name}, I would like to book a consultation.`)}` : undefined;
  const thisYear = new Date().getFullYear();
  const years = s.yearStarted && s.yearStarted < thisYear ? thisYear - s.yearStarted : undefined;
  const hasTimings = s.is24x7 || s.timings.some((t) => t.slots.length > 0);
  const hourLines = s.is24x7 || !hasTimings ? [] : openDaysSummary(s.timings).split(" | ").map((line) => ({ days: line.split(" · ")[0]!, hours: line.split(" · ")[1] ?? "" }));
  const groups = serviceGroups(s);
  const concerns = s.services.map((x) => x.name);
  const slides = [...(s.coverPhoto ? [{ src: s.coverPhoto.url, alt: s.coverPhoto.alt }] : []), ...stockHero(STOCK.hero, s.designPhotos)].slice(0, 4);
  const aboutPhoto = pickAboutPhoto("about", s.designPhotos, s.gallery[0], STOCK.about!);
  const withPhotos = s.doctors.filter((d) => d.photo).slice(0, 3);
  const insurance = s.insurance && (s.insurance.cashless || s.insurance.providers.length > 0) ? s.insurance : undefined;
  // Short enough to go once round the ring (it is fitted to the circle).
  const badge = `${typeName} · ${s.yearStarted ? `Since ${s.yearStarted}` : area} · `;

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(s.hiddenSections);
  const nav: NavLink[] = visibleLinks(s.hiddenSections, [
    { label: "About", href: "#about" },
    ...(groups.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(s.procedures.length ? [{ label: "Journal", href: "#journal" }] : []),
    ...(s.doctors.length ? [{ label: "Doctors", href: "#doctors" }] : []),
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
  ];
  const steps = [
    { title: "Book", text: "Call, WhatsApp or send the form below, and the clinic confirms a time with you." },
    { title: "Consultation", text: "The doctor looks closely at your skin, hair or nails and asks about your history, routine and products." },
    { title: "Your plan", text: "Medicines, skin care and, if needed, procedures, with the number of sessions and what each involves." },
    { title: "Follow-up", text: "Review visits to see how your skin responds, and to change the plan when it needs to." },
  ];

  return (
    <div id="top" className="rd-theme overflow-x-clip bg-rd-ivory font-sans text-rd-text">
      <RevealObserver rootId="top" />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate -mt-[76px] flex flex-col overflow-hidden pt-[76px] lg:min-h-[min(940px,calc(100svh-36px))]">
          {/* A soft blush panel behind the photo frame (a flat colour, nothing behind the text). */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 top-[58%] -z-10 bg-rd-blush/60 lg:inset-y-0 lg:left-auto lg:right-0 lg:top-0 lg:w-[40%] lg:rounded-bl-[180px]" />
          <svg aria-hidden viewBox="0 0 600 600" className="absolute -right-40 top-10 -z-10 hidden size-[640px] text-rd-rose/25 lg:block">
            <circle cx="300" cy="300" r="250" fill="none" stroke="currentColor" />
            <circle cx="300" cy="300" r="290" fill="none" stroke="currentColor" strokeDasharray="2 8" />
          </svg>

          <div className="mx-auto grid w-full max-w-[1240px] flex-1 items-center gap-12 px-4 pb-10 pt-8 sm:px-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-10 lg:py-8">
            <div className="min-w-0">
              <div className="cm-rise">
                <Eyebrow>
                  {typeName} · {area}
                  {s.yearStarted ? ` · Since ${s.yearStarted}` : ""}
                </Eyebrow>
              </div>
              <div
                className="cm-rise mt-5 [&_h1]:!text-[42px] [&_h1]:!font-semibold [&_h1]:!leading-[1.04] [&_h1]:!tracking-tight [&_h1]:!text-rd-cocoa sm:[&_h1]:!text-[56px] lg:[&_h1]:!text-[64px] short:[&_h1]:!text-[50px] [&_p]:!mt-3 [&_p]:!text-base [&_p]:!font-medium [&_p]:!text-rd-muted [&_svg]:!text-rd-rose"
                style={{ ["--cm-delay" as string]: "100ms" }}
              >
                {seo.heading}
              </div>
              {s.tagline && (
                <p className="cm-rise mt-5 max-w-xl font-display text-[22px] font-medium italic leading-snug text-rd-rose-2 sm:text-2xl" style={{ ["--cm-delay" as string]: "200ms" }}>
                  {s.tagline}
                </p>
              )}
              {concerns.length > 0 && (
                <ul className="cm-rise mt-6 hidden flex-wrap gap-2 sm:flex short:hidden" style={{ ["--cm-delay" as string]: "260ms" }}>
                  {concerns.slice(0, 4).map((c) => (
                    <li key={c} className="rounded-full bg-white/80 px-3.5 py-1.5 text-sm font-medium text-rd-cocoa ring-1 ring-rd-line backdrop-blur">
                      {c}
                    </li>
                  ))}
                </ul>
              )}
              <div id="hero-actions" className="cm-rise mt-8 grid max-w-md grid-cols-2 gap-3 sm:flex sm:max-w-none sm:flex-wrap" style={{ ["--cm-delay" as string]: "320ms" }}>
                <a
                  href="#appointment"
                  className="col-span-2 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-rd-cocoa px-7 font-semibold text-white shadow-[0_18px_34px_-16px_rgb(51_33_42/0.85)] transition hover:-translate-y-0.5 hover:bg-rd-rose-2"
                >
                  <CalendarCheck aria-hidden className="size-5" strokeWidth={1.9} /> Book a consultation
                </a>
                {wa && (
                  <a href={wa} target="_blank" rel="noopener" className={cn("inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-white px-6 font-semibold text-rd-cocoa ring-1 ring-rd-rose/40 transition hover:ring-rd-rose", !phone && "col-span-2")}>
                    <MessageCircle aria-hidden className="size-5 text-rd-rose-2" strokeWidth={1.9} /> WhatsApp
                  </a>
                )}
                {phone && (
                  <a href={`tel:+${phone}`} className={cn("inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full px-6 font-semibold text-rd-cocoa ring-1 ring-rd-line transition hover:ring-rd-rose sm:hidden", !wa && "col-span-2")}>
                    <Phone aria-hidden className="size-5 text-rd-rose-2" strokeWidth={1.9} /> Call
                  </a>
                )}
              </div>
            </div>

            {/* Photo frame with its badge and chips. */}
            <div className="cm-rise relative mx-auto w-full max-w-[460px] pb-4 pr-4" style={{ ["--cm-delay" as string]: "180ms" }}>
              <span aria-hidden className="absolute inset-0 left-4 top-4 rounded-[40px] border border-rd-rose/50" />
              <div className="relative isolate h-[420px] overflow-hidden rounded-[40px] bg-rd-sand shadow-rd-lg sm:h-[520px] lg:h-[min(580px,calc(100svh-300px))] lg:min-h-[400px]">
                <FrameSlides slides={slides} />
              </div>
              <div className="absolute -left-3 -top-8 z-10 sm:-left-12 sm:-top-10">
                <SpinBadge text={badge} logo={s.logo} />
              </div>
              {hasTimings && (
                <div className="rd-float absolute -left-2 bottom-16 z-10 max-w-[250px] rounded-2xl bg-white/95 p-3.5 shadow-rd-lg ring-1 ring-rd-line backdrop-blur sm:-left-14">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-rd-muted">{hourLines[0]?.days ?? "Hours"}</p>
                  <p className="mt-0.5 text-sm font-semibold text-rd-cocoa">{s.is24x7 ? "Open 24 hours" : hourLines[0]?.hours}</p>
                  <div className="mt-2 empty:hidden [&>span]:!px-2.5 [&>span]:!py-1 [&>span]:!text-xs">
                    <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                  </div>
                </div>
              )}
              {shown("doctors") && withPhotos.length > 0 && (
                <a href="#doctors" className="rd-float-2 absolute -right-1 top-20 z-10 hidden items-center gap-3 rounded-full bg-white/95 py-2 pl-2 pr-4 shadow-rd-lg ring-1 ring-rd-line backdrop-blur sm:-right-8 sm:flex">
                  <span className="flex -space-x-3">
                    {withPhotos.map((d) => (
                      <Image key={d.name} src={d.photo!.url} alt="" width={40} height={40} className="size-10 rounded-full object-cover object-top ring-2 ring-white" />
                    ))}
                  </span>
                  <span className="text-sm font-semibold leading-tight text-rd-cocoa">
                    {s.doctors.length} {s.doctors.length === 1 ? "doctor" : "doctors"}
                    <span className="block text-xs font-medium text-rd-rose-2">Meet the {s.doctors.length === 1 ? "doctor" : "team"} →</span>
                  </span>
                </a>
              )}
            </div>
          </div>

          {/* Info bar: always inside the first screen on laptops. */}
          <div className="relative z-10 mx-auto w-full max-w-[1240px] px-4 pb-6 sm:px-6">
            <ul className="cm-rise grid divide-y divide-rd-line overflow-hidden rounded-[24px] bg-white/90 shadow-rd ring-1 ring-rd-line backdrop-blur sm:grid-cols-3 sm:divide-x sm:divide-y-0" style={{ ["--cm-delay" as string]: "420ms" }}>
              <li className="flex items-center gap-4 px-6 py-4 sm:py-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rd-rose-soft text-rd-rose-2">
                  <Clock aria-hidden className="size-5" strokeWidth={1.7} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-rd-muted">Consultation hours</span>
                  <span className="block text-[15px] font-semibold leading-snug text-rd-cocoa">{s.is24x7 ? "Open 24 hours, all 7 days" : hourLines[0] ? `${hourLines[0].days} · ${hourLines[0].hours}` : "Please call for timings"}</span>
                </span>
              </li>
              <li className="flex items-center gap-4 px-6 py-4 sm:py-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rd-rose-soft text-rd-rose-2">
                  <Stethoscope aria-hidden className="size-5" strokeWidth={1.7} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-rd-muted">{s.doctors.length === 1 ? "Your doctor" : "Our doctors"}</span>
                  <span className="block truncate font-semibold text-rd-cocoa">{s.doctors.length ? (s.doctors.length === 1 ? s.doctors[0]!.name : `${s.doctors[0]!.name} + ${s.doctors.length - 1}`) : typeName}</span>
                </span>
              </li>
              <li className="flex items-center gap-4 px-6 py-4 sm:py-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rd-rose-soft text-rd-rose-2">
                  <MapPin aria-hidden className="size-5" strokeWidth={1.7} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-bold uppercase tracking-[0.16em] text-rd-muted">
                    {area}, {city}
                  </span>
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-rd-cocoa hover:text-rd-rose-2">
                    Get directions <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* ------------------------------------------------- Concern ribbon */}
        {concerns.length >= 4 && (
          <div aria-hidden className="rd-marquee-wrap overflow-hidden bg-rd-cocoa py-5 text-rd-blush">
            <div className="rd-marquee flex w-max items-center">
              {[0, 1].map((k) => (
                <ul key={k} className="flex shrink-0 items-center">
                  {concerns.map((c) => (
                    <li key={`${k}-${c}`} className="flex items-center gap-6 px-6 font-display text-xl italic sm:text-2xl">
                      {c}
                      <Sparkles className="size-4 text-rd-gold" strokeWidth={1.6} />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1240px] items-center gap-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
            <div className="cm-reveal cm-left relative mx-auto w-full max-w-[440px] pb-10 pr-10">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] shadow-rd-lg">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 420px, 85vw" className="object-cover" />
              </div>
              <span aria-hidden className="absolute -left-4 bottom-24 hidden h-40 w-px bg-rd-rose/50 sm:block" />
              {s.logo ? (
                <span className="absolute bottom-0 right-0 flex size-36 items-center justify-center rounded-full bg-rd-ivory p-2.5 shadow-rd-lg ring-1 ring-rd-rose/40 sm:size-40">
                  <Image src={s.logo.url} alt={s.logo.alt} width={140} height={140} className="size-full rounded-full object-cover" />
                </span>
              ) : (
                years && (
                  <span className="absolute bottom-0 right-0 flex size-36 flex-col items-center justify-center rounded-full bg-rd-cocoa text-center text-white shadow-rd-lg">
                    <span className="font-display text-4xl font-semibold text-rd-blush">{years}+</span>
                    <span className="mt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white/70">years</span>
                  </span>
                )
              )}
            </div>
            <div className="min-w-0">
              <div className="cm-reveal">
                <Eyebrow>About the clinic</Eyebrow>
                <h2 id="about-title" className="mt-4 font-display text-[34px] font-semibold leading-[1.1] tracking-tight text-rd-cocoa sm:text-[46px]">
                  {s.yearStarted ? (
                    <>
                      Caring for skin in {area} <span className="font-medium italic text-rd-rose">since {s.yearStarted}</span>
                    </>
                  ) : (
                    <>
                      Welcome to <span className="font-medium italic text-rd-rose">{s.name}</span>
                    </>
                  )}
                </h2>
              </div>
              <div className="cm-reveal mt-7 space-y-4 text-[17px] leading-relaxed text-rd-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="font-display text-xl leading-relaxed text-rd-cocoa">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio rd-dropcap" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              {figures.length > 0 && (
                <ul className={cn("cm-reveal mt-10 grid gap-3", figures.length === 3 ? "grid-cols-3" : figures.length === 2 ? "grid-cols-2" : "grid-cols-1")} style={{ ["--cm-delay" as string]: "200ms" }}>
                  {figures.map((f) => (
                    <li key={f.label} className="rounded-[20px] bg-white px-4 py-5 text-center shadow-rd ring-1 ring-rd-line">
                      <span className="block font-display text-3xl font-semibold text-rd-rose-2 sm:text-4xl">
                        <CountUp value={f.value} suffix={f.suffix} />
                      </span>
                      <span className="mt-1 block text-[11px] font-bold uppercase tracking-[0.14em] text-rd-muted">{f.label}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="cm-reveal mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-rd-text/80" style={{ ["--cm-delay" as string]: "260ms" }}>
                {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && (
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck aria-hidden className="size-4 text-rd-rose-2" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------- Treatments by concern */}
        {shown("treatments") && groups.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 bg-white px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1240px]">
              <SectionHead id="treatments-title" eyebrow="What we treat" title="Treatments by" accent="concern" intro={`Skin, hair and nail care at ${s.name}. Choose a concern to see what the clinic offers.`} />
              <div className="cm-reveal">
                <ConcernTabs groups={groups} />
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------ Treatment journal */}
        {shown("journal") && s.procedures.length > 0 && (
          <section id="journal" aria-labelledby="journal-title" className="scroll-mt-24 bg-gradient-to-b from-rd-sand to-rd-ivory px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1240px]">
              <SectionHead
                id="journal-title"
                eyebrow="Treatment journal"
                title="Treatments,"
                accent="explained"
                intro="What each treatment is, how a session goes and what to expect afterwards. Read before your visit, then ask the doctor anything."
              />
              <TreatmentJournal items={s.procedures} clinic={s.name} />
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1240px]">
              <SectionHead id="doctors-title" eyebrow="Our doctors" title={s.doctors.length === 1 ? "Meet your" : "Meet the"} accent={s.doctors.length === 1 ? "doctor" : "doctors"} />
              <ul
                className={cn(
                  "mx-auto grid gap-10 sm:grid-cols-2",
                  s.doctors.length === 1 && "max-w-sm sm:grid-cols-1",
                  s.doctors.length === 2 && "max-w-3xl",
                  s.doctors.length === 3 && "lg:grid-cols-3",
                  s.doctors.length >= 4 && "lg:grid-cols-3 xl:grid-cols-4",
                )}
              >
                {s.doctors.map((d, i) => (
                  <DoctorCard key={d.id ?? d.name} d={d} i={i} />
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ Photo band */}
        <section aria-label="Book a consultation" className="px-4 sm:px-6">
          <div className="mx-auto grid max-w-[1240px] overflow-hidden rounded-[36px] bg-rd-cocoa text-white shadow-rd-lg md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
            <div className="cm-reveal relative flex flex-col justify-center px-7 py-14 sm:px-14 sm:py-20">
              <svg aria-hidden viewBox="0 0 200 200" className="absolute -left-16 -top-16 size-64 text-rd-rose/30">
                <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" />
              </svg>
              <Eyebrow light>
                {typeName} in {area}
              </Eyebrow>
              <h2 className="relative mt-5 font-display text-[36px] font-semibold leading-[1.08] sm:text-[52px]">
                Your skin, <span className="font-medium italic text-rd-blush">understood.</span>
              </h2>
              <p className="relative mt-5 max-w-md text-lg leading-relaxed text-white/75">
                Book a consultation at {s.name}. Bring the creams you use and any old prescriptions or reports.
              </p>
              <div className="relative mt-8 flex flex-wrap gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-rd-blush px-6 font-semibold text-rd-cocoa transition hover:-translate-y-0.5 hover:bg-white">
                  Book a consultation <ArrowRight aria-hidden className="size-4" />
                </a>
                {wa && (
                  <a href={wa} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">
                    <MessageCircle aria-hidden className="size-4" /> WhatsApp
                  </a>
                )}
              </div>
            </div>
            <div className="relative min-h-[360px] md:min-h-0">
              <Image src={stockPhoto(STOCK.band!, "band", s.designPhotos).src} alt="" fill sizes="(min-width:768px) 520px, 100vw" className="object-cover object-[50%_30%]" />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-rd-cocoa/40 via-transparent to-transparent md:bg-gradient-to-r" />
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------- First visit */}
        <section aria-labelledby="visit-title" className="px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1240px]">
            <SectionHead id="visit-title" eyebrow="Your first visit" title="What to" accent="expect" />
            <ol className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              <span aria-hidden className="rd-line cm-reveal absolute left-[12%] right-[12%] top-8 hidden h-px bg-rd-rose/40 lg:block" />
              {steps.map((st, i) => (
                <li key={st.title} className="cm-reveal relative text-center" style={{ ["--cm-delay" as string]: `${i * 110}ms` }}>
                  <span className="relative mx-auto flex size-16 items-center justify-center rounded-full bg-white font-display text-2xl font-semibold text-rd-rose-2 shadow-rd ring-1 ring-rd-line">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-rd-cocoa">{st.title}</h3>
                  <p className="mx-auto mt-2 max-w-[260px] text-[15px] leading-relaxed text-rd-muted">{st.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* --------------------------------------------------------- Timings */}
        {hasTimings && (
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 bg-white px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto grid max-w-[1240px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div className="cm-reveal cm-left">
                <Eyebrow>Timings</Eyebrow>
                <h2 id="timings-title" className="mt-4 font-display text-[34px] font-semibold leading-[1.1] tracking-tight text-rd-cocoa sm:text-[46px]">
                  Consultation <span className="font-medium italic text-rd-rose">hours</span>
                </h2>
                <div className="mt-6">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </div>
                {s.appointmentNote && <p className="mt-6 border-l-2 border-rd-rose pl-5 font-display text-xl italic leading-relaxed text-rd-cocoa">{s.appointmentNote}</p>}
                <div className="mt-8 flex flex-wrap gap-3">
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-3 rounded-full bg-rd-cocoa px-6 font-semibold text-white hover:bg-rd-rose-2">
                      <Phone aria-hidden className="size-5 text-rd-blush" /> <span className="tabular-nums">{formatPhone(phone)}</span>
                    </a>
                  )}
                  {s.emergencyPhone && (
                    <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-12 items-center gap-3 rounded-full bg-red-50 px-6 font-semibold text-red-700">
                      <Siren aria-hidden className="size-5" /> Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                    </a>
                  )}
                </div>
              </div>
              <div className="cm-reveal cm-right rounded-[28px] bg-rd-ivory p-3 ring-1 ring-rd-line sm:p-5">
                <div className="flex items-center justify-between border-b border-rd-line px-2 pb-4 pt-1">
                  <p className="font-display text-xl font-semibold text-rd-cocoa">This week</p>
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-rd-muted">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center font-display text-3xl font-semibold text-rd-rose-2">Open 24 hours, all 7 days</p>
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
          <section id="facilities" aria-labelledby="facilities-title" className="relative isolate scroll-mt-24 overflow-hidden bg-rd-cocoa px-4 py-20 text-white sm:px-6 sm:py-28">
            <svg aria-hidden viewBox="0 0 600 600" className="absolute -left-48 -top-48 -z-10 size-[560px] text-rd-rose/20">
              <circle cx="300" cy="300" r="280" fill="none" stroke="currentColor" />
              <circle cx="300" cy="300" r="220" fill="none" stroke="currentColor" strokeDasharray="2 8" />
            </svg>
            <div className="mx-auto max-w-[1240px]">
              <SectionHead
                id="facilities-title"
                light
                eyebrow="At the clinic"
                title={s.facilities.length && s.equipment.length ? "Facilities and" : s.facilities.length ? "Our" : "Our"}
                accent={s.facilities.length && s.equipment.length ? "equipment" : s.facilities.length ? "facilities" : "equipment"}
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li key={f.name} className="cm-reveal rounded-[24px] bg-white/[0.06] p-7 ring-1 ring-white/10 transition hover:bg-white/10" style={{ ["--cm-delay" as string]: `${(i % 4) * 80}ms` }}>
                        <span className="flex size-12 items-center justify-center rounded-full bg-rd-rose/20 text-rd-blush">
                          <Icon aria-hidden className="size-6" strokeWidth={1.5} />
                        </span>
                        <h3 className="mt-5 font-display text-xl font-semibold">{f.name}</h3>
                        {f.description && <p className="mt-2 text-[15px] leading-relaxed text-white/65">{f.description}</p>}
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal text-center", s.facilities.length > 0 && "mt-14")}>
                  {s.facilities.length > 0 && <p className="text-xs font-bold uppercase tracking-[0.24em] text-rd-gold">Equipment</p>}
                  <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="inline-flex items-center gap-2 rounded-full border border-rd-rose/40 px-4 py-2 text-sm font-medium text-white/90">
                        <Sparkles aria-hidden className="size-3.5 text-rd-gold" /> {e.name}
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
            <div className="mx-auto max-w-[1240px]">
              <SectionHead
                id="trust-title"
                eyebrow={s.awards.length && insurance ? "Registration and insurance" : s.awards.length ? "Registration" : "Insurance"}
                title={s.awards.length ? "Registered and" : "Insurance and"}
                accent={s.awards.length ? "accredited" : "cashless care"}
              />
              {s.awards.length > 0 && (
                <ul className="flex flex-wrap justify-center gap-6">
                  {s.awards.map((a, i) => (
                    <li key={`${a.title}-${i}`} className="cm-reveal cm-zoom flex w-64 flex-col items-center rounded-[24px] bg-white p-7 text-center shadow-rd ring-1 ring-rd-line" style={{ ["--cm-delay" as string]: `${i * 100}ms` }}>
                      <span className="flex size-16 items-center justify-center rounded-full bg-rd-rose-soft text-rd-rose-2">
                        <Award aria-hidden className="size-8" strokeWidth={1.4} />
                      </span>
                      <p className="mt-4 font-display text-lg font-semibold leading-snug text-rd-cocoa">{a.title}</p>
                      {(a.awardingBody || a.year) && <p className="mt-1 text-sm text-rd-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</p>}
                    </li>
                  ))}
                </ul>
              )}
              {insurance && (
                <div className={cn("cm-reveal mx-auto max-w-3xl text-center", s.awards.length > 0 && "mt-14")}>
                  {insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-rd-rose-soft px-4 py-2 font-semibold text-rd-rose-2">
                      <ShieldCheck aria-hidden className="size-5" /> Cashless treatment available
                    </p>
                  )}
                  {insurance.providers.length > 0 && (
                    <>
                      <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-rd-muted">Insurers and TPAs we work with</p>
                      <p className="mt-3 font-display text-lg leading-relaxed text-rd-cocoa">{insurance.providers.join("  ·  ")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className={cn("scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28", s.awards.length > 0 || insurance ? "bg-white" : "")}>
            <div className="mx-auto max-w-[1240px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title="Inside the" accent="clinic" />
              <div className="cm-reveal [&_button]:!rounded-[22px]">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="scroll-mt-20 bg-rd-sand px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
            <div className="cm-reveal cm-left">
              <Eyebrow>Appointments</Eyebrow>
              <h2 id="appointment-title" className="mt-4 font-display text-[34px] font-semibold leading-[1.1] tracking-tight text-rd-cocoa sm:text-[46px]">
                Book a <span className="font-medium italic text-rd-rose">consultation</span>
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-rd-muted">Send a request and the clinic will call you back to confirm a time. For anything urgent, please call.</p>
              <ul className="mt-8 space-y-4">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="group flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-full bg-white text-rd-rose-2 ring-1 ring-rd-line transition group-hover:bg-rd-cocoa group-hover:text-rd-blush">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="text-lg font-semibold tabular-nums text-rd-cocoa">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="group flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-full bg-white text-rd-rose-2 ring-1 ring-rd-line transition group-hover:bg-rd-cocoa group-hover:text-rd-blush">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      <span className="text-lg font-semibold text-rd-cocoa">WhatsApp the clinic</span>
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="group flex items-center gap-4">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-rd-rose-2 ring-1 ring-rd-line transition group-hover:bg-rd-cocoa group-hover:text-rd-blush">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="break-all text-lg font-semibold text-rd-cocoa">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right rounded-[28px] bg-white p-5 shadow-rd-lg ring-1 ring-rd-line sm:p-9">
              <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1240px]">
            <SectionHead id="contact-title" eyebrow="Location" title="Visit" accent="us" />
            <div className="grid overflow-hidden rounded-[30px] bg-white shadow-rd ring-1 ring-rd-line lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 p-7 sm:p-10">
                <p className="font-display text-2xl font-semibold text-rd-cocoa">{s.name}</p>
                <address className="flex gap-3 not-italic text-rd-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-rd-rose-2" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-rd-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-rd-rose-2" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-rd-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-rd-rose-2" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-rd-cocoa px-5 text-sm font-semibold text-white hover:bg-rd-rose-2">
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-rd-cocoa ring-1 ring-rd-line hover:ring-rd-rose">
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
            <SectionHead id="faq-title" eyebrow="Quick facts" title="Good to" accent="know" />
            <div className="cm-reveal [&_dd]:!text-rd-muted [&_dl>div]:!rounded-[20px] [&_dl>div]:!bg-rd-ivory [&_dl>div]:!shadow-none [&_dl>div]:!ring-rd-line [&_dt]:!font-display [&_dt]:!text-lg [&_dt]:!text-rd-cocoa">{seo.quickFacts}</div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="bg-rd-cocoa px-4 text-white sm:px-6">
        <div className="mx-auto max-w-[1240px]">
          <div className="flex flex-col items-center gap-5 border-b border-white/10 py-16 text-center">
            <Sparkles aria-hidden className="size-6 text-rd-gold" strokeWidth={1.5} />
            <p className="max-w-2xl font-display text-3xl font-semibold leading-tight sm:text-[44px]">
              Skin, hair and nail care in <span className="font-medium italic text-rd-blush">{area}</span>
            </p>
            <a href="#appointment" className="mt-2 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-rd-blush px-7 font-semibold text-rd-cocoa transition hover:-translate-y-0.5 hover:bg-white">
              <CalendarCheck aria-hidden className="size-5" /> Book a consultation
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-full object-cover ring-1 ring-rd-rose/50" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-full bg-white/10 font-display text-lg text-rd-blush">{initials(s.name)}</span>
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
                      <a href={href} target="_blank" rel="noopener me" className="inline-flex items-center gap-1 rounded-full border border-rd-rose/40 px-3 py-1.5 text-sm text-white/85 transition hover:border-rd-blush hover:text-rd-blush">
                        {LINK_LABELS[key] ?? key}
                        <ArrowUpRight aria-hidden className="size-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <nav aria-label="Footer">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-rd-gold">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/75 transition hover:text-rd-blush">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/75 transition hover:text-rd-blush">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-rd-gold">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-rd-blush" />
                    <a href={`tel:+${p}`} className="hover:text-rd-blush">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-rd-blush" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-rd-blush">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-rd-blush" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-rd-gold">Consultation hours</p>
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
          className="fixed inset-x-0 bottom-0 z-40 border-t border-rd-rose/30 bg-rd-cocoa/95 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-full sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-2">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold text-white">
                  <Phone aria-hidden className="size-5 text-rd-blush" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold text-white">
                  <MessageCircle aria-hidden className="size-5 text-rd-blush" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-rd-blush text-xs font-bold text-rd-cocoa">
                <CalendarCheck aria-hidden className="size-5" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
