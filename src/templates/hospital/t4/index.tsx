import { pickAboutPhoto, siteStockFor, stockHero } from "@/templates/design-photos";
import { hospitalPhotoGroup } from "@/templates/shared/specialty-photos";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Baby,
  BadgeCheck,
  BedDouble,
  CalendarCheck,
  Car,
  CheckCircle2,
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
import { DoctorDirectory, TreatmentReader } from "./Interactive";
import { bentoLayout } from "./layout";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Hospital design 3 — "Serene Care" (hospital slot t4). Fresh and modern:
 * teal #0D7377 with warm amber and mint washes, bold Plus Jakarta Sans; red
 * only for emergency.
 *
 * Transparent header over a deep-teal hero (glassy link pill, red emergency
 * button with the number); hero with text, buttons and quick links beside a
 * stacked photo frame whose photos slide up, floating chips, and a drifting
 * wave into the page, all on the first screen; highlights row with
 * count-up figures; about with a photo pair; departments as a bento grid;
 * treatments and procedures as a reader (list beside the open article, Read
 * more); services as a checklist on mint; doctors as profile cards with a
 * department dropdown; emergency band; OPD, visiting hours and beds as three
 * cards; facilities on teal; accreditations beside insurers; gallery;
 * appointment form; map with an overlay card; quick facts; deep-teal footer;
 * phone bar Emergency / Call / Book.
 *
 * Every section hides itself when empty. Presentation only: H1, intro,
 * quick facts and JSON-LD come from SiteView. NMC: no ratings, reviews,
 * testimonials, before/after or superiority claims.
 */

const DESIGN = "serene-care";

/** Facility icon: theatre, babies and classes get their own; then department icons; then the shared facility icons. */
function placeIcon(name: string) {
  if (/theatre|\bOT\b/i.test(name)) return Scissors;
  if (/lactat|breast|newborn|baby|nicu/i.test(name)) return Baby;
  if (/class|educat|counsel/i.test(name)) return Users;
  const dep = departmentIcon(name);
  return dep !== Stethoscope ? dep : facilityIcon(name);
}

function SectionHead({ eyebrow, title, intro, id, light, center = false }: { eyebrow: string; title: string; intro?: string; id: string; light?: boolean; center?: boolean }) {
  return (
    <div className={cn("cm-reveal mb-12 max-w-2xl", center && "mx-auto text-center")}>
      <p className={cn("flex items-center gap-3 text-sm font-bold uppercase tracking-[0.18em]", center && "justify-center", light ? "text-tc-amber" : "text-tc-teal")}>
        <span aria-hidden className="tc-dash block h-[3px] w-8 rounded-full bg-tc-amber" />
        {eyebrow}
      </p>
      <h2 id={id} className={cn("mt-3 text-[30px] font-extrabold leading-[1.12] tracking-tight sm:text-[42px]", light ? "text-white" : "text-tc-deep")}>
        {title}
      </h2>
      {intro && <p className={cn("mt-4 text-[17px] leading-relaxed", light ? "text-white/75" : "text-tc-muted")}>{intro}</p>}
    </div>
  );
}

