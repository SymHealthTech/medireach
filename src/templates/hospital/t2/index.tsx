import { pickAboutPhoto, siteStockFor, stockHero } from "@/templates/design-photos";
import { hospitalPhotoGroup } from "@/templates/shared/specialty-photos";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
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
import { DepartmentGrid, DoctorDirectory, FindDoctor, TreatmentArticles } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Hospital design 1 — "Prime Care" (hospital slot t2). Calm and trustworthy:
 * deep navy and steel blue, fresh green for booking, red only for emergency;
 * bold Plus Jakarta Sans headings.
 *
 * Emergency strip with the 24×7 number always at the top; white sticky nav
 * with Emergency and Book buttons; hero over photos that wipe in from the
 * right, with a "Find a doctor" card and four quick-action tiles that fit
 * the first screen; count-up figures; about with accreditations; departments
 * explorer (tabs with their doctors); treatments and procedures showcase
 * (photos the hospital named and described); services by category; doctors
 * directory with department filters; emergency band; beds, OPD and visiting
 * hours; facilities and equipment; accreditations and cashless insurers;
 * gallery; appointment form; map; quick facts; dark footer with the hospital
 * login; phone bar with Emergency / Call / Book.
 *
 * Every section hides itself when empty. Presentation only: H1, intro,
 * quick facts and JSON-LD come from SiteView. NMC: no ratings,
 * reviews, testimonials, before/after or superiority claims. Shared parts
 * (open badge, week table, form, back to top, hero photos) come from Bright
 * Care, re-coloured by `.pc-theme`.
 */

const DESIGN = "prime-care";

/** Facility icon: theatre, ICU and similar rooms get the department icons; the rest the shared facility icons. */
function placeIcon(name: string) {
  if (/theatre|\bOT\b/i.test(name)) return Scissors;
  const dep = departmentIcon(name);
  return dep !== Stethoscope ? dep : facilityIcon(name);
}

