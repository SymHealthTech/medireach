import { SITE_STOCK, pickAboutPhoto, stockHero, stockPhoto } from "@/templates/design-photos";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarCheck,
  Candy,
  Car,
  Clock,
  Heart,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  ShieldCheck,
  Siren,
  Smile,
  Sparkles,
  Stethoscope,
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
import { BlobSlides, GuideStack } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Dental clinic design 3 — "Sorbet" (clinic slot t10; Design 3 in the Dental
 * clinic picker). Playful and made for families with children: pastel
 * lilac, peach, lemon, mint and sky on cream with deep plum text; photos in
 * blob shapes that slowly change, sticker labels, wavy edges and chunky
 * rounded shapes; the key word of each heading on a lemon sticker.
 *
 * Hero: name, tagline and buttons beside a morphing blob of the clinic's
 * photos with stickers for years and dentists, then hours, dentists and
 * location as pastel tiles in the first screen; about with figure bubbles;
 * treatments as pastel groups that open (native details, so everything is
 * in the page); treatment guides (the clinic's own treatment photos with a
 * name and a few paragraphs, lib/procedures.ts) as big cards that stack up
 * as you scroll, with a reader; dentists on pastel cards; habits at home
 * for the whole family; facilities as stickers; the first visit in four
 * tilted cards; timings with a toothache note; registration and insurance;
 * gallery; appointment on lilac; map; quick facts; plum footer with a wavy
 * edge and the clinic login.
 *
 * Every section hides itself when empty. Presentation only: H1, intro, quick
 * facts and JSON-LD come from SiteView. NMC: no ratings, reviews,
 * testimonials, before/after photos or outcome claims. Shared parts (open
 * badge, week table, form, back to top) come from Bright Care, re-coloured
 * by `.sb-theme`.
 */

const STOCK = SITE_STOCK["sorbet"]!;

/** Pastel blocks, in turn. */
const SOFT = ["bg-sb-peach-soft", "bg-sb-mint-soft", "bg-sb-sky-soft", "bg-sb-lemon-soft", "bg-sb-lilac-soft"];
const BOLD = ["bg-sb-peach", "bg-sb-mint", "bg-sb-sky", "bg-sb-lemon", "bg-sb-lilac"];
const TILT = ["-1.5deg", "1.2deg", "-0.8deg", "1.6deg"];

/** A wavy edge between sections (fill = the next section's colour). */
function Wave({ className, flip }: { className?: string; flip?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className={cn("block h-[34px] w-full sm:h-[52px]", flip && "rotate-180", className)}>
      <path d="M0 30 C 120 0 240 0 360 30 S 600 60 720 30 S 960 0 1080 30 S 1320 60 1440 30 V60 H0 Z" fill="currentColor" />
    </svg>
  );
}

function Sticker({ children, className, tilt = "-6deg" }: { children: React.ReactNode; className?: string; tilt?: string }) {
  return (
    <p
      className={cn("sb-wiggle inline-flex items-center gap-2 rounded-full bg-sb-lemon px-4 py-1.5 text-[13px] font-extrabold text-sb-plum shadow-[0_3px_0_rgb(43_34_81/0.15)]", className)}
      style={{ ["--sb-tilt" as string]: tilt }}
    >
      <Smile aria-hidden className="size-4" strokeWidth={2.4} />
      {children}
    </p>
  );
}