export default function HospitalSereneCare({ site: s, seo }: SiteTemplateProps) {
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
  const aboutMain = pickAboutPhoto("about", s.designPhotos, s.gallery[0], STOCK.about!);
  const aboutSmall = s.gallery[1] ?? s.procedures[0]?.photo;
  const insurers = s.insurance?.providers ?? [];
  const showBeds = Boolean(s.beds && (s.beds.total || s.beds.types.length));
  const accredited = s.awards.find((a) => /nabh|jci|nabl|iso/i.test(`${a.title} ${a.awardingBody ?? ""}`));
  const specialities = departments.length || new Set(s.doctors.map((d) => d.specialty).filter(Boolean)).size;

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(s.hiddenSections);
  const nav: NavLink[] = visibleLinks(s.hiddenSections, [
    { label: "About", href: "#about" },
    ...(departments.length ? [{ label: "Departments", href: "#departments" }] : groups.length ? [{ label: "Services", href: "#services" }] : []),
    ...(s.procedures.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(s.doctors.length ? [{ label: "Doctors", href: "#doctors" }] : []),
    { label: "Contact", href: "#contact" },
    ...(s.cardUrl ? [{ label: "Visiting card", href: s.cardUrl }] : []),
  ]);
  const footerLinks: NavLink[] = visibleLinks(s.hiddenSections, [
    ...nav.filter((l) => l.href.startsWith("#")),
    ...(departments.length && groups.length ? [{ label: "Services", href: "#services" }] : []),
    ...(hasOpd || s.is24x7 || showBeds || s.visitingHours ? [{ label: "Hours and beds", href: "#hours" }] : []),
    ...(s.facilities.length || s.equipment.length ? [{ label: "Facilities", href: "#facilities" }] : []),
    ...(s.gallery.length ? [{ label: "Gallery", href: "#gallery" }] : []),
  ]);
  const highlights = [
    ...(years ? [{ value: years, suffix: "+", label: "Years of care", icon: Award }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Specialist" : "Specialists", icon: Stethoscope }] : []),
    ...(specialities > 1 ? [{ value: specialities, suffix: "", label: departments.length ? "Departments" : "Specialities", icon: Users }] : []),
    ...(s.beds?.total ? [{ value: s.beds.total, suffix: "", label: "Beds", icon: BedDouble }] : []),
  ].slice(0, 4);
  // Quick links skip sections the owner hid.
  const quick = visibleLinks(s.hiddenSections, [
    ...(s.doctors.length ? [{ label: "Find a doctor", text: `${s.doctors.length} specialist${s.doctors.length === 1 ? "" : "s"}`, href: "#doctors", icon: Stethoscope }] : []),
    ...(hasOpd || s.is24x7
      ? [{ label: s.is24x7 ? "Open 24×7" : "OPD hours", text: hourLines[0] ? `${hourLines[0].days} · ${hourLines[0].hours}` : "Emergency and admissions", href: "#hours", icon: Clock }]
      : []),
    { label: "Directions", text: `${area}, ${city}`, href: s.directionsUrl, icon: MapPin },
  ]);
  // Bento: a layout (columns on large screens, first card 2×2 or not) that leaves no empty cells.
  const layout = bentoLayout(departments.length);
  const bento = departments.map((d, i) => ({ ...d, Icon: departmentIcon(d.name), big: i === 0 && layout.big, mint: i === (layout.big ? 3 : 2) }));

  return (
    <div id="top" className="tc-theme overflow-x-clip bg-white font-sans text-tc-text">
      <RevealObserver rootId="top" />
      <Nav name={s.name} tagline={`${typeName} · ${area}`} logo={s.logo} initials={initials(s.name)} links={nav} emergencyPhone={emergency} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate -mt-[76px] overflow-hidden bg-tc-deep pt-[76px] text-white lg:flex lg:min-h-[min(880px,calc(100svh-40px))] lg:flex-col">
          <div aria-hidden className="absolute inset-0 -z-10">
            <span className="absolute inset-0 bg-gradient-to-br from-tc-deep via-tc-teal-2 to-tc-teal" />
            <span className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.05)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_30%_40%,black,transparent_75%)]" />
            <span className="absolute -right-40 -top-40 size-[560px] rounded-full bg-tc-aqua/25 blur-3xl" />
            <span className="absolute -bottom-40 -left-20 size-[420px] rounded-full bg-tc-amber/15 blur-3xl" />
          </div>

          <div className="mx-auto grid w-full max-w-[1280px] flex-1 items-center gap-14 px-4 pb-24 pt-12 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-12 lg:pb-28 lg:pt-6 short:pb-20">
            <div className="min-w-0">
              <p className="cm-rise inline-flex flex-wrap items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-white ring-1 ring-white/20 backdrop-blur">
                {accredited ? <BadgeCheck aria-hidden className="size-4 text-tc-amber" /> : <Stethoscope aria-hidden className="size-4 text-tc-amber" />}
                {accredited ? `${accredited.title.split(" ")[0]} accredited` : typeName}
                {s.yearStarted ? <span className="text-white/65">· Since {s.yearStarted}</span> : null}
              </p>
              <div
                className="cm-rise mt-7 sm:mt-6 [&_h1]:!font-sans [&_h1]:!text-[36px] [&_h1]:!font-extrabold [&_h1]:!leading-[1.06] [&_h1]:!tracking-tight [&_h1]:!text-white sm:[&_h1]:!text-[52px] lg:[&_h1]:!text-[58px] short:[&_h1]:!text-[46px] [&_p]:!mt-3 [&_p]:!text-white/80 [&_svg]:!text-tc-amber"
                style={{ ["--cm-delay" as string]: "120ms" }}
              >
                {seo.heading}
              </div>
              {s.tagline && (
                <p className="cm-rise mt-6 max-w-xl text-lg leading-relaxed text-white/85 sm:mt-5 sm:text-xl short:mt-4 short:text-lg" style={{ ["--cm-delay" as string]: "220ms" }}>
                  {s.tagline}
                </p>
              )}
              <div id="hero-actions" className="cm-rise mt-9 grid grid-cols-2 gap-4 sm:mt-8 sm:flex sm:flex-wrap sm:gap-3 short:mt-6" style={{ ["--cm-delay" as string]: "320ms" }}>
                <a
                  href="#appointment"
                  className="col-span-2 inline-flex min-h-[54px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-tc-amber px-7 font-bold text-tc-deep shadow-[0_16px_30px_-14px_rgb(244_162_97/0.9)] transition hover:-translate-y-0.5 hover:bg-tc-amber-2"
                >
                  <CalendarCheck aria-hidden className="size-5" /> Book appointment
                </a>
                {phone && (
                  <a
                    href={`tel:+${phone}`}
                    className="col-span-2 inline-flex min-h-[54px] items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 font-bold text-white ring-1 ring-white/45 transition hover:bg-white/10 hover:ring-white"
                  >
                    <Phone aria-hidden className="size-5" /> Call the {noun}
                  </a>
                )}
              </div>
              <ul
                className="cm-rise mt-10 hidden max-w-2xl divide-x divide-white/15 rounded-2xl bg-white/[0.07] ring-1 ring-white/15 backdrop-blur sm:grid sm:grid-cols-3 short:mt-7"
                style={{ ["--cm-delay" as string]: "420ms" }}
              >
                {quick.map((q) => (
                  <li key={q.label}>
                    <a href={q.href} {...(q.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})} className="group flex h-full items-center gap-3 p-4 transition hover:bg-white/5">
                      <q.icon aria-hidden className="size-5 shrink-0 text-tc-amber" />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1 text-sm font-bold">
                          {q.label} <ArrowRight aria-hidden className="size-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                        </span>
                        <span className="block truncate text-xs text-white/65">{q.text}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Stacked photo frame. */}
            <div className="cm-rise relative mx-auto w-full max-w-[560px] lg:max-w-none" style={{ ["--cm-delay" as string]: "220ms" }}>
              <span aria-hidden className="absolute inset-0 translate-x-4 translate-y-4 rotate-3 rounded-[2rem] bg-tc-amber/80" />
              <span aria-hidden className="absolute inset-0 -translate-x-3 -translate-y-3 -rotate-2 rounded-[2rem] bg-white/15 ring-1 ring-white/25" />
              <div className="relative isolate aspect-[5/4] overflow-hidden rounded-[2rem] bg-tc-teal-2 shadow-tc-lg ring-4 ring-white/90 lg:aspect-auto lg:h-[clamp(300px,calc(100svh-400px),500px)]">
                <HeroSlides slides={slides} slideClass="tc-slide" controlsClass="bottom-4 right-4" barClass="bg-white/50 hover:bg-white/80" pauseClass="text-white ring-white/50 hover:bg-white/20" />
              </div>
              {emergency && (
                <a href={`tel:+${emergency}`} className="tc-float absolute -bottom-6 -left-2 z-10 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 text-tc-text shadow-tc-lg sm:-left-8">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-tc-red text-white">
                    <Siren aria-hidden className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs font-bold uppercase tracking-[0.12em] text-tc-muted">Emergency 24×7</span>
                    <span className="block font-extrabold tabular-nums text-tc-deep">{formatPhone(emergency)}</span>
                  </span>
                </a>
              )}
              {s.insurance?.cashless && (
                <span className="tc-float-2 absolute -right-2 -top-5 z-10 hidden items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-tc-deep shadow-tc-lg sm:inline-flex sm:-right-6">
                  <ShieldCheck aria-hidden className="size-5 text-tc-teal" /> Cashless treatment
                </span>
              )}
            </div>
          </div>

          {/* Drifting wave into the page. */}
          <svg aria-hidden viewBox="0 0 2880 120" preserveAspectRatio="none" className="tc-wave pointer-events-none absolute bottom-0 left-0 h-14 w-[200%] text-white sm:h-20">
            <path fill="currentColor" d="M0 60C240 110 480 110 720 60S1200 10 1440 60s480 50 720 0 480-50 720 0V120H0Z" />
          </svg>
        </section>

        {/* ------------------------------------------------------ Highlights */}
        {highlights.length > 1 && (
          <section aria-label="At a glance" className="px-4 pb-6 pt-8 sm:px-6">
            <ul className={cn("mx-auto grid max-w-[1280px] grid-cols-2 gap-4", highlights.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
              {highlights.map((h, i) => (
                <li key={h.label} className="cm-reveal flex items-center gap-4 rounded-3xl bg-tc-foam p-5 ring-1 ring-tc-line" style={{ ["--cm-delay" as string]: `${i * 80}ms` }}>
                  <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-tc-teal shadow-tc sm:flex">
                    <h.icon aria-hidden className="size-6" strokeWidth={1.8} />
                  </span>
                  <span>
                    <span className="block text-3xl font-extrabold tracking-tight text-tc-deep sm:text-4xl">
                      <CountUp value={h.value} suffix={h.suffix} />
                    </span>
                    <span className="text-sm font-semibold text-tc-muted">{h.label}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24">
          <div className="mx-auto grid max-w-[1280px] items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
            <div className="cm-reveal cm-left relative pb-16 pr-10 sm:pr-24">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-tc-lg">
                <Image src={aboutMain.url} alt={aboutMain.alt} fill sizes="(min-width:1024px) 520px, 90vw" className="object-cover" />
              </div>
              {aboutSmall && (
                <div className="absolute bottom-0 right-0 aspect-square w-[46%] overflow-hidden rounded-[1.75rem] shadow-tc-lg ring-8 ring-white">
                  <Image src={aboutSmall.url} alt={aboutSmall.alt} fill sizes="260px" className="object-cover" />
                </div>
              )}
              {years && (
                <div className="absolute -left-2 top-6 rounded-2xl bg-tc-amber px-5 py-4 text-tc-deep shadow-tc-lg sm:-left-6">
                  <span className="block text-4xl font-extrabold leading-none">{years}+</span>
                  <span className="mt-1 block text-xs font-bold uppercase tracking-[0.14em]">years of care</span>
                </div>
              )}
            </div>
            <div className="min-w-0">
              <SectionHead id="about-title" eyebrow={`About the ${noun}`} title={s.yearStarted ? `Caring for ${area} since ${s.yearStarted}` : `Welcome to ${s.name}`} />
              <div className="cm-reveal -mt-6 space-y-4 text-[17px] leading-relaxed text-tc-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="text-lg font-semibold text-tc-deep">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              {s.facilities.length > 0 && (
                <ul className="cm-reveal mt-8 grid gap-3 sm:grid-cols-2" style={{ ["--cm-delay" as string]: "180ms" }}>
                  {s.facilities.slice(0, 6).map((f) => (
                    <li key={f.name} className="flex items-center gap-3 font-semibold text-tc-deep">
                      <CheckCircle2 aria-hidden className="size-5 shrink-0 text-tc-teal" /> {f.name}
                    </li>
                  ))}
                </ul>
              )}
              <div className="cm-reveal mt-8 flex flex-wrap gap-3" style={{ ["--cm-delay" as string]: "240ms" }}>
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-tc-teal px-6 font-bold text-white transition hover:-translate-y-0.5 hover:bg-tc-teal-2">
                  <CalendarCheck aria-hidden className="size-5" /> Book appointment
                </a>
                {shown("doctors") && s.doctors.length > 0 && (
                  <a href="#doctors" className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-bold text-tc-deep ring-1 ring-tc-line transition hover:ring-tc-teal">
                    Meet our doctors <ArrowRight aria-hidden className="size-4" />
                  </a>
                )}
              </div>
              <p className="cm-reveal mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-tc-muted" style={{ ["--cm-delay" as string]: "280ms" }}>
                {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && <span>{[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}</span>}
              </p>
            </div>
          </div>
        </section>
        )}

        {/* ----------------------------------------------------- Departments */}
        {shown("departments") && departments.length > 0 && (
          <section id="departments" aria-labelledby="departments-title" className="scroll-mt-24 bg-tc-foam px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1280px]">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <SectionHead id="departments-title" eyebrow="Departments" title="Expert care, department by department" />
                <a
                  href="#appointment"
                  className="cm-reveal mb-12 hidden min-h-12 shrink-0 items-center gap-2 self-start rounded-full bg-tc-teal lg:inline-flex px-6 font-bold text-white transition hover:bg-tc-teal-2 lg:self-auto"
                >
                  <CalendarCheck aria-hidden className="size-5" /> Book appointment
                </a>
              </div>
              <ul className={cn("grid grid-flow-row-dense gap-4 sm:grid-cols-2", layout.cols === 4 ? "lg:grid-cols-4" : layout.cols === 3 ? "lg:grid-cols-3" : "")}>
                {bento.map((d, i) => (
                  <li key={d.name} className={cn("cm-reveal", d.big && "sm:col-span-2 lg:row-span-2")} style={{ ["--cm-delay" as string]: `${(i % 4) * 70}ms` }}>
                    <article
                      className={cn(
                        "group relative flex h-full flex-col overflow-hidden rounded-3xl p-6 transition duration-300 hover:-translate-y-1 sm:p-7",
                        d.big ? "bg-tc-teal text-white shadow-tc-lg" : d.mint ? "bg-tc-amber-soft ring-1 ring-tc-amber/30" : "bg-white shadow-tc ring-1 ring-tc-line hover:shadow-tc-lg",
                      )}
                    >
                      {d.big && <d.Icon aria-hidden className="pointer-events-none absolute -bottom-10 -right-10 size-56 text-white/10" strokeWidth={1} />}
                      <span
                        className={cn(
                          "flex size-14 items-center justify-center rounded-2xl transition duration-300 group-hover:rotate-[-6deg]",
                          d.big ? "bg-white/15 text-tc-amber" : d.mint ? "bg-white text-tc-amber-2" : "bg-tc-mint text-tc-teal",
                        )}
                      >
                        <d.Icon aria-hidden className="size-7" strokeWidth={1.7} />
                      </span>
                      <h3 className={cn("mt-5 font-extrabold leading-snug tracking-tight", d.big ? "text-3xl" : "text-xl", d.big ? "text-white" : "text-tc-deep")}>{d.name}</h3>
                      {d.description && <p className={cn("mt-2 leading-relaxed", d.big ? "text-lg text-white/80" : "text-[15px] text-tc-muted")}>{d.description}</p>}
                      {d.big && (
                        <a
                          href="#appointment"
                          className="relative mt-6 inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-tc-amber px-5 text-sm font-bold text-tc-deep transition hover:bg-tc-amber-2"
                        >
                          <CalendarCheck aria-hidden className="size-4" /> Book in {d.name}
                        </a>
                      )}
                      {d.doctors.length > 0 && (
                        <p className={cn("mt-auto flex items-start gap-2 pt-5 text-sm font-semibold", d.big ? "text-white/90" : "text-tc-deep")}>
                          <Stethoscope aria-hidden className={cn("mt-0.5 size-4 shrink-0", d.big ? "text-tc-amber" : "text-tc-teal")} />
                          {d.doctors.map((x) => x.name).join(", ")}
                        </p>
                      )}
                    </article>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ------------------------------------------- Treatments and procedures */}
        {shown("treatments") && s.procedures.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead
                id="treatments-title"
                eyebrow="Treatments and procedures"
                title="What we treat, and how"
                intro="Read about each treatment we offer, what it involves and what recovery looks like."
              />
              <div className="cm-reveal">
                <TreatmentReader items={s.procedures} />
              </div>
            </div>
          </section>
        )}

        {/* -------------------------------------------------------- Services */}
        {shown("services") && groups.length > 0 && (
          <section id="services" aria-labelledby="services-title" className="scroll-mt-24 bg-tc-mint/60 px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead id="services-title" eyebrow="Services" title="Care we provide" center />
              <div className={cn("gap-6 md:columns-2", groups.length >= 3 && "lg:columns-3")}>
                {groups.map((g, gi) => (
                  <div key={g.group} className="cm-reveal mb-6 break-inside-avoid rounded-3xl bg-white p-6 shadow-tc sm:p-7" style={{ ["--cm-delay" as string]: `${(gi % 3) * 80}ms` }}>
                    <h3 className="flex items-center gap-3 border-b border-tc-line pb-4 text-lg font-extrabold text-tc-deep">
                      <span className="flex size-9 items-center justify-center rounded-xl bg-tc-amber text-sm font-extrabold text-tc-deep">{String(gi + 1).padStart(2, "0")}</span>
                      {g.group}
                    </h3>
                    <ul className="mt-4 space-y-4">
                      {g.items.map((it) => {
                        const Icon = SERVICE_ICONS[it.icon];
                        return (
                          <li key={it.name} className="flex gap-3">
                            <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-tc-teal" strokeWidth={1.8} />
                            <span>
                              <span className="block font-bold text-tc-deep">{it.name}</span>
                              <span className="mt-0.5 block text-[15px] leading-relaxed text-tc-muted">{it.text}</span>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead id="doctors-title" eyebrow="Our doctors" title={s.doctors.length === 1 ? "Your doctor" : "Meet our specialists"} />
              <div className="cm-reveal">
                <DoctorDirectory doctors={s.doctors} departments={departments} />
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ Emergency */}
        {emergency && (
          <section aria-labelledby="emergency-title" className="px-4 sm:px-6">
            <div className="relative isolate mx-auto grid max-w-[1280px] overflow-hidden rounded-[2rem] bg-tc-deep text-white shadow-tc-lg md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <span aria-hidden className="absolute -left-20 -top-20 -z-10 size-72 rounded-full bg-tc-aqua/25 blur-3xl" />
              <div className="cm-reveal cm-left p-8 sm:p-12">
                <p className="inline-flex items-center gap-2 rounded-full bg-tc-red px-3.5 py-1.5 text-sm font-bold">
                  <span aria-hidden className="tc-pulse size-2 rounded-full bg-white" /> Emergency
                </p>
                <h2 id="emergency-title" className="mt-5 text-[30px] font-extrabold leading-[1.1] tracking-tight sm:text-[42px]">
                  {s.is24x7 ? "Accident or injury? We're open 24×7" : "In an emergency, call us first"}
                </h2>
                <p className="mt-4 max-w-xl text-lg text-white/75">Call before you set out so the team is ready when you arrive. Keep the injured part still and bring any old reports.</p>
              </div>
              <div className="cm-reveal cm-right flex flex-col justify-center gap-3 bg-tc-red p-8 sm:p-12">
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-white/80">Emergency number</p>
                <a href={`tel:+${emergency}`} className="inline-flex items-center gap-3 text-3xl font-extrabold tabular-nums sm:text-4xl">
                  <Phone aria-hidden className="size-8" /> {formatPhone(emergency)}
                </a>
                <a
                  href={s.directionsUrl}
                  target="_blank"
                  rel="noopener"
                  className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full bg-white px-6 font-bold text-tc-red-2 transition hover:bg-tc-red-soft"
                >
                  <MapPin aria-hidden className="size-5" /> Directions
                </a>
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------- OPD, visiting hours and beds */}
        {shown("hours") && ((hasOpd || s.is24x7 || s.visitingHours || showBeds)) && (
          <section id="hours" aria-labelledby="hours-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead id="hours-title" eyebrow="Hours and beds" title="When to visit" center />
              <div className={cn("grid gap-6", (s.visitingHours || showBeds) && "lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]")}>
                <div className="cm-reveal rounded-3xl bg-white p-4 shadow-tc ring-1 ring-tc-line sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tc-line px-2 pb-5">
                    <div>
                      <p className="text-xl font-extrabold text-tc-deep">OPD hours</p>
                      {s.is24x7 && <p className="mt-1 text-sm font-bold text-tc-red-2">Emergency and admissions: 24×7</p>}
                    </div>
                    <OpenNow timings={s.timings} is24x7={s.is24x7 && !hasOpd} tone="light" />
                  </div>
                  {hasOpd ? (
                    <div className="pt-2">
                      <WeekBoard timings={s.timings} />
                    </div>
                  ) : (
                    <p className="p-8 text-center text-3xl font-extrabold text-tc-teal">{s.is24x7 ? "Open 24 hours, all 7 days" : "Please call for timings"}</p>
                  )}
                  {s.appointmentNote && <p className="mx-2 mt-4 rounded-2xl bg-tc-foam p-4 text-[15px] text-tc-text/85">{s.appointmentNote}</p>}
                </div>
                {(s.visitingHours || showBeds) && (
                  <div className="grid gap-6">
                    {s.visitingHours && (
                      <div className="cm-reveal cm-right rounded-3xl bg-tc-amber-soft p-7 ring-1 ring-tc-amber/30">
                        <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-tc-amber-2 shadow-tc">
                          <Users aria-hidden className="size-6" strokeWidth={1.8} />
                        </span>
                        <p className="mt-4 text-xl font-extrabold text-tc-deep">Visiting hours</p>
                        <p className="mt-2 leading-relaxed text-tc-text/85">{s.visitingHours}</p>
                      </div>
                    )}
                    {showBeds && (
                      <div className="cm-reveal cm-right rounded-3xl bg-tc-teal p-7 text-white shadow-tc-lg" style={{ ["--cm-delay" as string]: "100ms" }}>
                        <div className="flex items-center justify-between gap-4">
                          <p className="flex items-center gap-2 text-xl font-extrabold">
                            <BedDouble aria-hidden className="size-6 text-tc-amber" /> Beds
                          </p>
                          {s.beds!.total > 0 && <p className="text-4xl font-extrabold">{s.beds!.total}</p>}
                        </div>
                        {s.beds!.types.length > 0 && (
                          <ul className="mt-4 grid grid-cols-2 gap-2">
                            {s.beds!.types.map((b) => (
                              <li key={b.type} className="rounded-2xl bg-white/10 px-4 py-3">
                                <span className="block text-sm text-white/75">{b.type}</span>
                                {b.count !== undefined && <span className="text-2xl font-extrabold">{b.count}</span>}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ Facilities */}
        {shown("facilities") && ((s.facilities.length > 0 || s.equipment.length > 0)) && (
          <section id="facilities" aria-labelledby="facilities-title" className="relative isolate scroll-mt-24 overflow-hidden bg-tc-deep px-4 py-20 text-white sm:px-6 sm:py-24">
            <span aria-hidden className="absolute -right-32 top-10 -z-10 size-96 rounded-full bg-tc-aqua/20 blur-3xl" />
            <div className="mx-auto max-w-[1280px]">
              <SectionHead
                id="facilities-title"
                light
                eyebrow="Facilities"
                title={s.facilities.length && s.equipment.length ? "Facilities and equipment" : s.facilities.length ? `At the ${noun}` : "Equipment"}
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {s.facilities.map((f, i) => {
                    const Icon = placeIcon(f.name);
                    return (
                      <li
                        key={f.name}
                        className="cm-reveal flex gap-4 rounded-3xl bg-white/[0.06] p-6 ring-1 ring-white/10 transition hover:bg-white/10"
                        style={{ ["--cm-delay" as string]: `${(i % 3) * 80}ms` }}
                      >
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-tc-amber text-tc-deep">
                          <Icon aria-hidden className="size-6" strokeWidth={1.7} />
                        </span>
                        <span>
                          <span className="block text-lg font-extrabold">{f.name}</span>
                          {f.description && <span className="mt-1 block text-[15px] leading-relaxed text-white/70">{f.description}</span>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal", s.facilities.length > 0 && "mt-12")}>
                  <p className="text-sm font-bold uppercase tracking-[0.18em] text-tc-amber">Equipment</p>
                  <ul className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="flex items-start gap-2 rounded-2xl bg-white/10 px-3 py-2.5 text-sm font-semibold sm:items-center sm:rounded-full sm:px-4 sm:py-2">
                        <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-tc-amber sm:mt-0" /> {e.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ------------------------------------- Accreditations and insurance */}
        {shown("insurance") && ((s.awards.length > 0 || s.insurance)) && (
          <section id="insurance" aria-labelledby="trust-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead
                id="trust-title"
                eyebrow={s.awards.length && s.insurance ? "Accreditations and insurance" : s.awards.length ? "Accreditations" : "Insurance"}
                title={s.insurance?.cashless ? "Accredited care, cashless treatment" : "Registered and accredited"}
              />
              <div className={cn("grid gap-6", s.awards.length > 0 && s.insurance && "lg:grid-cols-2")}>
                {s.awards.length > 0 && (
                  <ul className="space-y-3">
                    {s.awards.map((a, i) => (
                      <li key={`${a.title}-${i}`} className="cm-reveal flex items-center gap-4 rounded-3xl bg-tc-foam p-5 ring-1 ring-tc-line" style={{ ["--cm-delay" as string]: `${i * 80}ms` }}>
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-tc-teal shadow-tc">
                          <Award aria-hidden className="size-6" strokeWidth={1.7} />
                        </span>
                        <span>
                          <span className="block font-extrabold text-tc-deep">{a.title}</span>
                          {(a.awardingBody || a.year) && <span className="text-sm text-tc-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {s.insurance && (
                  <div className="cm-reveal cm-right rounded-3xl bg-tc-teal p-7 text-white shadow-tc-lg sm:p-9">
                    <p className="flex items-center gap-3 text-2xl font-extrabold">
                      <ShieldCheck aria-hidden className="size-7 text-tc-amber" />
                      {s.insurance.cashless ? "Cashless treatment available" : "Insurance accepted"}
                    </p>
                    <p className="mt-2 text-white/75">Our insurance desk helps with pre-authorisation and claims.</p>
                    {insurers.length > 0 && (
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {insurers.map((p) => (
                          <li key={p} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/15">
                            {p}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-24 bg-tc-foam px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title={`Inside the ${noun}`} />
              <div className="cm-reveal [&_button]:!rounded-3xl">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="scroll-mt-20 px-4 py-20 sm:px-6 sm:py-24">
          <div className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
            <div className="cm-reveal cm-left">
              <SectionHead id="appointment-title" eyebrow="Appointments" title="Book an appointment" />
              <p className="-mt-6 text-[17px] leading-relaxed text-tc-muted">Choose a doctor and a time. The front desk will call you to confirm. For an emergency, please call.</p>
              <ul className="mt-8 space-y-3">
                {emergency && (
                  <li>
                    <a href={`tel:+${emergency}`} className="flex items-center gap-4 rounded-2xl bg-tc-red-soft p-3">
                      <span className="flex size-12 items-center justify-center rounded-xl bg-tc-red text-white">
                        <Siren aria-hidden className="size-5" />
                      </span>
                      <span>
                        <span className="block text-xs font-bold uppercase tracking-[0.14em] text-tc-red-2">Emergency 24×7</span>
                        <span className="block text-lg font-extrabold tabular-nums text-tc-deep">{formatPhone(emergency)}</span>
                      </span>
                    </a>
                  </li>
                )}
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="group flex items-center gap-4 p-1">
                      <span className="flex size-12 items-center justify-center rounded-xl bg-tc-mint text-tc-teal transition group-hover:bg-tc-teal group-hover:text-white">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="text-lg font-bold tabular-nums text-tc-deep">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="group flex items-center gap-4 p-1">
                      <span className="flex size-12 items-center justify-center rounded-xl bg-tc-mint text-tc-teal transition group-hover:bg-tc-teal group-hover:text-white">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      <span className="text-lg font-bold text-tc-deep">WhatsApp the {noun}</span>
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="group flex items-center gap-4 p-1">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-tc-mint text-tc-teal transition group-hover:bg-tc-teal group-hover:text-white">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 text-base font-bold text-tc-deep [overflow-wrap:anywhere] sm:text-lg">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right rounded-[2rem] bg-white p-5 shadow-tc-lg ring-1 ring-tc-line sm:p-9">
              <SiteAppointmentForm
                noun={s.kind === "hospital" ? "hospital" : "clinic"}
                siteId={s.id}
                siteName={s.name}
                doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))}
              />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="relative scroll-mt-24">
          <h2 id="contact-title" className="sr-only">
            Location
          </h2>
          <iframe title={`Map showing ${s.name}`} src={s.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[360px] w-full border-0 lg:h-[520px]" />
          <div className="px-4 sm:px-6 lg:pointer-events-none lg:absolute lg:inset-0">
            <div className="mx-auto flex h-full max-w-[1280px] items-center">
              <div className="cm-reveal -mt-16 w-full rounded-3xl bg-white p-7 shadow-tc-lg ring-1 ring-tc-line sm:p-9 lg:pointer-events-auto lg:mt-0 lg:max-w-md">
                <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.18em] text-tc-teal">
                  <span aria-hidden className="block h-[3px] w-8 rounded-full bg-tc-amber" /> Location
                </p>
                <p className="mt-3 text-2xl font-extrabold text-tc-deep">{s.name}</p>
                <address className="mt-4 flex gap-3 not-italic text-tc-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-tc-teal" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="mt-3 flex gap-3 text-tc-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-tc-teal" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="mt-3 flex gap-3 text-tc-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-tc-teal" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap gap-2">
                  <a
                    href={s.directionsUrl}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tc-teal px-5 text-sm font-bold text-white hover:bg-tc-teal-2"
                  >
                    <MapPin aria-hidden className="size-4" /> Get directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-tc-deep ring-1 ring-tc-line hover:ring-tc-teal">
                      <Phone aria-hidden className="size-4" /> Call
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Quick facts */}
        {shown("quick-facts") && (
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" eyebrow="Quick facts" title="Good to know" center />
            <div className="cm-reveal [&_dd]:!text-tc-muted [&_dl>div]:!rounded-3xl [&_dl>div]:!bg-tc-foam [&_dl>div]:!shadow-none [&_dl>div]:!ring-tc-line [&_dt]:!font-extrabold [&_dt]:!text-tc-deep">
              {seo.quickFacts}
            </div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="bg-tc-deep px-4 text-white sm:px-6">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col gap-6 border-b border-white/10 py-12 md:flex-row md:items-center md:justify-between">
            <p className="max-w-xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Back on your feet, with care close to home in {area}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-tc-amber px-6 font-bold text-tc-deep transition hover:-translate-y-0.5 hover:bg-tc-amber-2">
                <CalendarCheck aria-hidden className="size-5" /> Book appointment
              </a>
              {emergency && (
                <a
                  href={`tel:+${emergency}`}
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-tc-red px-6 font-bold tabular-nums transition hover:-translate-y-0.5 hover:bg-tc-red-2"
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
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-xl object-cover" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-xl bg-white/10 text-lg font-extrabold">{initials(s.name)}</span>
                )}
                <span>
                  <span className="block text-xl font-extrabold leading-tight">{s.name}</span>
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
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-tc-amber">Explore</p>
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
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-tc-amber">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {emergency && (
                  <li className="flex items-center gap-2.5">
                    <Siren aria-hidden className="size-4 text-tc-red" />
                    <a href={`tel:+${emergency}`} className="font-bold text-white">
                      Emergency {formatPhone(emergency)}
                    </a>
                  </li>
                )}
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-tc-amber" />
                    <a href={`tel:+${p}`} className="hover:text-white">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-tc-amber" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-white">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-tc-amber" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-tc-amber">Hours</p>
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
          className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-tc-deep/95 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-full sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-2">
            {emergency ? (
              <li>
                <a href={`tel:+${emergency}`} className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full bg-tc-red text-xs font-bold text-white">
                  <Siren aria-hidden className="size-5" /> Emergency
                </a>
              </li>
            ) : (
              wa && (
                <li>
                  <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 flex-col items-center justify-center gap-0.5 text-xs font-bold text-white">
                    <MessageCircle aria-hidden className="size-5 text-tc-amber" /> WhatsApp
                  </a>
                </li>
              )
            )}
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 flex-col items-center justify-center gap-0.5 text-xs font-bold text-white">
                  <Phone aria-hidden className="size-5 text-tc-amber" /> Call
                </a>
              </li>
            )}
            <li className={cn(!phone || (!emergency && !wa) ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full bg-tc-amber text-xs font-bold text-tc-deep">
                <CalendarCheck aria-hidden className="size-5" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