function SectionHead({ eyebrow, title, intro, id, light, center = true }: { eyebrow: string; title: string; intro?: string; id: string; light?: boolean; center?: boolean }) {
  return (
    <div className={cn("cm-reveal mb-12 max-w-2xl", center && "mx-auto text-center")}>
      <p className={cn("text-sm font-bold uppercase tracking-[0.18em]", light ? "text-pc-green" : "text-pc-green-2")}>{eyebrow}</p>
      <h2 id={id} className={cn("mt-3 text-[30px] font-extrabold leading-[1.12] tracking-tight sm:text-[42px]", light ? "text-white" : "text-pc-navy")}>
        {title}
      </h2>
      <span aria-hidden className={cn("pc-bar mt-5 block h-1 w-14 rounded-full bg-pc-green", center && "mx-auto")} />
      {intro && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/75" : "text-pc-muted")}>{intro}</p>}
    </div>
  );
}

export default function HospitalPrimeCare({ site: s, seo }: SiteTemplateProps) {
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
        .map((line) => ({
          days: line.split(" · ")[0]!,
          hours: line.split(" · ")[1] ?? "",
        }))
    : [];
  const groups = serviceGroups(s);
  const departments = s.departments;
  // Single-specialty hospitals (maternity, children's…) get that specialty's slideshow.
  const STOCK = siteStockFor(DESIGN, hospitalPhotoGroup(s.category?.slug));
  const slides = [...(s.coverPhoto ? [{ src: s.coverPhoto.url, alt: s.coverPhoto.alt }] : []), ...stockHero(STOCK.hero, s.designPhotos)].slice(0, 4);
  const aboutPhoto = pickAboutPhoto("about", s.designPhotos, s.gallery[0], STOCK.about!);
  const insurers = s.insurance?.providers ?? [];
  const icuBeds = s.beds?.types.find((b) => /icu|intensive/i.test(b.type))?.count;
  const showBeds = Boolean(s.beds && (s.beds.total || s.beds.types.length));
  const nabh = s.awards.find((a) => /nabh|jci|nabl|iso/i.test(`${a.title} ${a.awardingBody ?? ""}`));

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
    ...(showBeds || hasOpd || s.visitingHours ? [{ label: "Beds and hours", href: "#hours" }] : []),
    ...(s.facilities.length || s.equipment.length ? [{ label: "Facilities", href: "#facilities" }] : []),
    ...(s.awards.length || s.insurance ? [{ label: "Insurance", href: "#insurance" }] : []),
    ...(s.gallery.length ? [{ label: "Gallery", href: "#gallery" }] : []),
  ]);
  const figures = [
    ...(years ? [{ value: years, suffix: "+", label: "Years of care" }] : []),
    ...(s.doctors.length
      ? [
          {
            value: s.doctors.length,
            suffix: "",
            label: s.doctors.length === 1 ? "Specialist doctor" : "Specialist doctors",
          },
        ]
      : []),
    ...(departments.length ? [{ value: departments.length, suffix: "", label: "Departments" }] : []),
    ...(s.beds?.total ? [{ value: s.beds.total, suffix: "", label: "Beds" }] : []),
    ...(icuBeds ? [{ value: icuBeds, suffix: "", label: "ICU beds" }] : []),
  ].slice(0, 4);
  // Quick links skip sections the owner hid.
  const tiles = visibleLinks(s.hiddenSections, [
    ...(emergency
      ? [
          {
            title: "Emergency 24×7",
            text: formatPhone(emergency),
            href: `tel:+${emergency}`,
            icon: Siren,
            tone: "red" as const,
          },
        ]
      : []),
    {
      title: "Book appointment",
      text: hasOpd ? "OPD by appointment" : "Send a request",
      href: "#appointment",
      icon: CalendarCheck,
      tone: "green" as const,
    },
    ...(s.doctors.length
      ? [
          {
            title: "Find a doctor",
            text: `${s.doctors.length} specialist${s.doctors.length === 1 ? "" : "s"}`,
            href: "#doctors",
            icon: Stethoscope,
            tone: "blue" as const,
          },
        ]
      : []),
    ...(s.insurance?.cashless
      ? [
          {
            title: "Cashless insurance",
            text: insurers.length ? `${insurers.length} insurers and TPAs` : "Ask our insurance desk",
            href: "#insurance",
            icon: ShieldCheck,
            tone: "blue" as const,
          },
        ]
      : showBeds
        ? [
            {
              title: "Beds and admission",
              text: `${s.beds!.total} beds`,
              href: "#hours",
              icon: BedDouble,
              tone: "blue" as const,
            },
          ]
        : [
            {
              title: "Directions",
              text: `${area}, ${city}`,
              href: s.directionsUrl,
              icon: MapPin,
              tone: "blue" as const,
            },
          ]),
  ]).slice(0, 4);
  const toneCls = {
    red: "bg-pc-red text-white",
    green: "bg-pc-green text-white",
    blue: "bg-pc-sky text-pc-blue",
  };

  return (
    <div id="top" className="pc-theme overflow-x-clip bg-white font-sans text-pc-text">
      <RevealObserver rootId="top" />

      {/* ----------------------------------------------- Emergency strip */}
      <div className="bg-pc-deep text-white">
        <div className="mx-auto flex h-10 max-w-[1280px] items-center justify-center gap-6 px-4 text-sm sm:justify-between sm:px-6">
          {emergency ? (
            <a href={`tel:+${emergency}`} className="inline-flex items-center gap-2.5 font-semibold">
              <span aria-hidden className="pc-pulse size-2.5 rounded-full bg-pc-red" />
              <span>24×7 Emergency</span>
              <span className="font-extrabold tabular-nums text-white">{formatPhone(emergency)}</span>
            </a>
          ) : (
            <span className="font-semibold">
              {typeName} · {area}, {city}
            </span>
          )}
          <div className="hidden items-center gap-6 text-white/75 sm:flex">
            {hourLines[0] && (
              <span className="hidden items-center gap-2 md:inline-flex">
                <Clock aria-hidden className="size-4 text-pc-green" /> OPD {hourLines[0].days} · {hourLines[0].hours}
              </span>
            )}
            {s.email && (
              <a href={`mailto:${s.email}`} className="hidden items-center gap-2 hover:text-white lg:inline-flex">
                <Mail aria-hidden className="size-4 text-pc-green" /> {s.email}
              </a>
            )}
            {phone && (
              <a href={`tel:+${phone}`} className="inline-flex items-center gap-2 hover:text-white">
                <Phone aria-hidden className="size-4 text-pc-green" /> {formatPhone(phone)}
              </a>
            )}
          </div>
        </div>
      </div>

      <Nav name={s.name} tagline={`${typeName} · ${area}`} logo={s.logo} initials={initials(s.name)} links={nav} emergencyPhone={emergency} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate z-20 flex min-h-[calc(100svh-250px)] flex-col text-white sm:min-h-0 lg:min-h-[min(860px,calc(100svh-178px))]">
          <HeroSlides
            slides={slides}
            slideClass="pc-slide"
            imageClass="grayscale"
            controlsClass="bottom-[200px] right-6 lg:bottom-[100px] lg:right-auto lg:left-[max(1.5rem,calc((100vw-1280px)/2+1.5rem))]"
            barClass="bg-white/35 hover:bg-white/60"
          />
          {/* Black-and-white photos under one even navy veil: the same shade on every screen whatever part of the photo shows. */}
          <div aria-hidden className="absolute inset-0 z-[3] bg-pc-deep/75" />

          <div className="relative z-10 mx-auto grid w-full max-w-[1280px] flex-1 items-center gap-10 px-4 pb-12 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_360px] lg:py-6 xl:gap-16 short:py-4">
            <div className="min-w-0">
              <p className="cm-rise inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-white/90 ring-1 ring-white/20 backdrop-blur sm:text-sm">
                {[
                  ...(nabh
                    ? [
                        {
                          key: "acc",
                          node: (
                            <span className="inline-flex items-center gap-1.5 text-[#6ee7b7]">
                              <BadgeCheck aria-hidden className="size-4" /> {nabh.title.split(" ")[0]} accredited
                            </span>
                          ),
                        },
                      ]
                    : []),
                  {
                    key: "since",
                    node: <span>{s.yearStarted ? `Since ${s.yearStarted}` : typeName}</span>,
                  },
                  ...(s.beds?.total
                    ? [
                        {
                          key: "beds",
                          node: <span className="hidden sm:inline">{s.beds.total} beds</span>,
                        },
                      ]
                    : []),
                ].map((x, i) => (
                  <span key={x.key} className={cn("inline-flex items-center gap-2.5", x.key === "beds" && "hidden sm:inline-flex")}>
                    {i > 0 && <span aria-hidden className="size-1 rounded-full bg-white/50" />}
                    {x.node}
                  </span>
                ))}
              </p>
              <div
                className="cm-rise mt-6 [&_h1]:!font-sans [&_h1]:!text-[36px] [&_h1]:!font-extrabold [&_h1]:!leading-[1.06] [&_h1]:!tracking-tight [&_h1]:!text-white sm:[&_h1]:!text-[54px] lg:[&_h1]:!text-[62px] short:[&_h1]:!text-[48px] [&_p]:!text-white/80 [&_svg]:!text-pc-green"
                style={{ ["--cm-delay" as string]: "120ms" }}
              >
                {seo.heading}
              </div>
              {s.tagline && (
                <p className="cm-rise mt-5 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl short:mt-3 short:text-lg" style={{ ["--cm-delay" as string]: "220ms" }}>
                  {s.tagline}
                </p>
              )}
              <div id="hero-actions" className="cm-rise mt-8 grid max-w-md grid-cols-2 gap-3 sm:flex sm:max-w-none sm:flex-wrap short:mt-6" style={{ ["--cm-delay" as string]: "320ms" }}>
                <a
                  href="#appointment"
                  className="col-span-2 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-lg bg-pc-green px-7 font-bold text-white shadow-[0_16px_30px_-14px_rgb(30_158_106/0.95)] transition hover:-translate-y-0.5 hover:bg-pc-green-2"
                >
                  <CalendarCheck aria-hidden className="size-5" strokeWidth={2.2} /> Book appointment
                </a>
                {emergency && (
                  <a
                    href={`tel:+${emergency}`}
                    className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-lg bg-pc-red px-6 font-bold text-white transition hover:-translate-y-0.5 hover:bg-pc-red-2"
                  >
                    <Siren aria-hidden className="size-5" strokeWidth={2.2} /> Emergency
                  </a>
                )}
                {phone && (
                  <a
                    href={`tel:+${phone}`}
                    className={cn(
                      "inline-flex min-h-[54px] items-center justify-center gap-2 rounded-lg px-6 font-bold text-white ring-1 ring-white/45 transition hover:bg-white/10 hover:ring-white",
                      !emergency && "col-span-2",
                    )}
                  >
                    <Phone aria-hidden className="size-5" strokeWidth={2.2} />
                    <span>
                      Call<span className="hidden sm:inline"> the {noun}</span>
                    </span>
                  </a>
                )}
              </div>
            </div>
            {s.doctors.length > 0 && (
              <div className="cm-rise hidden lg:block" style={{ ["--cm-delay" as string]: "260ms" }}>
                <FindDoctor departments={departments} doctors={s.doctors} doctorsShown={shown("doctors")} />
              </div>
            )}
          </div>

          {/* Quick actions: inside the hero so they are always on the first screen. */}
          <div className="relative z-10 mx-auto hidden w-full max-w-[1280px] px-4 pb-6 sm:block sm:px-6 lg:pb-7 short:pb-5">
            <ul
              className={cn(
                "grid grid-cols-2 gap-3 lg:gap-0 lg:overflow-hidden lg:rounded-2xl lg:bg-white lg:shadow-pc-lg",
                tiles.length === 4 ? "lg:grid-cols-4" : tiles.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2",
              )}
            >
              {tiles.map((t, i) => (
                <li key={t.title} className={cn("cm-rise", tiles.length === 3 && i === 2 && "col-span-2 lg:col-span-1")} style={{ ["--cm-delay" as string]: `${380 + i * 80}ms` }}>
                  <a
                    href={t.href}
                    {...(t.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
                    className="group flex h-full items-center gap-3 rounded-xl bg-white p-3.5 text-pc-text shadow-pc transition hover:bg-pc-ice sm:gap-4 sm:p-4 lg:rounded-none lg:border-l lg:border-pc-line lg:px-6 lg:py-5 lg:shadow-none lg:first:border-l-0"
                  >
                    <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-105 sm:size-12", toneCls[t.tone])}>
                      <t.icon aria-hidden className="size-5 sm:size-6" strokeWidth={1.9} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-extrabold leading-tight text-pc-navy sm:text-base">{t.title}</span>
                      <span className={cn("mt-0.5 block truncate text-xs font-semibold sm:text-sm", t.tone === "red" ? "tabular-nums text-pc-red-2" : "text-pc-muted")}>{t.text}</span>
                    </span>
                    <ArrowRight aria-hidden className="ml-auto hidden size-4 shrink-0 text-pc-muted transition group-hover:translate-x-0.5 group-hover:text-pc-navy xl:block" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* --------------------------------------------------------- Figures */}
        {figures.length > 1 && (
          <section aria-label="At a glance" className="border-b border-pc-line bg-white px-4 sm:px-6">
            <ul className={cn("mx-auto grid max-w-[1280px] grid-cols-2 py-8 sm:py-10", figures.length === 4 ? "lg:grid-cols-4" : figures.length === 3 ? "lg:grid-cols-3" : "")}>
              {figures.map((f, i) => (
                <li
                  key={f.label}
                  className={cn("cm-reveal px-4 py-3 text-center lg:border-l lg:border-pc-line lg:first:border-l-0", i % 2 === 1 && "border-l border-pc-line lg:border-l")}
                  style={{ ["--cm-delay" as string]: `${i * 90}ms` }}
                >
                  <span className="block text-4xl font-extrabold tracking-tight text-pc-navy sm:text-5xl">
                    <CountUp value={f.value} suffix={f.suffix} />
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-pc-muted">{f.label}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1280px]">
            <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
              <div className="cm-reveal cm-left relative mx-auto w-full max-w-[480px]">
                <span aria-hidden className="absolute -left-4 -top-4 size-40 rounded-2xl bg-pc-sky" />
                <span aria-hidden className="absolute -bottom-4 -right-4 size-32 rounded-2xl bg-[radial-gradient(circle,rgb(30_158_106/0.35)_2px,transparent_2.5px)] [background-size:14px_14px]" />
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-pc-lg">
                  <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 460px, 90vw" className="object-cover" />
                </div>
                <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl bg-white p-4 pr-6 shadow-pc-lg ring-1 ring-pc-line sm:-left-6">
                  {s.logo ? (
                    <Image src={s.logo.url} alt={s.logo.alt} width={56} height={56} className="size-14 rounded-xl object-cover" />
                  ) : (
                    <span className="flex size-14 items-center justify-center rounded-xl bg-pc-navy text-lg font-extrabold text-white">{initials(s.name)}</span>
                  )}
                  <span>
                    {years ? (
                      <>
                        <span className="block text-2xl font-extrabold leading-none text-pc-navy">{years}+ years</span>
                        <span className="mt-1 block text-sm font-semibold text-pc-muted">caring for {area}</span>
                      </>
                    ) : (
                      <>
                        <span className="block text-lg font-extrabold leading-tight text-pc-navy">{s.name}</span>
                        <span className="mt-0.5 block text-sm font-semibold text-pc-muted">{area}</span>
                      </>
                    )}
                  </span>
                </div>
              </div>
              <div className="min-w-0">
                <div className="cm-reveal">
                  <p className="text-sm font-bold uppercase tracking-[0.18em] text-pc-green-2">About the {noun}</p>
                  <h2 id="about-title" className="mt-3 text-[30px] font-extrabold leading-[1.12] tracking-tight text-pc-navy sm:text-[42px]">
                    {s.yearStarted ? `Caring for ${area} since ${s.yearStarted}` : `Welcome to ${s.name}`}
                  </h2>
                  <span aria-hidden className="pc-bar mt-5 block h-1 w-14 rounded-full bg-pc-green" />
                </div>
                <div className="cm-reveal mt-6 space-y-4 text-[17px] leading-relaxed text-pc-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                  <div className="text-lg font-semibold text-pc-navy">{seo.intro}</div>
                  {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
                </div>
                {s.awards.length > 0 && (
                  <ul className="cm-reveal mt-8 flex flex-wrap gap-2.5" style={{ ["--cm-delay" as string]: "180ms" }}>
                    {s.awards.slice(0, 4).map((a, i) => (
                      <li key={`${a.title}-${i}`} className="inline-flex items-center gap-2 rounded-full bg-pc-mint px-3.5 py-2 text-sm font-bold text-pc-green-2">
                        <BadgeCheck aria-hidden className="size-4" /> {a.title}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="cm-reveal mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-pc-muted" style={{ ["--cm-delay" as string]: "240ms" }}>
                  {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                  {s.registration?.number && <span>{[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}</span>}
                </div>
                <div className="cm-reveal mt-8 flex flex-wrap gap-3" style={{ ["--cm-delay" as string]: "300ms" }}>
                  <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-pc-navy px-6 font-bold text-white transition hover:-translate-y-0.5 hover:bg-pc-blue">
                    <CalendarCheck aria-hidden className="size-5" /> Book appointment
                  </a>
                  {shown("doctors") && s.doctors.length > 0 && (
                    <a href="#doctors" className="inline-flex min-h-12 items-center gap-2 rounded-lg px-6 font-bold text-pc-navy ring-1 ring-pc-line transition hover:ring-pc-blue">
                      Meet our doctors <ArrowRight aria-hidden className="size-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* ----------------------------------------------------- Departments */}
        {shown("departments") && departments.length > 0 && (
          <section id="departments" aria-labelledby="departments-title" className="scroll-mt-24 bg-pc-ice px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead
                id="departments-title"
                eyebrow="Departments"
                title="Specialists under one roof"
                intro={`${departments.length} departments working as one team, with specialists for every stage of care.`}
              />
              <div className="cm-reveal">
                <DepartmentGrid departments={departments} phone={phone} doctorsShown={shown("doctors")} />
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------- Treatments and procedures */}
        {shown("treatments") && s.procedures.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead
                id="treatments-title"
                eyebrow="Treatments and procedures"
                title={`What we do at ${s.name}`}
                intro="Operations, treatments and care done here, and what to expect from each."
              />
              <div className="cm-reveal">
                <TreatmentArticles items={s.procedures} />
              </div>
            </div>
          </section>
        )}

        {/* -------------------------------------------------------- Services */}
        {shown("services") && groups.length > 0 && (
          <section id="services" aria-labelledby="services-title" className={cn("scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28", s.procedures.length ? "bg-pc-ice" : "bg-white")}>
            <div className="mx-auto max-w-[1280px]">
              <SectionHead id="services-title" eyebrow="Services" title="Care we provide" />
              <ul className={cn("grid gap-5 md:grid-cols-2", groups.length >= 3 && "lg:grid-cols-3")}>
                {groups.map((g, gi) => {
                  const GIcon = departmentIcon(g.group);
                  return (
                    <li key={g.group} className="cm-reveal rounded-2xl bg-white p-6 shadow-pc ring-1 ring-pc-line sm:p-7" style={{ ["--cm-delay" as string]: `${(gi % 3) * 90}ms` }}>
                      <div className="flex items-center gap-3 border-b border-pc-line pb-4">
                        <span className="flex size-11 items-center justify-center rounded-xl bg-pc-navy text-white">
                          <GIcon aria-hidden className="size-5" strokeWidth={1.9} />
                        </span>
                        <h3 className="text-lg font-extrabold tracking-tight text-pc-navy">{g.group}</h3>
                      </div>
                      <ul className="mt-4 space-y-4">
                        {g.items.map((it) => {
                          const Icon = SERVICE_ICONS[it.icon];
                          return (
                            <li key={it.name} className="flex gap-3">
                              <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-pc-green" strokeWidth={1.9} />
                              <span>
                                <span className="block font-bold text-pc-text">{it.name}</span>
                                <span className="mt-0.5 block text-[15px] leading-relaxed text-pc-muted">{it.text}</span>
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead
                id="doctors-title"
                eyebrow="Our doctors"
                title={s.doctors.length === 1 ? "Your doctor" : "Meet our specialists"}
                intro={departments.length ? "Filter by department and book with the doctor you want to see." : undefined}
              />
              <div className="cm-reveal">
                <DoctorDirectory doctors={s.doctors} departments={departments} />
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ Emergency */}
        {emergency && (
          <section aria-labelledby="emergency-title" className="relative isolate overflow-hidden bg-pc-deep px-4 py-16 text-white sm:px-6 sm:py-20">
            <svg aria-hidden viewBox="0 0 1200 200" preserveAspectRatio="none" className="absolute inset-x-0 top-1/2 -z-10 h-40 w-full -translate-y-1/2 opacity-30">
              <path className="bc-ecg" d="M0 100 H380 L410 100 L430 40 L455 170 L480 70 L500 100 H700 L720 100 L740 60 L760 140 L780 100 H1200" fill="none" stroke="#d93636" strokeWidth="3" />
            </svg>
            <div aria-hidden className="absolute -left-24 top-1/2 -z-10 size-72 -translate-y-1/2 rounded-full bg-pc-red/20 blur-3xl" />
            <div className="mx-auto flex max-w-[1280px] flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="cm-reveal cm-left max-w-3xl">
                <p className="inline-flex items-center gap-2 rounded-full bg-pc-red px-3.5 py-1.5 text-sm font-bold">
                  <span aria-hidden className="size-2 rounded-full bg-white" /> Emergency
                </p>
                <h2 id="emergency-title" className="mt-5 text-[30px] font-extrabold leading-[1.1] tracking-tight sm:text-[44px]">
                  {s.is24x7 ? "Emergency care, 24 hours a day" : "In an emergency, call us first"}
                </h2>
                <p className="mt-4 text-lg text-white/75">
                  Call before you set out so the emergency team is ready when you arrive
                  {icuBeds ? `. ICU with ${icuBeds} bed${icuBeds === 1 ? "" : "s"} on site.` : "."}
                </p>
              </div>
              <div className="cm-reveal cm-right flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col xl:flex-row">
                <a
                  href={`tel:+${emergency}`}
                  className="inline-flex min-h-16 items-center justify-center gap-3 rounded-xl bg-pc-red px-7 text-xl font-extrabold tabular-nums shadow-[0_18px_40px_-16px_rgb(217_54_54/0.9)] transition hover:-translate-y-0.5 hover:bg-pc-red-2"
                >
                  <Phone aria-hidden className="size-6" /> {formatPhone(emergency)}
                </a>
                <a
                  href={s.directionsUrl}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-16 items-center justify-center gap-2 rounded-xl px-6 font-bold ring-1 ring-white/35 transition hover:bg-white/10"
                >
                  <MapPin aria-hidden className="size-5" /> Directions
                </a>
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------- Beds, OPD and visiting hours */}
        {shown("hours") && ((showBeds || hasOpd || s.is24x7 || s.visitingHours)) && (
          <section id="hours" aria-labelledby="hours-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead id="hours-title" eyebrow="Beds and hours" title="Admission, OPD and visiting hours" />
              <div className={cn("grid gap-6", showBeds ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]" : "")}>
                {showBeds && (
                  <div className="cm-reveal cm-left flex flex-col rounded-2xl bg-pc-navy p-7 text-white shadow-pc-lg sm:p-9">
                    <div className="flex items-center gap-3">
                      <span className="flex size-12 items-center justify-center rounded-xl bg-white/10 text-pc-green">
                        <BedDouble aria-hidden className="size-6" strokeWidth={1.8} />
                      </span>
                      <p className="text-xl font-extrabold">Beds</p>
                    </div>
                    {s.beds!.total > 0 && (
                      <p className="mt-6 text-6xl font-extrabold tracking-tight">
                        <CountUp value={s.beds!.total} />
                        <span className="ml-2 text-xl font-bold text-white/60">beds</span>
                      </p>
                    )}
                    {s.beds!.types.length > 0 && (
                      <ul className="mt-6 space-y-4">
                        {s.beds!.types.map((b) => (
                          <li key={b.type}>
                            <div className="flex items-baseline justify-between gap-3 text-sm">
                              <span className="font-semibold text-white/85">{b.type}</span>
                              {b.count !== undefined && <span className="font-extrabold tabular-nums">{b.count}</span>}
                            </div>
                            {b.count !== undefined && s.beds!.total > 0 && (
                              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-pc-green to-[#5fd3a2]"
                                  style={{
                                    width: `${Math.max(6, Math.round((b.count / s.beds!.total) * 100))}%`,
                                  }}
                                />
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    {s.visitingHours && (
                      <div className="mt-auto border-t border-white/10 pt-6">
                        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-pc-green">
                          <Users aria-hidden className="size-4" /> Visiting hours
                        </p>
                        <p className="mt-2 leading-relaxed text-white/85">{s.visitingHours}</p>
                      </div>
                    )}
                  </div>
                )}
                <div className="cm-reveal cm-right rounded-2xl bg-white p-4 shadow-pc ring-1 ring-pc-line sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-pc-line px-2 pb-5">
                    <div>
                      <p className="text-xl font-extrabold text-pc-navy">OPD hours</p>
                      {s.is24x7 && <p className="mt-1 text-sm font-bold text-pc-red-2">Emergency and admissions: 24×7</p>}
                    </div>
                    <OpenNow timings={s.timings} is24x7={s.is24x7 && !hasOpd} tone="light" />
                  </div>
                  {hasOpd ? (
                    <div className="pt-2">
                      <WeekBoard timings={s.timings} />
                    </div>
                  ) : (
                    <p className="p-8 text-center text-3xl font-extrabold text-pc-blue">{s.is24x7 ? "Open 24 hours, all 7 days" : "Please call for timings"}</p>
                  )}
                  {s.appointmentNote && <p className="mx-2 mt-4 rounded-xl bg-pc-ice p-4 text-[15px] text-pc-text/85">{s.appointmentNote}</p>}
                  {!showBeds && s.visitingHours && (
                    <p className="mx-2 mt-3 rounded-xl bg-pc-mint/60 p-4 text-[15px] text-pc-text/85">
                      <span className="font-bold text-pc-green-2">Visiting hours: </span>
                      {s.visitingHours}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ Facilities */}
        {shown("facilities") && ((s.facilities.length > 0 || s.equipment.length > 0)) && (
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 bg-pc-ice px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead
                id="facilities-title"
                eyebrow="Facilities"
                title={s.facilities.length && s.equipment.length ? "Facilities and equipment" : s.facilities.length ? `At the ${noun}` : "Equipment"}
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {s.facilities.map((f, i) => {
                    const Icon = placeIcon(f.name);
                    return (
                      <li
                        key={f.name}
                        className="cm-reveal group flex gap-4 rounded-2xl bg-white p-6 shadow-pc ring-1 ring-pc-line transition hover:-translate-y-1 hover:shadow-pc-lg"
                        style={{
                          ["--cm-delay" as string]: `${(i % 3) * 90}ms`,
                        }}
                      >
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-pc-sky text-pc-blue transition group-hover:bg-pc-blue group-hover:text-white">
                          <Icon aria-hidden className="size-6" strokeWidth={1.7} />
                        </span>
                        <span>
                          <span className="block text-lg font-extrabold text-pc-navy">{f.name}</span>
                          {f.description && <span className="mt-1 block text-[15px] leading-relaxed text-pc-muted">{f.description}</span>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal text-center", s.facilities.length > 0 && "mt-12")}>
                  <p className="text-sm font-bold uppercase tracking-[0.18em] text-pc-muted">Equipment</p>
                  <ul className="mt-5 grid grid-cols-2 gap-2 text-left sm:flex sm:flex-wrap sm:justify-center sm:gap-2.5">
                    {s.equipment.map((e) => (
                      <li
                        key={e.name}
                        className="flex items-start gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-bold text-pc-navy ring-1 ring-pc-line sm:items-center sm:rounded-full sm:px-4 sm:py-2"
                      >
                        <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-pc-green sm:mt-0" /> {e.name}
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
          <section id="insurance" aria-labelledby="trust-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead
                id="trust-title"
                eyebrow={s.awards.length && s.insurance ? "Accreditations and insurance" : s.awards.length ? "Accreditations" : "Insurance"}
                title={s.insurance?.cashless ? "Accredited care, cashless treatment" : s.awards.length ? "Registered and accredited" : "Insurance"}
              />
              {s.awards.length > 0 && (
                <ul className="flex flex-wrap justify-center gap-5">
                  {s.awards.map((a, i) => (
                    <li
                      key={`${a.title}-${i}`}
                      className="cm-reveal cm-zoom flex w-full max-w-[300px] items-center gap-4 rounded-2xl bg-white p-5 shadow-pc ring-1 ring-pc-line sm:w-[300px]"
                      style={{ ["--cm-delay" as string]: `${i * 90}ms` }}
                    >
                      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-pc-mint text-pc-green-2 ring-4 ring-pc-mint/50">
                        <Award aria-hidden className="size-7" strokeWidth={1.6} />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-extrabold leading-snug text-pc-navy">{a.title}</span>
                        {(a.awardingBody || a.year) && <span className="mt-0.5 block text-sm text-pc-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {s.insurance && (
                <div className={cn("cm-reveal overflow-hidden rounded-2xl bg-pc-navy text-white shadow-pc-lg", s.awards.length > 0 && "mt-12")}>
                  <div className="flex flex-col gap-4 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
                    <div className="flex items-center gap-4">
                      <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-pc-green">
                        <ShieldCheck aria-hidden className="size-7" strokeWidth={1.8} />
                      </span>
                      <div>
                        <p className="text-2xl font-extrabold">{s.insurance.cashless ? "Cashless treatment available" : "Insurance accepted"}</p>
                        <p className="mt-1 text-white/70">Our insurance desk helps with pre-authorisation and claims. Bring your policy card and ID.</p>
                      </div>
                    </div>
                    {phone && (
                      <a href={`tel:+${phone}`} className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-lg bg-white px-5 font-bold text-pc-navy hover:bg-pc-sky">
                        <Phone aria-hidden className="size-4" /> Ask the desk
                      </a>
                    )}
                  </div>
                  {insurers.length > 0 &&
                    (insurers.length >= 6 ? (
                      <div className="pc-marquee-wrap border-t border-white/10 py-5" aria-label="Insurers and TPAs">
                        <ul className="pc-marquee flex w-max gap-3 pl-3">
                          {[...insurers, ...insurers].map((p, i) => (
                            <li
                              key={`${p}-${i}`}
                              aria-hidden={i >= insurers.length || undefined}
                              className="whitespace-nowrap rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/90 ring-1 ring-white/15"
                            >
                              {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <ul className="flex flex-wrap gap-3 border-t border-white/10 p-7 sm:px-9" aria-label="Insurers and TPAs">
                        {insurers.map((p) => (
                          <li key={p} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/90 ring-1 ring-white/15">
                            {p}
                          </li>
                        ))}
                      </ul>
                    ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-24 bg-pc-ice px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1280px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title={`Inside the ${noun}`} />
              <div className="cm-reveal [&_button]:!rounded-2xl">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative isolate scroll-mt-20 overflow-hidden bg-pc-navy px-4 py-20 text-white sm:px-6 sm:py-28">
          <div aria-hidden className="absolute -right-32 -top-32 -z-10 size-[460px] rounded-full bg-pc-blue/40 blur-3xl" />
          <div className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
            <div className="cm-reveal cm-left">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-pc-green">Appointments</p>
              <h2 id="appointment-title" className="mt-3 text-[30px] font-extrabold leading-[1.12] tracking-tight sm:text-[42px]">
                Book an appointment
              </h2>
              <span aria-hidden className="pc-bar mt-5 block h-1 w-14 rounded-full bg-pc-green" />
              <p className="mt-5 text-[17px] leading-relaxed text-white/75">
                Choose a doctor and a time that suits you. The front desk will call to confirm. For an emergency, please call, don&apos;t send a request.
              </p>
              <ul className="mt-8 space-y-3">
                {emergency && (
                  <li>
                    <a href={`tel:+${emergency}`} className="group flex items-center gap-4 rounded-xl bg-pc-red/15 p-3 ring-1 ring-pc-red/40 transition hover:bg-pc-red/25">
                      <span className="flex size-12 items-center justify-center rounded-lg bg-pc-red">
                        <Siren aria-hidden className="size-5" />
                      </span>
                      <span>
                        <span className="block text-xs font-bold uppercase tracking-[0.14em] text-white/70">Emergency 24×7</span>
                        <span className="block text-lg font-extrabold tabular-nums">{formatPhone(emergency)}</span>
                      </span>
                    </a>
                  </li>
                )}
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="group flex items-center gap-4 p-1">
                      <span className="flex size-12 items-center justify-center rounded-lg bg-white/10 text-pc-green transition group-hover:bg-pc-green group-hover:text-white">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="text-lg font-bold tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="group flex items-center gap-4 p-1">
                      <span className="flex size-12 items-center justify-center rounded-lg bg-white/10 text-pc-green transition group-hover:bg-pc-green group-hover:text-white">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      <span className="text-lg font-bold">WhatsApp the {noun}</span>
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="group flex items-center gap-4 p-1">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-white/10 text-pc-green transition group-hover:bg-pc-green group-hover:text-white">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 text-base font-bold [overflow-wrap:anywhere] sm:text-lg">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right rounded-2xl bg-white p-5 text-pc-text shadow-pc-lg sm:p-9">
              <SiteAppointmentForm
                noun={s.kind === "hospital" ? "hospital" : "clinic"}
                siteId={s.id}
                siteName={s.name}
                doctors={s.doctors.map((d) => ({
                  name: d.name,
                  ...(d.specialty ? { specialty: d.specialty } : {}),
                }))}
              />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1280px]">
            <SectionHead id="contact-title" eyebrow="Location" title="How to reach us" />
            <div className="grid overflow-hidden rounded-2xl bg-white shadow-pc ring-1 ring-pc-line lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 p-7 sm:p-10">
                <p className="text-2xl font-extrabold text-pc-navy">{s.name}</p>
                <address className="flex gap-3 not-italic text-pc-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-pc-blue" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-pc-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-pc-blue" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-pc-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-pc-blue" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a
                    href={s.directionsUrl}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-pc-blue px-5 text-sm font-bold text-white hover:bg-pc-blue-2"
                  >
                    <MapPin aria-hidden className="size-4" /> Get directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-5 text-sm font-bold text-pc-navy ring-1 ring-pc-line hover:ring-pc-blue">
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
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 bg-pc-ice px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" eyebrow="Quick facts" title="Good to know" />
            <div className="cm-reveal [&_dd]:!text-pc-muted [&_dl>div]:!rounded-2xl [&_dl>div]:!bg-white [&_dl>div]:!shadow-none [&_dl>div]:!ring-pc-line [&_dt]:!font-extrabold [&_dt]:!text-pc-navy">
              {seo.quickFacts}
            </div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="bg-pc-deep px-4 text-white sm:px-6">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col gap-6 border-b border-white/10 py-12 md:flex-row md:items-center md:justify-between">
            <p className="max-w-xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Care you can reach, day and night, in {area}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-[52px] items-center gap-2 rounded-lg bg-pc-green px-6 font-bold transition hover:-translate-y-0.5 hover:bg-pc-green-2">
                <CalendarCheck aria-hidden className="size-5" /> Book appointment
              </a>
              {emergency && (
                <a
                  href={`tel:+${emergency}`}
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-lg bg-pc-red px-6 font-bold tabular-nums transition hover:-translate-y-0.5 hover:bg-pc-red-2"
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
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-pc-green">Explore</p>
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
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-pc-green">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {emergency && (
                  <li className="flex items-center gap-2.5">
                    <Siren aria-hidden className="size-4 text-pc-red" />
                    <a href={`tel:+${emergency}`} className="font-bold text-white hover:text-white">
                      Emergency {formatPhone(emergency)}
                    </a>
                  </li>
                )}
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-pc-green" />
                    <a href={`tel:+${p}`} className="hover:text-white">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-pc-green" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-white">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-pc-green" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-pc-green">Hours</p>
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
          className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-pc-deep/95 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-full sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-2">
            {emergency ? (
              <li>
                <a href={`tel:+${emergency}`} className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg bg-pc-red text-xs font-bold text-white">
                  <Siren aria-hidden className="size-5" /> Emergency
                </a>
              </li>
            ) : (
              wa && (
                <li>
                  <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-bold text-white">
                    <MessageCircle aria-hidden className="size-5 text-pc-green" /> WhatsApp
                  </a>
                </li>
              )
            )}
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-bold text-white">
                  <Phone aria-hidden className="size-5 text-pc-green" /> Call
                </a>
              </li>
            )}
            <li className={cn(!phone || (!emergency && !wa) ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg bg-pc-green text-xs font-bold text-white">
                <CalendarCheck aria-hidden className="size-5" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