function SectionHead({ sticker, title, word, after, intro, id, light, tone = "bg-sb-lemon" }: { sticker: string; title: string; word?: string; after?: string; intro?: string; id: string; light?: boolean; tone?: string }) {
  return (
    <div className="cm-reveal mx-auto mb-12 max-w-2xl text-center">
      <Sticker className={tone} tilt="-3deg">
        {sticker}
      </Sticker>
      <h2 id={id} className={cn("mt-6 text-[34px] font-extrabold leading-[1.12] tracking-[-0.025em] sm:text-[48px]", light ? "text-white" : "text-sb-plum")}>
        {title}
        {word && (
          <>
            {" "}
            <span className="sb-word text-sb-plum">{word}</span>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {intro && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/75" : "text-sb-muted")}>{intro}</p>}
    </div>
  );
}

function DoctorCard({ d, i }: { d: PublicSiteDoctor; i: number }) {
  return (
    <li className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 3) * 110}ms` }}>
      <article className={cn("sb-card flex h-full flex-col items-center rounded-[36px] px-6 pb-7 pt-8 text-center", SOFT[i % SOFT.length])}>
        <div className="relative size-52">
          <span aria-hidden className={cn("sb-blob-2 absolute -inset-2 opacity-70", BOLD[(i + 2) % BOLD.length])} />
          <div className="sb-blob absolute inset-0 overflow-hidden bg-white">
            {d.photo ? (
              <Image src={d.photo.url} alt={d.photo.alt} fill sizes="208px" className="object-cover object-top" />
            ) : (
              <span aria-hidden className="flex size-full items-center justify-center text-5xl font-extrabold text-sb-violet">
                {initials(d.name)}
              </span>
            )}
          </div>
          {d.role && (
            <span className="sb-sticker absolute -right-2 top-2 rounded-full bg-sb-plum px-3 py-1 text-xs font-extrabold text-white shadow-sb" style={{ ["--sb-tilt" as string]: "8deg" }}>
              {d.role}
            </span>
          )}
        </div>
        <h3 className="mt-6 text-2xl font-extrabold tracking-tight text-sb-plum">{d.name}</h3>
        {d.specialty && <p className="mt-1 font-bold text-sb-violet">{d.specialty}</p>}
        {d.qualifications && <p className="mt-3 flex-1 text-sm leading-relaxed text-sb-text/70">{d.qualifications}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full bg-white px-4 py-2.5 shadow-[0_3px_0_rgb(43_34_81/0.08)]">
            <BookDoctor name={d.name} className="!text-sb-plum hover:!text-sb-violet" />
          </span>
          {d.url && (
            <a
              href={d.url}
              {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
              className="inline-flex items-center gap-1 rounded-full bg-white/60 px-4 py-2.5 text-sm font-bold text-sb-plum hover:bg-white"
            >
              Profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

export default function ClinicSorbet({ site: s, seo }: SiteTemplateProps) {
  const typeName = s.category?.name ?? "Dental Clinic";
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
  const chips = s.services.map((x) => x.name).slice(0, 3);
  const slides = [...(s.coverPhoto ? [{ src: s.coverPhoto.url, alt: s.coverPhoto.alt }] : []), ...stockHero(STOCK.hero, s.designPhotos)].slice(0, 4);
  const aboutPhoto = pickAboutPhoto("about", s.designPhotos, s.gallery[0], STOCK.about!);
  const withPhotos = s.doctors.filter((d) => d.photo).slice(0, 3);
  const insurance = s.insurance && (s.insurance.cashless || s.insurance.providers.length > 0) ? s.insurance : undefined;

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(s.hiddenSections);
  const nav: NavLink[] = visibleLinks(s.hiddenSections, [
    { label: "About", href: "#about" },
    ...(groups.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(s.procedures.length ? [{ label: "Guides", href: "#guides" }] : []),
    ...(s.doctors.length ? [{ label: s.doctors.length === 1 ? "Dentist" : "Dentists", href: "#doctors" }] : []),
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
    ...(years ? [{ value: years, suffix: "+", label: "Years of smiles" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Dentist" : "Dentists" }] : []),
    ...(s.services.length ? [{ value: s.services.length, suffix: "", label: "Treatments" }] : []),
  ];
  const habits = [
    { icon: Sparkles, title: "Brush twice a day", text: "Morning and night, for two minutes. Parents brush for little ones until they can do it well themselves, usually around age 7 or 8." },
    { icon: Smile, title: "The right amount of toothpaste", text: "A smear of fluoride toothpaste for children under 3, and a pea-sized amount from 3 to 6." },
    { icon: Candy, title: "Sweets with meals", text: "Sweets, biscuits and juice do less harm at mealtimes than as snacks through the day." },
    { icon: Heart, title: "Check-ups for everyone", text: "Every six months, or as often as your dentist suggests, from the first tooth onwards." },
  ];
  const steps = [
    { title: "Say hello", text: "Call, WhatsApp or send the form; the clinic confirms a time that suits your family." },
    { title: "Meet the chair", text: "Children can sit in the chair, count their teeth with the dentist and ask questions first." },
    { title: "A gentle check", text: "Teeth and gums are checked, with X-rays only when they are needed." },
    { title: "A plan you understand", text: "What needs doing, how many visits and the cost of each step, explained before anything starts." },
  ];

  return (
    <div id="top" className="sb-theme overflow-x-clip bg-sb-cream font-sans text-sb-text">
      <RevealObserver rootId="top" />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate overflow-hidden pb-10 pt-6 sm:pt-10 lg:flex lg:min-h-[min(880px,calc(100svh-112px))] lg:flex-col lg:justify-center short:pt-3">
          <span aria-hidden className="sb-blob-2 absolute -left-28 top-10 -z-10 size-72 bg-sb-mint-soft" />
          <span aria-hidden className="sb-blob absolute -right-20 bottom-24 -z-10 hidden size-64 bg-sb-peach-soft md:block" />
          <div className="mx-auto grid w-full max-w-[1240px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
            <div className="min-w-0">
              <div className="cm-rise">
                <Sticker tilt="-4deg">
                  {typeName} · {area}
                </Sticker>
              </div>
              <div
                className="cm-rise mt-6 short:mt-3 [&_h1]:!font-sans [&_h1]:!text-[44px] [&_h1]:!font-extrabold [&_h1]:!leading-[1.02] [&_h1]:!tracking-[-0.035em] [&_h1]:!text-sb-plum sm:[&_h1]:!text-[60px] lg:[&_h1]:!text-[70px] short:[&_h1]:!text-[54px] [&_p]:!mt-3 [&_p]:!text-[15px] [&_p]:!font-bold [&_p]:!text-sb-muted [&_svg]:!text-sb-violet"
                style={{ ["--cm-delay" as string]: "100ms" }}
              >
                {seo.heading}
              </div>
              {s.tagline && (
                <p className="cm-rise mt-5 max-w-xl text-xl font-semibold leading-snug text-sb-plum/80 sm:text-[23px] short:mt-3" style={{ ["--cm-delay" as string]: "180ms" }}>
                  {s.tagline}
                </p>
              )}
              <div id="hero-actions" className="cm-rise mt-8 grid max-w-md grid-cols-2 gap-3 sm:flex sm:max-w-none short:mt-5" style={{ ["--cm-delay" as string]: "260ms" }}>
                <a
                  href="#appointment"
                  className="col-span-2 inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-sb-plum px-7 font-bold text-white shadow-[0_5px_0_rgb(43_34_81/0.25)] transition hover:-translate-y-0.5 hover:bg-sb-violet"
                >
                  <CalendarCheck aria-hidden className="size-5" strokeWidth={2.2} /> Book a visit
                </a>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener"
                    className={cn(
                      "inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-white px-6 font-bold text-sb-plum shadow-[0_5px_0_rgb(43_34_81/0.1)] ring-1 ring-sb-line transition hover:-translate-y-0.5",
                      !phone && "col-span-2",
                    )}
                  >
                    <MessageCircle aria-hidden className="size-5 text-sb-violet" strokeWidth={2.2} /> WhatsApp
                  </a>
                )}
                {phone && (
                  <a
                    href={`tel:+${phone}`}
                    className={cn("inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-white px-6 font-bold text-sb-plum ring-1 ring-sb-line sm:hidden", !wa && "col-span-2")}
                  >
                    <Phone aria-hidden className="size-5 text-sb-violet" strokeWidth={2.2} /> Call
                  </a>
                )}
              </div>
              {chips.length > 0 && (
                <ul className="cm-rise mt-6 hidden flex-wrap gap-2 sm:flex short:hidden" style={{ ["--cm-delay" as string]: "320ms" }}>
                  {chips.map((c, i) => (
                    <li key={c}>
                      <a href={shown("treatments") ? "#treatments" : undefined} className={cn("block rounded-full px-4 py-1.5 text-sm font-bold text-sb-plum transition hover:-translate-y-0.5", SOFT[i % SOFT.length])}>
                        {c}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* The blob of photos with its stickers. */}
            <div className="cm-rise relative mx-auto w-full max-w-[360px] sm:max-w-[460px] lg:max-w-[520px] short:max-w-[340px]" style={{ ["--cm-delay" as string]: "200ms" }}>
              <div className="relative aspect-square">
                <span aria-hidden className="sb-blob-2 absolute -inset-4 bg-sb-lilac opacity-90 sm:-inset-6" />
                <svg aria-hidden viewBox="0 0 200 200" className="sb-spin absolute -inset-10 hidden size-[calc(100%+80px)] text-sb-plum/15 sm:block">
                  <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="1 7" strokeLinecap="round" />
                </svg>
                <BlobSlides slides={slides} />
                {years && (
                  <span className="sb-sticker absolute -left-4 top-6 z-10 flex size-24 flex-col items-center justify-center rounded-full bg-sb-lemon text-center text-sb-plum shadow-sb sm:-left-8 sm:size-28" style={{ ["--sb-tilt" as string]: "-10deg" }}>
                    <span className="text-3xl font-extrabold leading-none sm:text-4xl">{years}+</span>
                    <span className="mt-0.5 text-[11px] font-extrabold uppercase tracking-wide">years</span>
                  </span>
                )}
                {shown("doctors") && s.doctors.length > 0 && (
                  <a
                    href="#doctors"
                    className="sb-sticker absolute -right-2 bottom-10 z-10 flex items-center gap-2 rounded-full bg-white py-2 pl-2 pr-4 text-sm font-extrabold text-sb-plum shadow-sb-lg sm:-right-8"
                    style={{ ["--sb-tilt" as string]: "6deg", animationDelay: "-2s" }}
                  >
                    {withPhotos.length > 0 ? (
                      <span className="flex -space-x-2">
                        {withPhotos.map((d) => (
                          <Image key={d.name} src={d.photo!.url} alt="" width={32} height={32} className="size-8 rounded-full object-cover object-top ring-2 ring-white" />
                        ))}
                      </span>
                    ) : (
                      <Stethoscope aria-hidden className="size-5 text-sb-violet" />
                    )}
                    {s.doctors.length === 1 ? s.doctors[0]!.name : `${s.doctors.length} dentists`}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Hours, dentists and location: pastel tiles in the first screen. */}
          <ul className="cm-rise mx-auto mt-12 grid w-full max-w-[1240px] gap-3 px-4 sm:grid-cols-3 sm:px-6 short:mt-6" style={{ ["--cm-delay" as string]: "400ms" }}>
            <li className="rounded-[26px] bg-sb-peach-soft p-5">
              <p className="flex items-center gap-2 text-sm font-extrabold text-sb-plum/70">
                <span className="flex size-8 items-center justify-center rounded-full bg-sb-peach text-sb-plum">
                  <Clock aria-hidden className="size-4" strokeWidth={2.2} />
                </span>
                Hours
              </p>
              <p className="mt-2 text-[16px] font-extrabold leading-snug text-sb-plum">
                {s.is24x7 ? "Open 24 hours, all 7 days" : hourLines[0] ? `${hourLines[0].days} · ${hourLines[0].hours}` : "Please call for timings"}
              </p>
              {hasTimings && (
                <span className="mt-2 block [&>span]:!px-2.5 [&>span]:!py-1 [&>span]:!text-xs">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </span>
              )}
            </li>
            {shown("doctors") && s.doctors.length > 0 && (
              <li>
                <a href="#doctors" className="block h-full rounded-[26px] bg-sb-mint-soft p-5 transition hover:-translate-y-0.5">
                  <p className="flex items-center gap-2 text-sm font-extrabold text-sb-plum/70">
                    <span className="flex size-8 items-center justify-center rounded-full bg-sb-mint text-sb-plum">
                      <Stethoscope aria-hidden className="size-4" strokeWidth={2.2} />
                    </span>
                    {s.doctors.length === 1 ? "Your dentist" : "Our dentists"}
                  </p>
                  <p className="mt-2 text-[16px] font-extrabold leading-snug text-sb-plum">
                    {s.doctors.map((d) => d.name).join(" & ")} <ArrowRight aria-hidden className="inline size-4" />
                  </p>
                </a>
              </li>
            )}
            <li>
              <a href={s.directionsUrl} target="_blank" rel="noopener" className="block h-full rounded-[26px] bg-sb-sky-soft p-5 transition hover:-translate-y-0.5">
                <p className="flex items-center gap-2 text-sm font-extrabold text-sb-plum/70">
                  <span className="flex size-8 items-center justify-center rounded-full bg-sb-sky text-sb-plum">
                    <MapPin aria-hidden className="size-4" strokeWidth={2.2} />
                  </span>
                  Find us
                </p>
                <p className="mt-2 text-[16px] font-extrabold leading-snug text-sb-plum">
                  {area}, {city} <ArrowUpRight aria-hidden className="inline size-4" />
                </p>
                {s.address.landmark && <p className="mt-1 line-clamp-2 text-xs font-semibold text-sb-plum/60">{s.address.landmark}</p>}
              </a>
            </li>
          </ul>
        </section>

        {/* ----------------------------------------------------------- About */}
        <Wave className="text-sb-lilac-soft" />
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 bg-sb-lilac-soft px-4 pb-20 pt-14 sm:px-6 sm:pb-28 sm:pt-20">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
            <div className="cm-reveal cm-left relative mx-auto w-full max-w-[440px]">
              <span aria-hidden className="sb-blob absolute -inset-3 bg-sb-peach" />
              <div className="sb-blob-2 relative aspect-square overflow-hidden bg-white">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 440px, 85vw" className="object-cover" />
              </div>
              {s.logo && (
                <span className="sb-sticker absolute -bottom-4 -right-2 flex size-28 items-center justify-center rounded-[30px] bg-white p-2 shadow-sb-lg sm:-right-6" style={{ ["--sb-tilt" as string]: "8deg" }}>
                  <Image src={s.logo.url} alt={s.logo.alt} width={120} height={120} className="size-full rounded-[22px] object-cover" />
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="cm-reveal">
                <Sticker className="bg-sb-mint" tilt="3deg">
                  About us
                </Sticker>
                <h2 id="about-title" className="mt-6 text-[34px] font-extrabold leading-[1.12] tracking-[-0.025em] text-sb-plum sm:text-[48px]">
                  {s.yearStarted ? (
                    <>
                      Happy teeth in {area} <span className="sb-word">since {s.yearStarted}</span>
                    </>
                  ) : (
                    <>
                      Say hello to <span className="sb-word">{s.name}</span>
                    </>
                  )}
                </h2>
              </div>
              <div className="cm-reveal mt-8 space-y-4 text-[17px] leading-relaxed text-sb-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="text-xl font-bold leading-relaxed text-sb-plum">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              {figures.length > 0 && (
                <ul className="cm-reveal mt-9 flex flex-wrap gap-3" style={{ ["--cm-delay" as string]: "200ms" }}>
                  {figures.map((f, i) => (
                    <li key={f.label} className={cn("sb-wiggle flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 shadow-[0_3px_0_rgb(43_34_81/0.08)]")} style={{ ["--sb-tilt" as string]: TILT[i % TILT.length] }}>
                      <span className={cn("flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-lg font-extrabold text-sb-plum", BOLD[i % BOLD.length])}>
                        <CountUp value={f.value} suffix={f.suffix} />
                      </span>
                      <span className="text-sm font-extrabold text-sb-plum">{f.label}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="cm-reveal mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-sb-muted" style={{ ["--cm-delay" as string]: "260ms" }}>
                {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && (
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck aria-hidden className="size-4 text-sb-violet" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
        )}
        <Wave className="text-sb-lilac-soft" flip />

        {/* ------------------------------------------------------ Treatments */}
        {shown("treatments") && groups.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[980px]">
              <SectionHead
                id="treatments-title"
                sticker="Treatments"
                tone="bg-sb-peach"
                title="Care for"
                word="every smile"
                intro={`From a first check-up to braces, here is what ${s.name} looks after. Open a group to see its treatments.`}
              />
              <ul className="space-y-4">
                {groups.map((g, gi) => (
                  <li key={g.group} className="cm-reveal" style={{ ["--cm-delay" as string]: `${Math.min(gi, 5) * 70}ms` }}>
                    <details className={cn("sb-acc group overflow-hidden rounded-[30px]", SOFT[gi % SOFT.length])} open={gi === 0}>
                      <summary className="flex cursor-pointer items-center gap-4 p-5 sm:p-6">
                        <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-[16px] text-sb-plum", BOLD[gi % BOLD.length])}>
                          {(() => {
                            const Icon = SERVICE_ICONS[g.items[0]!.icon];
                            return <Icon aria-hidden className="size-6" strokeWidth={2} />;
                          })()}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xl font-extrabold tracking-tight text-sb-plum sm:text-2xl">{g.group}</span>
                          <span className="mt-0.5 block text-sm font-bold text-sb-plum/60">
                            {g.items.length} {g.items.length === 1 ? "treatment" : "treatments"}
                          </span>
                        </span>
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-sb-plum shadow-[0_3px_0_rgb(43_34_81/0.08)]">
                          <Plus aria-hidden className="sb-plus size-5" strokeWidth={2.6} />
                        </span>
                      </summary>
                      <ul className="grid gap-3 px-3 pb-3 sm:grid-cols-2 sm:px-4 sm:pb-4">
                        {g.items.map((it) => (
                          <li key={it.name} className="rounded-[22px] bg-white p-5">
                            <p className="font-extrabold leading-snug text-sb-plum">{it.name}</p>
                            {it.text && <p className="mt-1.5 text-[15px] leading-relaxed text-sb-text/70">{it.text}</p>}
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ------------------------------------------------ Treatment guides */}
        {shown("guides") && s.procedures.length > 0 && (
          <section id="guides" aria-labelledby="guides-title" className="scroll-mt-24 px-4 pb-20 pt-8 sm:px-6 sm:pb-28">
            <div className="mx-auto max-w-[1100px]">
              <SectionHead
                id="guides-title"
                sticker="Guides for parents"
                tone="bg-sb-mint"
                title="Good to know"
                word="before you come"
                intro="Short guides from the clinic: what happens at each visit, how long it takes and how to help your child feel at ease."
              />
              <GuideStack items={s.procedures} clinic={s.name} />
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead id="doctors-title" sticker={s.doctors.length === 1 ? "Your dentist" : "Our dentists"} tone="bg-sb-sky" title="Say hello to" word={s.doctors.length === 1 ? "your dentist" : "your dentists"} />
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

        {/* ------------------------------------------------- Habits at home */}
        <section aria-labelledby="habits-title" className="px-4 pb-20 sm:px-6 sm:pb-24">
          <div className="mx-auto grid max-w-[1200px] overflow-hidden rounded-[40px] bg-sb-plum text-white lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="relative min-h-[280px]">
              <Image src={stockPhoto(STOCK.band!, "band", s.designPhotos).src} alt="" fill sizes="(min-width:1024px) 500px, 100vw" className="object-cover" />
            </div>
            <div className="p-7 sm:p-10 lg:p-12">
              <Sticker className="bg-sb-peach" tilt="-3deg">
                At home
              </Sticker>
              <h2 id="habits-title" className="mt-5 text-[30px] font-extrabold leading-tight tracking-tight sm:text-[38px]">
                Habits for the <span className="sb-word">whole family</span>
              </h2>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                {habits.map((h, i) => (
                  <li key={h.title} className="sb-wiggle rounded-[24px] bg-white/[0.08] p-5 ring-1 ring-white/10" style={{ ["--sb-tilt" as string]: TILT[i % TILT.length] }}>
                    <span className={cn("flex size-10 items-center justify-center rounded-full text-sb-plum", BOLD[i % BOLD.length])}>
                      <h.icon aria-hidden className="size-5" strokeWidth={2.2} />
                    </span>
                    <p className="mt-3 font-extrabold">{h.title}</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-white/70">{h.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Facilities */}
        {shown("facilities") && ((s.facilities.length > 0 || s.equipment.length > 0)) && (
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-24">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="facilities-title"
                sticker="At the clinic"
                tone="bg-sb-lemon"
                title={s.facilities.length && s.equipment.length ? "Comfy, clean and" : "Our"}
                word={s.facilities.length && s.equipment.length ? "well equipped" : s.facilities.length ? "facilities" : "equipment"}
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li
                        key={f.name}
                        className={cn("cm-reveal sb-wiggle rounded-[30px] p-7", SOFT[i % SOFT.length])}
                        style={{ ["--cm-delay" as string]: `${(i % 4) * 80}ms`, ["--sb-tilt" as string]: TILT[i % TILT.length] }}
                      >
                        <span className={cn("flex size-12 items-center justify-center rounded-[16px] text-sb-plum", BOLD[i % BOLD.length])}>
                          <Icon aria-hidden className="size-6" strokeWidth={2} />
                        </span>
                        <h3 className="mt-5 text-lg font-extrabold text-sb-plum">{f.name}</h3>
                        {f.description && <p className="mt-2 text-[15px] leading-relaxed text-sb-text/70">{f.description}</p>}
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal text-center", s.facilities.length > 0 && "mt-12")}>
                  {s.facilities.length > 0 && <p className="text-sm font-extrabold text-sb-violet">Equipment at the clinic</p>}
                  <ul className="mt-4 flex flex-wrap justify-center gap-2.5">
                    {s.equipment.map((e, i) => (
                      <li key={e.name} className="sb-wiggle rounded-full bg-white px-4 py-2 text-sm font-bold text-sb-plum shadow-[0_3px_0_rgb(43_34_81/0.08)]" style={{ ["--sb-tilt" as string]: i % 2 ? "1.5deg" : "-1.5deg" }}>
                        {e.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ First visit */}
        <Wave className="text-sb-mint-soft" />
        <section aria-labelledby="visit-title" className="bg-sb-mint-soft px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead id="visit-title" sticker="Your first visit" tone="bg-sb-lemon" title="Four easy" word="steps" intro="Especially for children: no rush, and nothing is done until everyone is ready." />
            <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((st, i) => (
                <li key={st.title} className="cm-reveal" style={{ ["--cm-delay" as string]: `${i * 120}ms` }}>
                  <div className="sb-wiggle h-full rounded-[30px] bg-white p-7 shadow-sb" style={{ ["--sb-tilt" as string]: TILT[i % TILT.length] }}>
                    <span className={cn("flex size-14 items-center justify-center rounded-full text-2xl font-extrabold text-sb-plum", BOLD[i % BOLD.length])}>{i + 1}</span>
                    <h3 className="mt-5 text-xl font-extrabold text-sb-plum">{st.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-sb-text/70">{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <Wave className="text-sb-mint-soft" flip />

        {/* --------------------------------------------------------- Timings */}
        {hasTimings && (
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div className="cm-reveal cm-left">
                <Sticker className="bg-sb-sky" tilt="-3deg">
                  Timings
                </Sticker>
                <h2 id="timings-title" className="mt-6 text-[34px] font-extrabold leading-[1.12] tracking-[-0.025em] text-sb-plum sm:text-[48px]">
                  When we&apos;re <span className="sb-word">open</span>
                </h2>
                <div className="mt-8">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </div>
                {s.appointmentNote && <p className="mt-6 rounded-[24px] bg-sb-lemon-soft p-5 text-[17px] font-bold leading-relaxed text-sb-plum">{s.appointmentNote}</p>}
                <div className="mt-5 flex gap-4 rounded-[24px] bg-sb-peach-soft p-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sb-peach text-sb-plum">
                    <Siren aria-hidden className="size-5" strokeWidth={2.2} />
                  </span>
                  <div>
                    <p className="font-extrabold text-sb-plum">Toothache, or a tooth knocked out?</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-sb-text/75">
                      Call the clinic straight away. If an adult tooth is knocked out, hold it by the top, keep it in milk and come in quickly.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {phone && (
                        <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sb-plum px-5 text-sm font-bold text-white transition hover:bg-sb-violet">
                          <Phone aria-hidden className="size-4" /> Call the clinic
                        </a>
                      )}
                      {s.emergencyPhone && (
                        <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-sb-plum">
                          Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="cm-reveal cm-right rounded-[34px] bg-white p-3 shadow-sb sm:p-5">
                <div className="flex items-center justify-between border-b border-sb-line px-3 pb-4 pt-2">
                  <p className="text-xl font-extrabold text-sb-plum">This week</p>
                  <span className="rounded-full bg-sb-lilac-soft px-3 py-1 text-xs font-bold text-sb-plum/70">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center text-3xl font-extrabold text-sb-violet">Open 24 hours, all 7 days</p>
                ) : (
                  <div className="pt-2">
                    <WeekBoard timings={s.timings} />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------- Accreditations and insurance */}
        {(s.awards.length > 0 || insurance) && (
          <section aria-labelledby="trust-title" className="px-4 pb-20 sm:px-6 sm:pb-24">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="trust-title"
                sticker={s.awards.length && insurance ? "Registration and insurance" : s.awards.length ? "Registration" : "Insurance"}
                tone="bg-sb-mint"
                title={s.awards.length ? "Registered and" : "Insurance and"}
                word={s.awards.length ? "accredited" : "cashless care"}
              />
              {s.awards.length > 0 && (
                <ul className="flex flex-wrap justify-center gap-4">
                  {s.awards.map((a, i) => (
                    <li
                      key={`${a.title}-${i}`}
                      className={cn("cm-reveal flex max-w-sm items-center gap-4 rounded-[26px] py-4 pl-4 pr-6", SOFT[(i + 1) % SOFT.length])}
                      style={{ ["--cm-delay" as string]: `${i * 100}ms` }}
                    >
                      <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full text-sb-plum", BOLD[(i + 1) % BOLD.length])}>
                        <Award aria-hidden className="size-6" strokeWidth={2} />
                      </span>
                      <span>
                        <span className="block font-extrabold leading-snug text-sb-plum">{a.title}</span>
                        {(a.awardingBody || a.year) && <span className="mt-0.5 block text-sm font-semibold text-sb-plum/60">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {insurance && (
                <div className={cn("cm-reveal mx-auto max-w-3xl text-center", s.awards.length > 0 && "mt-12")}>
                  {insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-sb-mint-soft px-4 py-2 font-extrabold text-sb-plum">
                      <ShieldCheck aria-hidden className="size-5" /> Cashless treatment available
                    </p>
                  )}
                  {insurance.providers.length > 0 && (
                    <>
                      <p className="mt-5 text-sm font-bold text-sb-muted">Insurers and TPAs we work with</p>
                      <p className="mt-2 text-lg font-bold leading-relaxed text-sb-plum">{insurance.providers.join("  ·  ")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-24">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead id="gallery-title" sticker="Gallery" tone="bg-sb-peach" title="Take a" word="peek inside" />
              <div className="cm-reveal [&_button]:!rounded-[28px]">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="scroll-mt-20 px-4 pb-20 sm:px-6 sm:pb-24">
          <div className="relative isolate mx-auto grid max-w-[1200px] gap-10 overflow-hidden rounded-[44px] bg-sb-lilac p-5 sm:p-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-12 lg:p-14">
            <span aria-hidden className="sb-blob absolute -bottom-24 -left-16 -z-10 size-72 bg-sb-lemon/50" />
            <span aria-hidden className="sb-blob-2 absolute -right-10 -top-16 -z-10 size-56 bg-white/20" />
            <div className="cm-reveal cm-left px-2 pt-2 sm:px-0 sm:pt-0">
              <Sticker tilt="-4deg">Appointments</Sticker>
              <h2 id="appointment-title" className="mt-6 text-[34px] font-extrabold leading-[1.12] tracking-[-0.025em] text-white sm:text-[44px]">
                Book a <span className="sb-word">visit</span>
              </h2>
              <p className="mt-4 text-[17px] font-semibold leading-relaxed text-white/90">
                Send a request and the clinic will call you back to confirm a time. For toothache or anything urgent, please call.
              </p>
              <ul className="mt-8 space-y-3">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 font-extrabold text-sb-plum transition hover:-translate-y-0.5">
                      <span className="flex size-10 items-center justify-center rounded-full bg-sb-lemon">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 font-extrabold text-sb-plum transition hover:-translate-y-0.5">
                      <span className="flex size-10 items-center justify-center rounded-full bg-sb-mint">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      WhatsApp the clinic
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 font-extrabold text-sb-plum transition hover:-translate-y-0.5">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sb-peach">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 break-all">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right rounded-[32px] bg-white p-5 shadow-sb-lg sm:p-9">
              <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-24">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead id="contact-title" sticker="Location" tone="bg-sb-sky" title="Come and" word="see us" />
            <div className="grid overflow-hidden rounded-[40px] bg-white shadow-sb lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 p-7 sm:p-10">
                <p className="text-2xl font-extrabold tracking-tight text-sb-plum">{s.name}</p>
                <address className="flex gap-3 not-italic text-sb-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-sb-violet" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-sb-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-sb-violet" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-sb-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-sb-violet" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sb-plum px-5 text-sm font-bold text-white hover:bg-sb-violet">
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sb-lemon-soft px-5 text-sm font-bold text-sb-plum hover:bg-sb-lemon">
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
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-24">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" sticker="Quick facts" tone="bg-sb-mint" title="Good to" word="know" />
            <div className="cm-reveal [&_dd]:!text-sb-muted [&_dl>div]:!rounded-[26px] [&_dl>div]:!bg-white [&_dl>div]:!shadow-none [&_dl>div]:!ring-sb-line [&_dt]:!text-lg [&_dt]:!font-extrabold [&_dt]:!text-sb-plum">
              {seo.quickFacts}
            </div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <Wave className="text-sb-plum" />
      <footer className="bg-sb-plum px-4 text-white sm:px-6">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col items-center gap-6 border-b border-white/10 py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-sb-lemon text-sb-plum">
              <Smile aria-hidden className="size-7" strokeWidth={2.2} />
            </span>
            <p className="max-w-2xl text-[32px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[44px]">
              Big smiles start in <span className="text-sb-lemon">{area}</span>
            </p>
            <a href="#appointment" className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-sb-lemon px-7 font-bold text-sb-plum shadow-[0_5px_0_rgb(0_0_0/0.2)] transition hover:-translate-y-0.5 hover:bg-white">
              <CalendarCheck aria-hidden className="size-5" /> Book a visit
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-[16px] object-cover" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-[16px] bg-sb-lilac text-lg font-extrabold">{initials(s.name)}</span>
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
                        className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white/85 transition hover:bg-sb-lemon hover:text-sb-plum"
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
              <p className="text-sm font-extrabold text-sb-lemon">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/75 transition hover:text-sb-lemon">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/75 transition hover:text-sb-lemon">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-sm font-extrabold text-sb-lemon">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-sb-mint" />
                    <a href={`tel:+${p}`} className="hover:text-sb-lemon">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-sb-mint" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-sb-lemon">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-sb-mint" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-extrabold text-sb-lemon">Clinic hours</p>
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
          className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 rounded-full bg-sb-plum/95 p-1.5 shadow-sb-lg backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-[150%] sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-1.5">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <Phone aria-hidden className="size-4 text-sb-lemon" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <MessageCircle aria-hidden className="size-4 text-sb-mint" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-sb-lemon text-sm font-bold text-sb-plum">
                <CalendarCheck aria-hidden className="size-4" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
