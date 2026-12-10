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
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Siren,
  SmilePlus,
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
import { ToothSlides, TreatmentGuides, TreatmentTabs } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Dental clinic design 1 — "Pearl" (clinic slot t8; Design 1 in the Dental
 * clinic picker). Fresh and bright: pearl white, deep sea blue and aqua, with
 * a butter-yellow highlighter under one word of each heading, twinkling
 * sparkles and soft rounded corners.
 *
 * Hero: name, tagline, buttons and the clinic's hours, doctors and location
 * beside a large tooth-shaped photo frame whose photos rise in one after
 * another; about with figures; treatments with the clinic's groups as tabs;
 * treatment guides (the clinic's own treatment photos with a name and a few
 * paragraphs, lib/procedures.ts) as an accordion of photo panels with a
 * reader; dentists; "clean and safe" facilities and equipment on deep blue;
 * the first visit along a smile-shaped line, with tips for between visits;
 * timings with a toothache note; registration and insurance; gallery;
 * appointment; map; quick facts; deep blue footer with the clinic login.
 *
 * Every section hides itself when empty. Presentation only: H1, intro, quick
 * facts and JSON-LD come from SiteView. NMC: no ratings, reviews,
 * testimonials, before/after photos or outcome claims. Shared parts (open
 * badge, week table, form, back to top) come from Bright Care, re-coloured
 * by `.pl-theme`.
 */

const STOCK = SITE_STOCK["pearl"]!;

/** The tooth outline (objectBoundingBox units), used for the hero frame and the small marks. */
const TOOTH =
  "M0.5,0.1 C0.38,0.0 0.12,-0.01 0.05,0.16 C-0.02,0.33 0.04,0.5 0.1,0.62 C0.15,0.73 0.17,0.86 0.21,0.95 C0.24,1.01 0.31,1.01 0.33,0.94 C0.36,0.84 0.39,0.72 0.5,0.72 C0.61,0.72 0.64,0.84 0.67,0.94 C0.69,1.01 0.76,1.01 0.79,0.95 C0.83,0.86 0.85,0.73 0.9,0.62 C0.96,0.5 1.02,0.33 0.95,0.16 C0.88,-0.01 0.62,0.0 0.5,0.1 Z";

function Tooth({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="-0.04 -0.02 1.08 1.04" className={className}>
      <path d={TOOTH} fill="none" stroke="currentColor" strokeWidth="0.09" strokeLinejoin="round" />
    </svg>
  );
}

/** A four-point sparkle. */
function Sparkle({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg aria-hidden viewBox="-50 -50 100 100" className={className} style={style}>
      <path className="pl-twinkle" fill="currentColor" d="M0,-48 C6,-12 12,-6 48,0 C12,6 6,12 0,48 C-6,12 -12,6 -48,0 C-12,-6 -6,-12 0,-48 Z" />
    </svg>
  );
}

function Eyebrow({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-bold",
        light ? "bg-white/10 text-pl-butter ring-1 ring-white/15" : "bg-white text-pl-aqua-2 shadow-pl ring-1 ring-pl-line",
      )}
    >
      <Tooth className="size-4" />
      {children}
    </p>
  );
}

