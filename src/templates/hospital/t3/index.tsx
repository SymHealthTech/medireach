import { pickAboutPhoto, siteStockFor, stockHero } from "@/templates/design-photos";
import { hospitalPhotoGroup } from "@/templates/shared/specialty-photos";
import Image from "next/image";
import {
  ArrowUpRight,
  Award,
  Baby,
  BadgeCheck,
  BedDouble,
  CalendarCheck,
  Car,
  CheckCircle2,
  ChevronDown,
  Clock,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Scissors,
  ShieldCheck,
  Siren,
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
import { SERVICE_ICONS } from "@/templates/clinic/service-icons";
import { BackToTop, OpenNow, WeekBoard } from "@/templates/clinic/t2/Interactive";
import { SiteAppointmentForm } from "@/templates/clinic/t2/SiteAppointmentForm";
import { departmentIcon } from "@/templates/hospital/department-icons";
import { ShowAfter } from "@/templates/portfolio/classic/ShowAfter";
import { CountUp, RevealObserver } from "@/templates/portfolio/t2/Motion";
import type { SiteTemplateProps } from "@/templates/types";
import { BookingBar, DoctorSlider, InfoTabs, SpecialityGrid, TreatmentStories, type InfoTab } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Hospital design 2 — "Grace Care" (hospital slot t3). Warm and caring:
 * deep plum and rose on soft blush, Fraunces headings with a hand-drawn
 * underline; red only for emergency.
 *
 * Plum info strip with the 24×7 number; white sticky nav; split hero (text,
 * figures and buttons beside an arch-framed photo carousel with floating
 * cards) and a booking bar (speciality → doctor → book) that fits the first
 * screen; about with an arch photo, accreditations and what the hospital
 * offers; specialities as tiles that open a panel with their doctors;
 * treatments and procedures as alternating stories with "Read more"; services
 * as category accordions; doctors in a slider with filters; emergency band;
 * patient information in tabs (OPD hours, visiting hours, beds, insurance);
 * facilities and equipment; gallery; appointment form; map and quick facts;
 * plum footer with the hospital login; phone bar Emergency / Call / Book.
 *
 * Every section hides itself when empty. Presentation only: H1, intro,
 * quick facts and JSON-LD come from SiteView. NMC: no ratings, reviews,
 * testimonials, before/after or superiority claims.
 */

const DESIGN = "grace-care";

/** Facility icon: theatre and similar rooms get the department icons; the rest the shared facility icons. */
function placeIcon(name: string) {
  if (/theatre|\bOT\b/i.test(name)) return Scissors;
  if (/lactat|breast|newborn|baby|nicu/i.test(name)) return Baby;
  if (/class|educat|counsel/i.test(name)) return Users;
  const dep = departmentIcon(name);
  return dep !== Stethoscope ? dep : facilityIcon(name);
}

/** Rose hand-drawn curve under a title; draws itself as the title appears. */
function Curve({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 16" className={cn("gc-curve h-3 w-32", className)} fill="none">
      <path d="M3 11C40 3 80 3 110 7s60 6 87-2" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function SectionHead({ eyebrow, title, intro, id, light, center = true }: { eyebrow: string; title: string; intro?: string; id: string; light?: boolean; center?: boolean }) {
  return (
    <div className={cn("cm-reveal mb-12 max-w-2xl", center && "mx-auto text-center")}>
      <p className={cn("text-sm font-bold uppercase tracking-[0.2em]", light ? "text-gc-rose-soft" : "text-gc-rose")}>{eyebrow}</p>
      <h2 id={id} className={cn("mt-3 font-display text-[32px] font-semibold leading-[1.12] sm:text-[44px]", light ? "text-white" : "text-gc-plum")}>
        {title}
      </h2>
      <Curve className={cn("mt-3", center && "mx-auto", light ? "text-gc-rose-soft" : "text-gc-rose")} />
      {intro && <p className={cn("mt-4 text-[17px] leading-relaxed", light ? "text-white/75" : "text-gc-muted")}>{intro}</p>}
    </div>
  );
}

export default function HospitalGraceCare({ site: s, seo }: SiteTemplateProps) {
  const typeName = s.category?.name ?? (s.kind === "hospital" ? "Hospital" : "Clinic");
  const noun = s.kind === "hospital" ? "hospital" : "clinic";
  const area = s.address.area.name;
  const city = s.address.city.name;
  const phone = s.phones[0];
  const emergency = s.emergencyPhone ?? (s.is24x7 ? phone : undefined);
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hello ${s.name}, I would like to book an appointment.`)}` : undefined;
  const thisYear = new Date().getFullYear();
  const years = s.yearStarted && s.yearStarted < thisYear ? thisYear - s.yearStarted : undefined;
  const hasOpd = s.timings.some((t) => t.slots.length > 0);
  const hourLines = hasOpd
    ? openDaysSummary(s.timings)
        .split(" | ")
        .map((line) => ({ days: line.split(" · ")[0]!, hours: line.split(" · ")[1] ?? "" }))
    : [];
  const groups = serviceGroups(s);
  const departments = s.departments;
  // Single-specialty hospitals (maternity, children's…) get that specialty's slideshow.
  const STOCK = siteStockFor(DESIGN, hospitalPhotoGroup(s.category?.slug));
  const slides = [...(s.coverPhoto ? [{ src: s.coverPhoto.url, alt: s.coverPhoto.alt }] : []), ...stockHero(STOCK.hero, s.designPhotos)].slice(0, 4);
  const aboutPhoto = pickAboutPhoto("about", s.designPhotos, s.gallery[0], STOCK.about!);
  const insurers = s.insurance?.providers ?? [];
  const showBeds = Boolean(s.beds && (s.beds.total || s.beds.types.length));
  const accredited = s.awards.find((a) => /nabh|jci|nabl|iso/i.test(`${a.title} ${a.awardingBody ?? ""}`));
  const specialities = departments.length ? departments.length : new Set(s.doctors.map((d) => d.specialty).filter(Boolean)).size;

  const tabsShown = hasOpd || s.is24x7 || Boolean(s.visitingHours) || showBeds || Boolean(s.insurance);
  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(s.hiddenSections);
  const nav: NavLink[] = visibleLinks(s.hiddenSections, [
    { label: "About", href: "#about" },
    ...(departments.length ? [{ label: "Specialities", href: "#specialities" }] : groups.length ? [{ label: "Services", href: "#services" }] : []),
    ...(s.procedures.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(s.doctors.length ? [{ label: "Doctors", href: "#doctors" }] : []),
    { label: "Contact", href: "#contact" },
    ...(s.cardUrl ? [{ label: "Visiting card", href: s.cardUrl }] : []),
  ]);
  const footerLinks: NavLink[] = visibleLinks(s.hiddenSections, [
    ...nav.filter((l) => l.href.startsWith("#")),
    ...(tabsShown ? [{ label: "Patient info", href: "#patient-info" }] : []),
    ...(departments.length && groups.length ? [{ label: "Services", href: "#services" }] : []),
    ...(s.facilities.length || s.equipment.length ? [{ label: "Facilities", href: "#facilities" }] : []),
    ...(s.gallery.length ? [{ label: "Gallery", href: "#gallery" }] : []),
  ]);
  const figures = [
    ...(years ? [{ value: years, suffix: "+", label: "Years of care" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Doctor" : "Doctors" }] : []),
    ...(specialities > 1 ? [{ value: specialities, suffix: "", label: "Specialities" }] : []),
    ...(s.beds?.total ? [{ value: s.beds.total, suffix: "", label: "Beds" }] : []),
  ].slice(0, 3);

  // Patient and visitor information, only the tabs the hospital filled in.
  const tabs: InfoTab[] = [
    ...(hasOpd || s.is24x7
      ? [
          {
            key: "opd",
            label: "OPD hours",
            icon: <Clock aria-hidden className="size-4" />,
            content: (
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-12">
                <div>
                  <h3 className="font-display text-3xl font-semibold text-gc-plum">OPD and consultation hours</h3>
                  <div className="mt-4">
                    <OpenNow timings={s.timings} is24x7={s.is24x7 && !hasOpd} tone="light" />
                  </div>
                  {s.is24x7 && <p className="mt-4 font-semibold text-gc-red-2">Emergency and admissions: open 24 hours, every day.</p>}
                  {s.appointmentNote && <p className="mt-4 rounded-2xl bg-gc-blush p-4 text-[15px] leading-relaxed text-gc-text/85">{s.appointmentNote}</p>}
                </div>
                <div className="rounded-2xl ring-1 ring-gc-line">
                  {hasOpd ? <WeekBoard timings={s.timings} /> : <p className="p-8 text-center font-display text-3xl font-semibold text-gc-rose">Open 24 hours, all 7 days</p>}
                </div>
              </div>
            ),
          },
        ]
      : []),
    ...(s.visitingHours
      ? [
          {
            key: "visiting",
            label: "Visiting hours",
            icon: <Users aria-hidden className="size-4" />,
            content: (
              <div className="grid gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
                <span className="flex size-20 items-center justify-center rounded-full bg-gc-rose-soft text-gc-rose">
                  <Users aria-hidden className="size-9" strokeWidth={1.6} />
                </span>
                <div>
                  <h3 className="font-display text-3xl font-semibold text-gc-plum">Visiting hours</h3>
                  <p className="mt-3 max-w-2xl text-lg leading-relaxed text-gc-text/85">{s.visitingHours}</p>
                  <p className="mt-3 text-sm text-gc-muted">Please keep visits short and quiet so patients can rest. Children under 12 are best kept at home unless the ward allows.</p>
                </div>
              </div>
            ),
          },
        ]
      : []),
    ...(showBeds
      ? [
          {
            key: "beds",
            label: "Beds and admission",
            icon: <BedDouble aria-hidden className="size-4" />,
            content: (
              <div>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <h3 className="font-display text-3xl font-semibold text-gc-plum">Beds and admission</h3>
                  {s.beds!.total > 0 && (
                    <p className="font-display text-5xl font-semibold text-gc-rose">
                      {s.beds!.total} <span className="text-xl text-gc-muted">beds</span>
                    </p>
                  )}
                </div>
                {s.beds!.types.length > 0 && (
                  <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {s.beds!.types.map((b) => (
                      <li key={b.type} className="rounded-2xl bg-gc-blush p-5 ring-1 ring-gc-line">
                        <BedDouble aria-hidden className="size-6 text-gc-rose" strokeWidth={1.7} />
                        <p className="mt-3 font-bold text-gc-plum">{b.type}</p>
                        {b.count !== undefined && <p className="font-display text-3xl font-semibold text-gc-plum">{b.count}</p>}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-6 text-[15px] text-gc-muted">
                  For a planned admission, the front desk explains the room charges, deposit and documents. Bring your ID, old reports and your insurance card.
                </p>
              </div>
            ),
          },
        ]
      : []),
    ...(s.insurance
      ? [
          {
            key: "insurance",
            label: "Insurance",
            icon: <ShieldCheck aria-hidden className="size-4" />,
            content: (
              <div>
                <div className="flex flex-wrap items-center gap-4">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-gc-mint text-gc-teal">
                    <ShieldCheck aria-hidden className="size-7" strokeWidth={1.7} />
                  </span>
                  <div>
                    <h3 className="font-display text-3xl font-semibold text-gc-plum">{s.insurance.cashless ? "Cashless treatment available" : "Insurance accepted"}</h3>
                    <p className="text-gc-muted">Our insurance desk helps with pre-authorisation and claims.</p>
                  </div>
                </div>
                {insurers.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-2.5">
                    {insurers.map((p) => (
                      <li key={p} className="rounded-full bg-gc-blush px-4 py-2 text-sm font-semibold text-gc-plum ring-1 ring-gc-line">
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div id="top" className="gc-theme overflow-x-clip bg-white font-sans text-gc-text">
      <RevealObserver rootId="top" />

      {/* ------------------------------------------------- Info strip */}
      <div className="bg-gc-deep text-white">
        <div className="mx-auto flex h-10 max-w-[1280px] items-center justify-center gap-6 px-4 text-sm sm:justify-between sm:px-6">
          {emergency ? (
            <a href={`tel:+${emergency}`} className="inline-flex items-center gap-2.5 font-semibold">
              <span aria-hidden className="gc-pulse size-2.5 rounded-full bg-gc-red" />
              Emergency 24×7 <span className="font-bold tabular-nums">{formatPhone(emergency)}</span>
            </a>
          ) : (
            <span className="font-semibold">
              {typeName} · {area}, {city}
            </span>
          )}
          <div className="hidden items-center gap-6 text-white/75 sm:flex">
            {hourLines[0] && (
              <span className="hidden items-center gap-2 lg:inline-flex">
                <Clock aria-hidden className="size-4 text-gc-rose-soft" /> OPD {hourLines[0].days} · {hourLines[0].hours}
              </span>
            )}
            {s.email && (
              <a href={`mailto:${s.email}`} className="hidden items-center gap-2 hover:text-white xl:inline-flex">
                <Mail aria-hidden className="size-4 text-gc-rose-soft" /> {s.email}
              </a>
            )}
            {phone && (
              <a href={`tel:+${phone}`} className="inline-flex items-center gap-2 hover:text-white">
                <Phone aria-hidden className="size-4 text-gc-rose-soft" /> {formatPhone(phone)}
              </a>
            )}
          </div>
        </div>
      </div>

      <Nav name={s.name} tagline={`${typeName} · ${area}`} logo={s.logo} initials={initials(s.name)} links={nav} emergencyPhone={emergency} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate z-20 bg-gc-blush">
          <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
            <span className="absolute -right-32 -top-40 size-[520px] rounded-full bg-gc-rose-soft/80" />
            <span className="absolute -bottom-24 -left-24 size-72 rounded-full bg-white/70" />
            <span className="absolute left-[42%] top-16 hidden size-40 bg-[radial-gradient(circle,rgb(194_56_107/0.25)_1.6px,transparent_2px)] [background-size:16px_16px] lg:block" />
          </div>

          <div className="mx-auto grid max-w-[1280px] items-center gap-14 px-4 pb-12 pt-12 sm:gap-10 sm:px-6 sm:pb-10 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-14 lg:pb-8 lg:pt-8 short:pt-6">
            <div className="min-w-0">
              <p className="cm-rise inline-flex flex-wrap items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-gc-plum shadow-gc ring-1 ring-gc-line">
                {accredited ? (
                  <>
                    <BadgeCheck aria-hidden className="size-4 text-gc-teal" /> {accredited.title.split(" ")[0]} accredited
                    {s.yearStarted ? <span className="text-gc-muted">· Since {s.yearStarted}</span> : null}
                  </>
                ) : (
                  <>
                    <Stethoscope aria-hidden className="size-4 text-gc-rose" /> {typeName}
                    {s.yearStarted ? <span className="text-gc-muted">· Since {s.yearStarted}</span> : null}
                  </>
                )}
              </p>
              <div
                className="cm-rise mt-7 sm:mt-5 [&_h1]:!font-display [&_h1]:!text-[38px] [&_h1]:!font-semibold [&_h1]:!leading-[1.05] [&_h1]:!text-gc-plum sm:[&_h1]:!text-[54px] lg:[&_h1]:!text-[62px] short:[&_h1]:!text-[48px] [&_p]:!mt-3 [&_p]:!text-gc-muted sm:[&_p]:!mt-2 [&_svg]:!text-gc-rose"
                style={{ ["--cm-delay" as string]: "120ms" }}
              >
                {seo.heading}
              </div>
              <Curve className="cm-rise mt-5 w-44 sm:mt-2 text-gc-rose" />
              {s.tagline && (
                <p className="cm-rise mt-6 max-w-xl sm:mt-4 text-lg leading-relaxed text-gc-text/80 sm:text-xl short:text-lg" style={{ ["--cm-delay" as string]: "220ms" }}>
                  {s.tagline}
                </p>
              )}
              <div id="hero-actions" className="cm-rise mt-9 grid grid-cols-2 gap-4 sm:mt-7 sm:gap-3 sm:flex sm:flex-wrap short:mt-5" style={{ ["--cm-delay" as string]: "320ms" }}>
                <a
                  href="#appointment"
                  className="col-span-2 inline-flex min-h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gc-rose px-7 font-bold text-white shadow-[0_16px_30px_-14px_rgb(194_56_107/0.95)] transition hover:-translate-y-0.5 hover:bg-gc-rose-2 sm:flex-none"
                >
                  <CalendarCheck aria-hidden className="size-5" /> Book appointment
                </a>
                {phone && (
                  <a
                    href={`tel:+${phone}`}
                    className="col-span-2 inline-flex min-h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-6 font-bold text-gc-plum ring-1 ring-gc-line transition hover:ring-gc-plum sm:flex-none"
                  >
                    <Phone aria-hidden className="size-5" /> Call us
                  </a>
                )}
              </div>
              {figures.length > 0 && (
                <ul className="cm-rise mt-8 hidden flex-wrap gap-x-8 gap-y-3 sm:flex short:hidden" style={{ ["--cm-delay" as string]: "400ms" }}>
                  {figures.map((f) => (
                    <li key={f.label}>
                      <span className="block font-display text-3xl font-semibold text-gc-plum sm:text-4xl">
                        <CountUp value={f.value} suffix={f.suffix} />
                      </span>
                      <span className="text-sm font-semibold text-gc-muted">{f.label}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Arch photo frame with the carousel and floating cards. */}
            <div className="cm-rise relative mx-auto h-[300px] sm:h-[420px] lg:h-[clamp(280px,calc(100svh-375px),540px)]" style={{ ["--cm-delay" as string]: "200ms" }}>
              <span aria-hidden className="gc-ring absolute -right-12 -top-8 aspect-square h-[78%] rounded-full border-2 border-dashed border-gc-rose/40" />
              <div className="relative isolate aspect-[4/5] h-full overflow-hidden rounded-b-[2.5rem] rounded-t-full bg-gc-plum shadow-gc-lg ring-8 ring-white">
                <HeroSlides
                  slides={slides}
                  slideClass="gc-slide"
                  controlsClass="bottom-5 left-1/2 -translate-x-1/2"
                  barClass="bg-white/50 hover:bg-white/80"
                  pauseClass="text-white ring-white/50 hover:bg-white/20"
                />
              </div>
              {emergency && (
                <a
                  href={`tel:+${emergency}`}
                  className="gc-float absolute -left-6 bottom-12 z-10 hidden items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-gc-lg ring-1 ring-gc-line sm:flex lg:-left-16"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-gc-red text-white">
                    <Siren aria-hidden className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs font-bold uppercase tracking-[0.12em] text-gc-muted">Emergency 24×7</span>
                    <span className="block font-bold tabular-nums text-gc-plum">{formatPhone(emergency)}</span>
                  </span>
                </a>
              )}
              {s.doctors.length > 0 && (
                <div className="gc-float-2 absolute -right-4 top-14 z-10 hidden items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-gc-lg ring-1 ring-gc-line sm:flex lg:-right-10 short:hidden">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-gc-rose-soft text-gc-rose">
                    <Stethoscope aria-hidden className="size-5" />
                  </span>
                  <span>
                    <span className="block font-display text-xl font-semibold leading-none text-gc-plum">{s.doctors.length} doctors</span>
                    <span className="mt-1 block text-xs font-semibold text-gc-muted">{specialities > 1 ? `${specialities} specialities` : typeName}</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          {s.doctors.length > 0 && (
            <div className="relative mx-auto hidden max-w-[1280px] px-4 pb-8 sm:px-6 md:block short:pb-6">
              <div className="cm-rise" style={{ ["--cm-delay" as string]: "420ms" }}>
                <BookingBar departments={departments} doctors={s.doctors} phone={phone} />
              </div>
            </div>
          )}
        </section>

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1280px] items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
            <div className="cm-reveal cm-left relative mx-auto w-full max-w-[460px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-b-[2.5rem] rounded-t-full shadow-gc-lg">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 460px, 90vw" className="object-cover" />
              </div>
              <div className="absolute -bottom-6 -right-2 flex size-36 flex-col items-center justify-center rounded-full bg-gc-plum text-center text-white shadow-gc-lg ring-8 ring-white sm:-right-6">
                {years ? (
                  <>
                    <span className="font-display text-4xl font-semibold leading-none">{years}+</span>
                    <span className="mt-1 text-xs font-bold uppercase tracking-[0.14em] text-gc-rose-soft">years of care</span>
                  </>
                ) : s.logo ? (
                  <Image src={s.logo.url} alt={s.logo.alt} width={96} height={96} className="size-24 rounded-full object-cover" />
                ) : (
                  <span className="font-display text-3xl font-semibold">{initials(s.name)}</span>
                )}
              </div>
            </div>
            <div className="min-w-0">
              <div className="cm-reveal">
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-gc-rose">About the {noun}</p>
                <h2 id="about-title" className="mt-3 font-display text-[32px] font-semibold leading-[1.12] text-gc-plum sm:text-[44px]">
                  {s.yearStarted ? `Caring for families in ${area} since ${s.yearStarted}` : `Welcome to ${s.name}`}
                </h2>
                <Curve className="mt-3 text-gc-rose" />
              </div>
              <div className="cm-reveal mt-6 space-y-4 text-[17px] leading-relaxed text-gc-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="font-display text-xl text-gc-plum">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              {s.facilities.length > 0 && (
                <ul className="cm-reveal mt-8 grid gap-3 sm:grid-cols-2" style={{ ["--cm-delay" as string]: "180ms" }}>
                  {s.facilities.slice(0, 6).map((f) => (
                    <li key={f.name} className="flex items-center gap-3 font-semibold text-gc-plum">
                      <CheckCircle2 aria-hidden className="size-5 shrink-0 text-gc-rose" /> {f.name}
                    </li>
                  ))}
                </ul>
              )}
              {s.awards.length > 0 && (
                <ul className="cm-reveal mt-8 flex flex-wrap gap-3" style={{ ["--cm-delay" as string]: "240ms" }}>
                  {s.awards.map((a, i) => (
                    <li key={`${a.title}-${i}`} className="flex items-center gap-3 rounded-2xl bg-gc-blush py-2.5 pl-2.5 pr-4 ring-1 ring-gc-line">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-gc-teal shadow-gc">
                        <Award aria-hidden className="size-5" strokeWidth={1.7} />
                      </span>
                      <span className="text-sm">
                        <span className="block font-bold text-gc-plum">{a.title}</span>
                        {(a.awardingBody || a.year) && <span className="text-gc-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="cm-reveal mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gc-muted" style={{ ["--cm-delay" as string]: "280ms" }}>
                {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && <span>{[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}</span>}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* ---------------------------------------------------- Specialities */}
        {shown("specialities") && departments.length > 0 && (
          <section id="specialities" aria-labelledby="specialities-title" className="scroll-mt-24 bg-gc-cream px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead id="specialities-title" eyebrow="Specialities" title="Care for every stage" intro="Choose a speciality to see what it looks after and who your doctors are." />
              <SpecialityGrid departments={departments} phone={phone} />
            </div>
          </section>
        )}

        {/* ------------------------------------------- Treatments and procedures */}
        {shown("treatments") && s.procedures.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1180px]">
              <SectionHead id="treatments-title" eyebrow="Treatments and procedures" title="What we do, and what to expect" />
              <TreatmentStories items={s.procedures} />
            </div>
          </section>
        )}

        {/* -------------------------------------------------------- Services */}
        {shown("services") && groups.length > 0 && (
          <section id="services" aria-labelledby="services-title" className="scroll-mt-24 bg-gc-blush px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1100px]">
              <SectionHead id="services-title" eyebrow="Services" title="Care we provide" />
              <div className="grid items-start gap-4 md:grid-cols-2">
                {groups.map((g, gi) => {
                  const GIcon = departmentIcon(g.group);
                  return (
                    <details
                      key={g.group}
                      open={gi < 2}
                      className="ec-acc cm-reveal group rounded-[1.5rem] bg-white shadow-gc ring-1 ring-gc-line"
                      style={{ ["--cm-delay" as string]: `${(gi % 2) * 80}ms` }}
                    >
                      <summary className="flex cursor-pointer list-none items-center gap-4 p-5 sm:p-6">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gc-rose-soft text-gc-rose transition group-open:bg-gc-rose group-open:text-white">
                          <GIcon aria-hidden className="size-6" strokeWidth={1.7} />
                        </span>
                        <span className="flex-1">
                          <span className="block font-display text-xl font-semibold text-gc-plum">{g.group}</span>
                          <span className="text-sm text-gc-muted">
                            {g.items.length} service{g.items.length === 1 ? "" : "s"}
                          </span>
                        </span>
                        <ChevronDown aria-hidden className="ec-chev size-5 text-gc-plum transition-transform duration-300" />
                      </summary>
                      <ul className="space-y-4 border-t border-gc-line px-5 pb-6 pt-4 sm:px-6">
                        {g.items.map((it) => {
                          const Icon = SERVICE_ICONS[it.icon];
                          return (
                            <li key={it.name} className="flex gap-3">
                              <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-gc-rose" strokeWidth={1.8} />
                              <span>
                                <span className="block font-bold text-gc-plum">{it.name}</span>
                                <span className="mt-0.5 block text-[15px] leading-relaxed text-gc-muted">{it.text}</span>
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </details>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead id="doctors-title" eyebrow="Our doctors" title={s.doctors.length === 1 ? "Your doctor" : "Meet our doctors"} center={false} />
              <div className="cm-reveal">
                <DoctorSlider doctors={s.doctors} departments={departments} />
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ Emergency */}
        {emergency && (
          <section aria-labelledby="emergency-title" className="px-4 sm:px-6">
            <div className="relative isolate mx-auto max-w-[1280px] overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-gc-deep via-gc-plum to-gc-plum-2 px-6 py-12 text-white shadow-gc-lg sm:px-12 sm:py-14">
              <span aria-hidden className="absolute -right-16 -top-20 -z-10 size-72 rounded-full bg-gc-rose/30 blur-3xl" />
              <span aria-hidden className="absolute -bottom-24 left-1/3 -z-10 size-72 rounded-full bg-gc-red/20 blur-3xl" />
              <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="cm-reveal cm-left max-w-2xl">
                  <p className="inline-flex items-center gap-2 rounded-full bg-gc-red px-3.5 py-1.5 text-sm font-bold">
                    <span aria-hidden className="gc-pulse size-2 rounded-full bg-white" /> Emergency
                  </p>
                  <h2 id="emergency-title" className="mt-5 font-display text-[32px] font-semibold leading-[1.1] sm:text-[44px]">
                    {s.is24x7 ? "We are here day and night" : "In an emergency, call us first"}
                  </h2>
                  <p className="mt-4 text-lg text-white/75">Call before you set out, so the team is ready when you arrive.</p>
                </div>
                <div className="cm-reveal cm-right flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                  <a
                    href={`tel:+${emergency}`}
                    className="inline-flex min-h-16 items-center justify-center gap-3 rounded-full bg-gc-red px-8 text-xl font-bold tabular-nums shadow-[0_18px_40px_-16px_rgb(220_38_38/0.9)] transition hover:-translate-y-0.5 hover:bg-gc-red-2"
                  >
                    <Phone aria-hidden className="size-6" /> {formatPhone(emergency)}
                  </a>
                  <a
                    href={s.directionsUrl}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-16 items-center justify-center gap-2 rounded-full px-7 font-bold ring-1 ring-white/35 transition hover:bg-white/10"
                  >
                    <MapPin aria-hidden className="size-5" /> Directions
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------- Patient information */}
        {shown("patient-info") && tabs.length > 0 && (
          <section id="patient-info" aria-labelledby="info-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1180px]">
              <SectionHead id="info-title" eyebrow="Patient and visitor information" title="Before you visit" />
              <div className="cm-reveal">
                <InfoTabs tabs={tabs} />
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ Facilities */}
        {shown("facilities") && ((s.facilities.length > 0 || s.equipment.length > 0)) && (
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 bg-gc-cream px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead
                id="facilities-title"
                eyebrow="Facilities"
                title={s.facilities.length && s.equipment.length ? "Facilities and equipment" : s.facilities.length ? `At the ${noun}` : "Equipment"}
              />
              <div className={cn("grid gap-10", s.facilities.length && s.equipment.length && "lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]")}>
                {s.facilities.length > 0 && (
                  <ul className="grid gap-4 sm:grid-cols-2">
                    {s.facilities.map((f, i) => {
                      const Icon = placeIcon(f.name);
                      return (
                        <li key={f.name} className="cm-reveal flex gap-4 rounded-[1.5rem] bg-white p-5 shadow-gc ring-1 ring-gc-line" style={{ ["--cm-delay" as string]: `${(i % 2) * 80}ms` }}>
                          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gc-plum text-white">
                            <Icon aria-hidden className="size-6" strokeWidth={1.6} />
                          </span>
                          <span>
                            <span className="block font-display text-lg font-semibold text-gc-plum">{f.name}</span>
                            {f.description && <span className="mt-1 block text-[15px] leading-relaxed text-gc-muted">{f.description}</span>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {s.equipment.length > 0 && (
                  <div className="cm-reveal cm-right self-start rounded-[2rem] bg-gc-plum p-7 text-white shadow-gc-lg sm:p-9">
                    <p className="text-sm font-bold uppercase tracking-[0.2em] text-gc-rose-soft">Equipment</p>
                    <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                      {s.equipment.map((e) => (
                        <li key={e.name} className="flex items-start gap-2.5 text-[15px] font-semibold">
                          <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-gc-rose-soft" /> {e.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title={`Inside the ${noun}`} />
              <div className="cm-reveal [&_button]:!rounded-[1.75rem]">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="scroll-mt-20 bg-gc-blush px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1280px] overflow-hidden rounded-[2.5rem] bg-white shadow-gc-lg ring-1 ring-gc-line lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
            <div className="cm-reveal cm-left relative overflow-hidden bg-gc-plum p-8 text-white sm:p-10">
              <span aria-hidden className="absolute -bottom-24 -right-24 size-72 rounded-full bg-gc-rose/30 blur-2xl" />
              <p className="relative text-sm font-bold uppercase tracking-[0.2em] text-gc-rose-soft">Appointments</p>
              <h2 id="appointment-title" className="relative mt-3 font-display text-[32px] font-semibold leading-[1.12] sm:text-[40px]">
                Book an appointment
              </h2>
              <Curve className="relative mt-3 text-gc-rose-soft" />
              <p className="relative mt-4 text-white/75">Choose a doctor and a time. The front desk will call you to confirm. For an emergency, please call.</p>
              <ul className="relative mt-8 space-y-4">
                {emergency && (
                  <li>
                    <a href={`tel:+${emergency}`} className="flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-full bg-gc-red">
                        <Siren aria-hidden className="size-5" />
                      </span>
                      <span>
                        <span className="block text-xs font-bold uppercase tracking-[0.14em] text-white/70">Emergency 24×7</span>
                        <span className="block text-lg font-bold tabular-nums">{formatPhone(emergency)}</span>
                      </span>
                    </a>
                  </li>
                )}
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="group flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-full bg-white/10 text-gc-rose-soft transition group-hover:bg-gc-rose group-hover:text-white">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="text-lg font-bold tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="group flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-full bg-white/10 text-gc-rose-soft transition group-hover:bg-gc-rose group-hover:text-white">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      <span className="text-lg font-bold">WhatsApp the {noun}</span>
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="group flex items-center gap-4">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-gc-rose-soft transition group-hover:bg-gc-rose group-hover:text-white">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 text-base font-bold [overflow-wrap:anywhere] sm:text-lg">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right p-6 sm:p-10">
              <SiteAppointmentForm
                noun={s.kind === "hospital" ? "hospital" : "clinic"}
                siteId={s.id}
                siteName={s.name}
                doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))}
              />
            </div>
          </div>
        </section>

        {/* ------------------------------------------- Location and quick facts */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1280px]">
            <SectionHead id="contact-title" eyebrow="Location" title="Find us" />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 rounded-[2rem] bg-gc-blush p-7 ring-1 ring-gc-line sm:p-9">
                <p className="font-display text-2xl font-semibold text-gc-plum">{s.name}</p>
                <address className="flex gap-3 not-italic text-gc-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-gc-rose" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-gc-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-gc-rose" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-gc-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-gc-rose" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a
                    href={s.directionsUrl}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gc-plum px-5 text-sm font-bold text-white hover:bg-gc-rose"
                  >
                    <MapPin aria-hidden className="size-4" /> Get directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-gc-plum ring-1 ring-gc-line hover:ring-gc-rose">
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
                className="h-[340px] w-full rounded-[2rem] border-0 shadow-gc sm:h-[440px] lg:h-full lg:min-h-[420px]"
              />
            </div>
            <div className="mt-20">
              <SectionHead id="faq-title" eyebrow="Quick facts" title="Good to know" />
              <div className="cm-reveal mx-auto max-w-[1040px] [&_dd]:!text-gc-muted [&_dl>div]:!rounded-[1.5rem] [&_dl>div]:!bg-gc-cream [&_dl>div]:!shadow-none [&_dl>div]:!ring-gc-line [&_dt]:!font-display [&_dt]:!text-lg [&_dt]:!text-gc-plum">
                {seo.quickFacts}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="bg-gc-deep px-4 text-white sm:px-6">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col gap-6 border-b border-white/10 py-12 md:flex-row md:items-center md:justify-between">
            <p className="max-w-xl font-display text-3xl font-semibold leading-tight sm:text-4xl">Gentle, expert care, close to home in {area}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-gc-rose px-6 font-bold transition hover:-translate-y-0.5 hover:bg-gc-rose-2">
                <CalendarCheck aria-hidden className="size-5" /> Book appointment
              </a>
              {emergency && (
                <a
                  href={`tel:+${emergency}`}
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-gc-red px-6 font-bold tabular-nums transition hover:-translate-y-0.5 hover:bg-gc-red-2"
                >
                  <Siren aria-hidden className="size-5" /> {formatPhone(emergency)}
                </a>
              )}
            </div>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-2xl object-cover" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10 font-display text-lg">{initials(s.name)}</span>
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
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener me"
                        className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1.5 text-sm text-white/85 ring-1 ring-white/15 transition hover:bg-white/10 hover:text-white"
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
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-gc-rose-soft">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/75 transition hover:text-white">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/75 transition hover:text-white">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-gc-rose-soft">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {emergency && (
                  <li className="flex items-center gap-2.5">
                    <Siren aria-hidden className="size-4 text-gc-red" />
                    <a href={`tel:+${emergency}`} className="font-bold text-white">
                      Emergency {formatPhone(emergency)}
                    </a>
                  </li>
                )}
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-gc-rose-soft" />
                    <a href={`tel:+${p}`} className="hover:text-white">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-gc-rose-soft" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-white">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-gc-rose-soft" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-gc-rose-soft">Hours</p>
              <ul className="mt-4 space-y-2 text-sm text-white/80">
                {s.is24x7 && (
                  <li>
                    <span className="font-semibold text-white">Emergency</span> · 24 hours, all 7 days
                  </li>
                )}
                {hourLines.map((h) => (
                  <li key={h.days}>
                    <span className="font-semibold text-white">OPD {h.days}</span> · {h.hours}
                  </li>
                ))}
                {!s.is24x7 && !hourLines.length && <li>Please call for timings.</li>}
                {s.visitingHours && (
                  <li className="pt-2">
                    <span className="font-semibold text-white">Visiting</span> · {s.visitingHours}
                  </li>
                )}
              </ul>
            </div>
          </div>
          <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {thisYear} {s.name}. Information provided by the {noun}.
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
          className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-gc-deep/95 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-full sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-2">
            {emergency ? (
              <li>
                <a href={`tel:+${emergency}`} className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full bg-gc-red text-xs font-bold text-white">
                  <Siren aria-hidden className="size-5" /> Emergency
                </a>
              </li>
            ) : (
              wa && (
                <li>
                  <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 flex-col items-center justify-center gap-0.5 text-xs font-bold text-white">
                    <MessageCircle aria-hidden className="size-5 text-gc-rose-soft" /> WhatsApp
                  </a>
                </li>
              )
            )}
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 flex-col items-center justify-center gap-0.5 text-xs font-bold text-white">
                  <Phone aria-hidden className="size-5 text-gc-rose-soft" /> Call
                </a>
              </li>
            )}
            <li className={cn(!phone || (!emergency && !wa) ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full bg-gc-rose text-xs font-bold text-white">
                <CalendarCheck aria-hidden className="size-5" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