function SectionHead({
  eyebrow,
  title,
  mark,
  after,
  intro,
  id,
  light,
  center = true,
}: {
  eyebrow: string;
  title: string;
  /** The highlighted word(s), after the title. */
  mark?: string;
  /** Words after the highlight. */
  after?: string;
  intro?: string;
  id: string;
  light?: boolean;
  center?: boolean;
}) {
  return (
    <div className={cn("cm-reveal mb-12 max-w-2xl", center && "mx-auto text-center")}>
      <Eyebrow light={light}>{eyebrow}</Eyebrow>
      <h2 id={id} className={cn("mt-5 text-[34px] font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-[46px]", light ? "text-white" : "text-pl-ink")}>
        {title}
        {mark && (
          <>
            {" "}
            <span className={light ? "text-pl-butter" : "pl-mark"}>{mark}</span>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {intro && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/70" : "text-pl-muted")}>{intro}</p>}
    </div>
  );
}

function DoctorCard({ d, i }: { d: PublicSiteDoctor; i: number }) {
  return (
    <li className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 3) * 110}ms` }}>
      <article className="pl-card group flex h-full flex-col overflow-hidden rounded-[32px] bg-white p-3 shadow-pl ring-1 ring-pl-line">
        <div className="relative aspect-square overflow-hidden rounded-[24px] bg-pl-mint">
          {d.photo ? (
            <Image src={d.photo.url} alt={d.photo.alt} fill sizes="(min-width:1024px) 360px, (min-width:640px) 45vw, 90vw" className="object-cover object-top" />
          ) : (
            <span aria-hidden className="flex size-full items-center justify-center text-6xl font-extrabold text-pl-aqua-2">
              {initials(d.name)}
            </span>
          )}
          {d.role && <span className="absolute left-4 top-4 rounded-full bg-pl-butter px-3 py-1 text-xs font-extrabold text-pl-ink shadow-pl">{d.role}</span>}
        </div>
        <div className="flex flex-1 flex-col px-4 pb-4 pt-5">
          <h3 className="text-2xl font-extrabold tracking-tight text-pl-ink">{d.name}</h3>
          {d.specialty && <p className="mt-1 font-semibold text-pl-aqua-2">{d.specialty}</p>}
          {d.qualifications && <p className="mt-3 flex-1 text-sm leading-relaxed text-pl-muted">{d.qualifications}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="rounded-2xl bg-pl-foam px-4 py-2.5">
              <BookDoctor name={d.name} className="!text-pl-ink hover:!text-pl-aqua-2" />
            </span>
            {d.url && (
              <a
                href={d.url}
                {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
                className="inline-flex items-center gap-1 rounded-2xl px-4 py-2.5 text-sm font-bold text-pl-ink ring-1 ring-pl-line hover:ring-pl-aqua"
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

export default function ClinicPearl({ site: s, seo }: SiteTemplateProps) {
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
    ...(years ? [{ value: years, suffix: "+", label: "Years in practice" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Dentist" : "Dentists" }] : []),
    ...(s.services.length ? [{ value: s.services.length, suffix: "", label: "Treatments" }] : []),
  ];
  const steps = [
    { title: "Book a time", text: "Call, WhatsApp or send the form, and the clinic confirms a time that suits you." },
    { title: "A full check-up", text: "Teeth, gums and bite are examined, with X-rays only when they are needed." },
    { title: "Your plan, explained", text: "What needs doing first, how many visits it takes and the cost of each step, before anything starts." },
    { title: "Treatment and recall", text: "Treatment at a pace that suits you, then a reminder for your next check-up." },
  ];
  // The smile line through the four step numbers (viewBox 1000 × 120, numbers at 28 / 88 px).
  const stepTop = ["lg:mt-1", "lg:mt-16", "lg:mt-16", "lg:mt-1"];
  const tips = [
    { icon: Sparkles, title: "Brush twice a day", text: "Two minutes, morning and night, with a soft brush and a fluoride toothpaste." },
    { icon: SmilePlus, title: "Clean between teeth", text: "Floss or an interdental brush once a day, where a toothbrush cannot reach." },
    { icon: Candy, title: "Keep sweets to mealtimes", text: "Sugary snacks and drinks through the day give decay more chances to start." },
    { icon: CalendarCheck, title: "Regular check-ups", text: "Every six months, or as often as your dentist suggests, so small problems stay small." },
  ];

  return (
    <div id="top" className="pl-theme overflow-x-clip bg-pl-pearl font-sans text-pl-text">
      <RevealObserver rootId="top" />
      <svg aria-hidden width="0" height="0" className="absolute">
        <defs>
          <clipPath id="pl-tooth-clip" clipPathUnits="objectBoundingBox">
            <path d={TOOTH} />
          </clipPath>
        </defs>
      </svg>
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate overflow-hidden pb-16 pt-8 sm:pt-10 lg:flex lg:min-h-[min(860px,calc(100svh-110px))] lg:items-center lg:pb-14 short:pt-4">
          {/* A pale aqua smile arc behind everything. */}
          <svg aria-hidden viewBox="0 0 1000 400" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 -z-10 h-[46%] w-full text-pl-foam">
            <path d="M0,120 C250,400 750,400 1000,120 L1000,400 L0,400 Z" fill="currentColor" />
          </svg>
          <div className="mx-auto grid w-full max-w-[1240px] gap-x-12 gap-y-14 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-y-0">
            <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:self-end">
              <div className="cm-rise">
                <Eyebrow>
                  {typeName} · {area}
                  {s.yearStarted ? ` · Since ${s.yearStarted}` : ""}
                </Eyebrow>
              </div>
              <div
                className="cm-rise mt-6 short:mt-3 [&_h1]:!font-sans [&_h1]:!text-[42px] [&_h1]:!font-extrabold [&_h1]:!leading-[1.03] [&_h1]:!tracking-[-0.035em] [&_h1]:!text-pl-ink sm:[&_h1]:!text-[58px] lg:[&_h1]:!text-[66px] short:[&_h1]:!text-[52px] [&_p]:!mt-3 [&_p]:!text-[15px] [&_p]:!font-semibold [&_p]:!text-pl-muted [&_svg]:!text-pl-aqua"
                style={{ ["--cm-delay" as string]: "100ms" }}
              >
                {seo.heading}
              </div>
              {s.tagline && (
                <p className="cm-rise pl-rise mt-5 text-xl font-semibold text-pl-ink/80 sm:text-2xl short:mt-3" style={{ ["--cm-delay" as string]: "180ms" }}>
                  <span className="pl-mark">{s.tagline}</span>
                </p>
              )}
              <div
                id="hero-actions"
                className="cm-rise mt-8 grid max-w-md grid-cols-2 gap-3 sm:flex sm:max-w-none short:mt-5"
                style={{ ["--cm-delay" as string]: "260ms" }}
              >
                <a
                  href="#appointment"
                  className="col-span-2 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-pl-ink px-7 font-bold text-white shadow-[0_18px_34px_-16px_rgb(11_43_64/0.7)] transition hover:-translate-y-0.5 hover:bg-pl-aqua-2"
                >
                  <CalendarCheck aria-hidden className="size-5" strokeWidth={2} /> Book a visit
                </a>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener"
                    className={cn(
                      "inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-white px-6 font-bold text-pl-ink ring-1 ring-pl-line transition hover:ring-pl-aqua",
                      !phone && "col-span-2",
                    )}
                  >
                    <MessageCircle aria-hidden className="size-5 text-pl-aqua-2" strokeWidth={2} /> WhatsApp
                  </a>
                )}
                {phone && (
                  <a
                    href={`tel:+${phone}`}
                    className={cn("inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-white px-6 font-bold text-pl-ink ring-1 ring-pl-line sm:hidden", !wa && "col-span-2")}
                  >
                    <Phone aria-hidden className="size-5 text-pl-aqua-2" strokeWidth={2} /> Call
                  </a>
                )}
              </div>
              {chips.length > 0 && (
                <ul className="cm-rise mt-5 hidden flex-wrap gap-2 sm:flex short:hidden" style={{ ["--cm-delay" as string]: "320ms" }}>
                  {chips.map((c) => (
                    <li key={c}>
                      <a href={shown("treatments") ? "#treatments" : undefined} className="block rounded-full bg-pl-foam px-3.5 py-1.5 text-sm font-semibold text-pl-ink/75 transition hover:bg-pl-mint hover:text-pl-ink">
                        {c}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Hours, dentists, location: inside the first screen on laptops (under the photo on phones). */}
            <ul className="cm-rise order-last grid gap-3 sm:grid-cols-3 lg:order-none lg:col-start-1 lg:row-start-2 lg:mt-9 lg:self-start short:lg:mt-5" style={{ ["--cm-delay" as string]: "400ms" }}>
                <li className="rounded-[22px] bg-white p-4 shadow-pl ring-1 ring-pl-line">
                  <p className="flex items-center gap-2 text-xs font-bold text-pl-aqua-2">
                    <Clock aria-hidden className="size-4" /> Hours
                  </p>
                  <p className="mt-1.5 text-[15px] font-bold leading-snug text-pl-ink">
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
                    <a href="#doctors" className="block h-full rounded-[22px] bg-white p-4 shadow-pl ring-1 ring-pl-line transition hover:ring-pl-aqua">
                      <p className="flex items-center gap-2 text-xs font-bold text-pl-aqua-2">
                        <Stethoscope aria-hidden className="size-4" /> {s.doctors.length === 1 ? "Dentist" : "Dentists"}
                      </p>
                      {withPhotos.length > 0 && (
                        <span className="mt-2 flex -space-x-2.5">
                          {withPhotos.map((d) => (
                            <Image key={d.name} src={d.photo!.url} alt="" width={36} height={36} className="size-9 rounded-full object-cover object-top ring-2 ring-white" />
                          ))}
                        </span>
                      )}
                      <p className="mt-1.5 text-[15px] font-bold leading-snug text-pl-ink">
                        {s.doctors.length === 1 ? s.doctors[0]!.name : `${s.doctors.length} dentists`} <span className="text-pl-aqua-2">→</span>
                      </p>
                    </a>
                  </li>
                )}
                <li>
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="block h-full rounded-[22px] bg-white p-4 shadow-pl ring-1 ring-pl-line transition hover:ring-pl-aqua">
                    <p className="flex items-center gap-2 text-xs font-bold text-pl-aqua-2">
                      <MapPin aria-hidden className="size-4" /> Location
                    </p>
                    <p className="mt-1.5 text-[15px] font-bold leading-snug text-pl-ink">
                      {area}, {city} <ArrowUpRight aria-hidden className="inline size-4 text-pl-aqua-2" />
                    </p>
                    {s.address.landmark && <p className="mt-1 line-clamp-2 text-xs text-pl-muted">{s.address.landmark}</p>}
                  </a>
                </li>
            </ul>

            {/* The tooth-shaped photo frame. */}
            <div
              className="cm-rise relative mx-auto mb-10 w-full max-w-[330px] sm:max-w-[440px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mb-0 lg:max-w-[500px] lg:self-center short:max-w-[400px]"
              style={{ ["--cm-delay" as string]: "200ms" }}
            >
              <div className="relative aspect-[0.92]">
                <svg aria-hidden viewBox="-0.06 -0.06 1.12 1.12" className="absolute -inset-[6%] size-[112%] text-pl-aqua/30">
                  <path d={TOOTH} fill="none" stroke="currentColor" strokeWidth="0.006" strokeDasharray="0.012 0.018" strokeLinecap="round" />
                </svg>
                <ToothSlides slides={slides} />
                <Sparkle className="absolute -left-2 top-[10%] size-10 text-pl-butter sm:-left-6 sm:size-12" />
                <Sparkle className="absolute right-[6%] top-[-4%] size-7 text-pl-aqua" style={{ animationDelay: "1.1s" }} />
                <Sparkle className="absolute -right-3 top-[46%] size-5 text-pl-butter" style={{ animationDelay: "2s" }} />
                {years && (
                  <span className="pl-float absolute -left-3 bottom-[22%] flex items-center gap-3 rounded-2xl bg-white py-2.5 pl-2.5 pr-4 shadow-pl-lg ring-1 ring-pl-line sm:-left-10">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-pl-butter text-lg font-extrabold text-pl-ink">{years}+</span>
                    <span className="text-sm font-bold leading-tight text-pl-ink">
                      years of
                      <br />
                      dental care
                    </span>
                  </span>
                )}
                {shown("treatments") && s.services.length > 0 && (
                  <a
                    href="#treatments"
                    className="pl-float-2 absolute -right-2 bottom-[34%] hidden items-center gap-2 rounded-2xl bg-pl-ink px-4 py-3 text-sm font-bold text-white shadow-pl-lg transition hover:bg-pl-aqua-2 sm:inline-flex sm:-right-8"
                  >
                    <Sparkles aria-hidden className="size-4 text-pl-butter" /> {s.services.length} treatments
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 bg-white px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
            <div className="cm-reveal cm-left relative mx-auto w-full max-w-[430px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[40px] bg-pl-foam shadow-pl-lg">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 430px, 85vw" className="object-cover" />
              </div>
              <Sparkle className="absolute -left-4 top-1/4 size-10 text-pl-butter" />
              {s.logo ? (
                <span className="pl-float absolute -bottom-6 -right-3 flex size-32 items-center justify-center rounded-[28px] bg-white p-2.5 shadow-pl-lg sm:-right-8 sm:size-36">
                  <Image src={s.logo.url} alt={s.logo.alt} width={140} height={140} className="size-full rounded-[20px] object-cover" />
                </span>
              ) : (
                years && (
                  <span className="pl-float absolute -bottom-6 -right-3 flex size-32 flex-col items-center justify-center rounded-[28px] bg-pl-ink text-center text-white shadow-pl-lg sm:-right-8">
                    <span className="text-4xl font-extrabold text-pl-butter">{years}+</span>
                    <span className="text-xs font-bold">years</span>
                  </span>
                )
              )}
            </div>
            <div className="min-w-0">
              <div className="cm-reveal">
                <Eyebrow>About the clinic</Eyebrow>
                <h2 id="about-title" className="mt-5 text-[34px] font-extrabold leading-[1.1] tracking-[-0.025em] text-pl-ink sm:text-[46px]">
                  {s.yearStarted ? (
                    <>
                      Caring for smiles in {area} <span className="pl-mark">since {s.yearStarted}</span>
                    </>
                  ) : (
                    <>
                      Welcome to <span className="pl-mark">{s.name}</span>
                    </>
                  )}
                </h2>
              </div>
              <div className="cm-reveal mt-8 space-y-4 text-[17px] leading-relaxed text-pl-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="text-xl font-semibold leading-relaxed text-pl-ink">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              {figures.length > 0 && (
                <ul className="cm-reveal mt-9 grid grid-cols-3 gap-3 sm:max-w-lg" style={{ ["--cm-delay" as string]: "200ms" }}>
                  {figures.map((f) => (
                    <li key={f.label} className="rounded-[22px] bg-pl-foam px-4 py-4">
                      <span className="block text-3xl font-extrabold tracking-tight text-pl-ink sm:text-4xl">
                        <CountUp value={f.value} suffix={f.suffix} />
                      </span>
                      <span className="mt-1 block text-[13px] font-bold text-pl-aqua-2">{f.label}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="cm-reveal mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-pl-muted" style={{ ["--cm-delay" as string]: "260ms" }}>
                {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && (
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck aria-hidden className="size-4 text-pl-aqua-2" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------------------ Treatments */}
        {shown("treatments") && groups.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 bg-pl-foam px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="treatments-title"
                eyebrow="Treatments"
                title="Care for"
                mark="every smile"
                intro={`Check-ups, fillings, root canals, braces and more at ${s.name}, grouped so you can find what you need.`}
              />
              <div className="cm-reveal">
                <TreatmentTabs groups={groups} />
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------ Treatment guides */}
        {shown("guides") && s.procedures.length > 0 && (
          <section id="guides" aria-labelledby="guides-title" className="scroll-mt-24 bg-white px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="guides-title"
                eyebrow="Treatment guides"
                title="Know what"
                mark="to expect"
                intro="Guides from the clinic on its treatments: what each one is, how the visits go and how to look after your teeth afterwards."
              />
              <TreatmentGuides items={s.procedures} clinic={s.name} />
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 bg-pl-foam px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead id="doctors-title" eyebrow={s.doctors.length === 1 ? "Your dentist" : "Our dentists"} title="Meet the" mark={s.doctors.length === 1 ? "dentist" : "team"} />
              <ul
                className={cn(
                  "mx-auto grid gap-6",
                  s.doctors.length === 1 && "max-w-sm",
                  s.doctors.length === 2 && "max-w-3xl sm:grid-cols-2",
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

        {/* ------------------------------------------ Clean and safe, on blue */}
        {shown("facilities") && ((s.facilities.length > 0 || s.equipment.length > 0)) && (
          <section id="facilities" aria-labelledby="facilities-title" className="relative isolate scroll-mt-24 overflow-hidden bg-pl-ink px-4 py-20 text-white sm:px-6 sm:py-28">
            <Sparkle className="absolute left-[8%] top-16 -z-10 size-10 text-pl-butter/70" />
            <Sparkle className="absolute right-[10%] top-1/3 -z-10 size-6 text-pl-aqua" style={{ animationDelay: "1.4s" }} />
            <Sparkle className="absolute bottom-16 left-1/2 -z-10 size-8 text-white/30" style={{ animationDelay: "2.3s" }} />
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                light
                id="facilities-title"
                eyebrow="At the clinic"
                title="Clean, safe and"
                mark="well equipped"
                intro="What you will find at the clinic, from the chair you sit in to how instruments are cleaned."
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li
                        key={f.name}
                        className="cm-reveal rounded-[28px] bg-white/[0.06] p-7 ring-1 ring-white/10 transition hover:-translate-y-1 hover:bg-white/10"
                        style={{ ["--cm-delay" as string]: `${(i % 4) * 80}ms` }}
                      >
                        <span className="flex size-12 items-center justify-center rounded-2xl bg-pl-aqua/20 text-pl-butter">
                          <Icon aria-hidden className="size-6" strokeWidth={1.7} />
                        </span>
                        <h3 className="mt-5 text-lg font-extrabold">{f.name}</h3>
                        {f.description && <p className="mt-2 text-[15px] leading-relaxed text-white/65">{f.description}</p>}
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal text-center", s.facilities.length > 0 && "mt-12")}>
                  {s.facilities.length > 0 && <p className="text-sm font-bold text-pl-butter">Equipment</p>}
                  <ul className="mt-4 flex flex-wrap justify-center gap-2.5">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-sm font-semibold text-white/90 ring-1 ring-white/10">
                        <span aria-hidden className="size-1.5 rounded-full bg-pl-aqua" />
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
        <section aria-labelledby="visit-title" className="bg-white px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead id="visit-title" eyebrow="Your first visit" title="What to" mark="expect" intro="No surprises: you know what is being done, and why, at every step." />
            <div className="cm-reveal relative">
              <svg aria-hidden viewBox="0 0 1000 120" preserveAspectRatio="none" className="pl-draw absolute inset-x-0 top-0 hidden h-[120px] w-full text-pl-aqua lg:block">
                <path d="M125,28 C375,118 625,118 875,28" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="1400" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
              <ol className="relative grid gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                {steps.map((st, i) => (
                  <li key={st.title} className="cm-reveal flex flex-col items-center px-4 text-center" style={{ ["--cm-delay" as string]: `${i * 140}ms` }}>
                    <span
                      className={cn(
                        "flex size-12 items-center justify-center rounded-full text-lg font-extrabold ring-8 ring-white",
                        i === 3 ? "bg-pl-butter text-pl-ink" : "bg-pl-ink text-white",
                        stepTop[i],
                      )}
                    >
                      {i + 1}
                    </span>
                    <h3 className="mt-5 text-xl font-extrabold text-pl-ink">{st.title}</h3>
                    <p className="mt-2 max-w-[260px] text-[15px] leading-relaxed text-pl-muted">{st.text}</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Between visits: everyday care, beside a photo. */}
            <div className="cm-reveal mt-20 grid overflow-hidden rounded-[36px] bg-pl-butter-soft lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div className="relative min-h-[260px]">
                <Image src={stockPhoto(STOCK.band!, "band", s.designPhotos).src} alt="" fill sizes="(min-width:1024px) 500px, 100vw" className="object-cover" />
              </div>
              <div className="p-7 sm:p-10 lg:p-12">
                <p className="text-sm font-extrabold text-pl-aqua-2">Between visits</p>
                <h3 className="mt-2 text-[28px] font-extrabold leading-tight tracking-tight text-pl-ink sm:text-[34px]">Four habits for healthy teeth</h3>
                <ul className="mt-7 grid gap-5 sm:grid-cols-2">
                  {tips.map((t) => (
                    <li key={t.title} className="flex gap-4">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-pl-aqua-2 shadow-pl">
                        <t.icon aria-hidden className="size-5" strokeWidth={1.8} />
                      </span>
                      <span>
                        <span className="block font-extrabold text-pl-ink">{t.title}</span>
                        <span className="mt-1 block text-[15px] leading-relaxed text-pl-text/75">{t.text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <a href="#appointment" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-pl-ink px-6 font-bold text-white transition hover:-translate-y-0.5 hover:bg-pl-aqua-2">
                  Book a check-up <ArrowRight aria-hidden className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- Timings */}
        {hasTimings && (
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 bg-pl-foam px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div className="cm-reveal cm-left">
                <Eyebrow>Timings</Eyebrow>
                <h2 id="timings-title" className="mt-5 text-[34px] font-extrabold leading-[1.1] tracking-[-0.025em] text-pl-ink sm:text-[46px]">
                  When we&apos;re <span className="pl-mark">open</span>
                </h2>
                <div className="mt-8">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </div>
                {s.appointmentNote && <p className="mt-6 rounded-[24px] bg-white p-5 text-[17px] font-semibold leading-relaxed text-pl-ink ring-1 ring-pl-line">{s.appointmentNote}</p>}
                <div className="mt-5 flex gap-4 rounded-[24px] bg-pl-ink p-5 text-white">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-pl-butter text-pl-ink">
                    <Siren aria-hidden className="size-5" />
                  </span>
                  <div>
                    <p className="font-extrabold">Toothache or a broken tooth?</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-white/70">Call the clinic and tell us what happened; we will tell you how soon you can be seen.</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {phone && (
                        <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-white px-5 text-sm font-bold text-pl-ink transition hover:bg-pl-butter">
                          <Phone aria-hidden className="size-4" /> Call the clinic
                        </a>
                      )}
                      {s.emergencyPhone && (
                        <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-11 items-center gap-2 rounded-2xl px-5 text-sm font-bold text-white ring-1 ring-white/30 hover:bg-white/10">
                          Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="cm-reveal cm-right rounded-[32px] bg-white p-3 shadow-pl ring-1 ring-pl-line sm:p-5">
                <div className="flex items-center justify-between border-b border-pl-line px-3 pb-4 pt-2">
                  <p className="text-xl font-extrabold text-pl-ink">This week</p>
                  <span className="rounded-full bg-pl-foam px-3 py-1 text-xs font-bold text-pl-muted">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center text-3xl font-extrabold text-pl-aqua-2">Open 24 hours, all 7 days</p>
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
          <section aria-labelledby="trust-title" className="bg-white px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="trust-title"
                eyebrow={s.awards.length && insurance ? "Registration and insurance" : s.awards.length ? "Registration" : "Insurance"}
                title={s.awards.length ? "Registered and" : "Insurance and"}
                mark={s.awards.length ? "accredited" : "cashless care"}
              />
              {s.awards.length > 0 && (
                <ul className="flex flex-wrap justify-center gap-4">
                  {s.awards.map((a, i) => (
                    <li
                      key={`${a.title}-${i}`}
                      className="cm-reveal flex max-w-sm items-center gap-4 rounded-[24px] bg-pl-pearl py-4 pl-4 pr-6 ring-1 ring-pl-line"
                      style={{ ["--cm-delay" as string]: `${i * 100}ms` }}
                    >
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-pl-mint text-pl-aqua-2">
                        <Award aria-hidden className="size-6" strokeWidth={1.6} />
                      </span>
                      <span>
                        <span className="block font-extrabold leading-snug text-pl-ink">{a.title}</span>
                        {(a.awardingBody || a.year) && <span className="mt-0.5 block text-sm text-pl-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {insurance && (
                <div className={cn("cm-reveal mx-auto max-w-3xl text-center", s.awards.length > 0 && "mt-12")}>
                  {insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-pl-mint px-4 py-2 font-bold text-pl-ink">
                      <ShieldCheck aria-hidden className="size-5" /> Cashless treatment available
                    </p>
                  )}
                  {insurance.providers.length > 0 && (
                    <>
                      <p className="mt-5 text-sm font-bold text-pl-muted">Insurers and TPAs we work with</p>
                      <p className="mt-2 text-lg font-semibold leading-relaxed text-pl-ink">{insurance.providers.join("  ·  ")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className={cn("scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28", s.awards.length > 0 || insurance ? "bg-pl-foam" : "bg-white")}>
            <div className="mx-auto max-w-[1200px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title="Inside the" mark="clinic" />
              <div className="cm-reveal [&_button]:!rounded-[24px]">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
          <div className="relative isolate mx-auto grid max-w-[1200px] gap-10 overflow-hidden rounded-[40px] bg-pl-ink p-5 sm:p-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-12 lg:p-14">
            <Tooth className="absolute -bottom-16 -left-14 -z-10 size-72 text-white/[0.06]" />
            <Sparkle className="absolute bottom-10 left-[30%] -z-10 hidden size-8 text-pl-butter lg:block" />
            <div className="cm-reveal cm-left px-2 pt-2 text-white sm:px-0 sm:pt-0">
              <Eyebrow light>Appointments</Eyebrow>
              <h2 id="appointment-title" className="mt-5 text-[34px] font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-[44px]">
                Book a <span className="text-pl-butter">visit</span>
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-white/70">Send a request and the clinic will call you back to confirm a time. For a toothache or anything urgent, please call.</p>
              <ul className="mt-8 space-y-3">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="flex items-center gap-3 rounded-2xl bg-white/[0.07] py-2 pl-2 pr-5 font-bold ring-1 ring-white/10 transition hover:bg-white/[0.12]">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-pl-butter text-pl-ink">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-2xl bg-white/[0.07] py-2 pl-2 pr-5 font-bold ring-1 ring-white/10 transition hover:bg-white/[0.12]">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-pl-butter text-pl-ink">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      WhatsApp the clinic
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="flex items-center gap-3 rounded-2xl bg-white/[0.07] py-2 pl-2 pr-5 font-bold ring-1 ring-white/10 transition hover:bg-white/[0.12]">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-pl-butter text-pl-ink">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 break-all">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right rounded-[30px] bg-white p-5 shadow-pl-lg sm:p-9">
              <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead id="contact-title" eyebrow="Location" title="Find" mark="us" />
            <div className="grid overflow-hidden rounded-[36px] bg-white shadow-pl ring-1 ring-pl-line lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 p-7 sm:p-10">
                <p className="text-2xl font-extrabold tracking-tight text-pl-ink">{s.name}</p>
                <address className="flex gap-3 not-italic text-pl-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-pl-aqua-2" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-pl-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-pl-aqua-2" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-pl-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-pl-aqua-2" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-pl-ink px-5 text-sm font-bold text-white hover:bg-pl-aqua-2">
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-2xl px-5 text-sm font-bold text-pl-ink ring-1 ring-pl-line hover:ring-pl-aqua">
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
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 bg-pl-foam px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" eyebrow="Quick facts" title="Good to" mark="know" />
            <div className="cm-reveal [&_dd]:!text-pl-muted [&_dl>div]:!rounded-[24px] [&_dl>div]:!bg-white [&_dl>div]:!shadow-none [&_dl>div]:!ring-pl-line [&_dt]:!text-lg [&_dt]:!font-extrabold [&_dt]:!text-pl-ink">
              {seo.quickFacts}
            </div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="relative isolate overflow-hidden bg-pl-ink px-4 text-white sm:px-6">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col items-center gap-6 border-b border-white/10 py-16 text-center">
            <Sparkle className="size-9 text-pl-butter" />
            <p className="max-w-2xl text-[32px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[44px]">
              Dental care for the whole family in <span className="text-pl-butter">{area}</span>
            </p>
            <a href="#appointment" className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-pl-butter px-7 font-bold text-pl-ink transition hover:-translate-y-0.5 hover:bg-white">
              <CalendarCheck aria-hidden className="size-5" /> Book a visit
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-2xl object-cover ring-2 ring-white/15" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-pl-aqua text-lg font-extrabold">{initials(s.name)}</span>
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
                        className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white/85 transition hover:bg-pl-butter hover:text-pl-ink"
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
              <p className="text-sm font-extrabold text-pl-butter">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/75 transition hover:text-pl-butter">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/75 transition hover:text-pl-butter">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-sm font-extrabold text-pl-butter">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-pl-aqua" />
                    <a href={`tel:+${p}`} className="hover:text-pl-butter">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-pl-aqua" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-pl-butter">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-pl-aqua" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-extrabold text-pl-butter">Clinic hours</p>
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
          className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 rounded-[22px] bg-pl-ink/95 p-1.5 shadow-pl-lg backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-[150%] sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-1.5">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-2xl text-sm font-bold text-white">
                  <Phone aria-hidden className="size-4 text-pl-butter" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-center gap-1.5 rounded-2xl text-sm font-bold text-white">
                  <MessageCircle aria-hidden className="size-4 text-pl-butter" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-pl-butter text-sm font-bold text-pl-ink">
                <CalendarCheck aria-hidden className="size-4" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
