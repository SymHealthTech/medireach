import Image from "next/image";
import {
  Accessibility,
  Activity,
  Ambulance,
  Armchair,
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarCheck,
  Car,
  Check,
  ClipboardList,
  Clock,
  FlaskConical,
  HeartHandshake,
  Landmark,
  Languages,
  Mail,
  MapPin,
  MessageCircle,
  Microscope,
  Phone,
  Pill,
  Plus,
  ScanLine,
  ShieldCheck,
  Siren,
  Stethoscope,
  Syringe,
  Users,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { Gallery } from "@/components/public/Gallery";
import { describeService } from "@/content/service-descriptions";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { absUrl } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { CountUp, RevealObserver } from "@/templates/portfolio/t2/Motion";
import { ShowAfter } from "@/templates/portfolio/classic/ShowAfter";
import type { PublicEstablishment, PublicSiteDoctor, SiteTemplateProps } from "@/templates/types";
import { THEME_ICONS } from "@/themes/icons";
import { getTheme } from "@/themes/specialty";
import { HeroSlides, type HeroSlide } from "./HeroSlides";
import { BackToTop, BookDoctor, OpenNow, ServiceTabs, WeekBoard, type ServiceItem } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { SiteAppointmentForm } from "./SiteAppointmentForm";

/**
 * Clinic design 1 — "Bright Care" (clinic slot t2). A bright, photo-led
 * multi-speciality clinic site: medical blue and deep navy with warm coral
 * actions on ice-blue washes, Plus Jakarta Sans throughout.
 *
 * Hero over photos that sweep in on a slant (the clinic's cover first, then
 * the design's clinic photos), live open/closed badge, info cards that
 * overlap the hero, about collage with "since" badge, counting numbers,
 * services as cards (tabs when grouped), your-visit steps, doctors with
 * "book with this doctor", weekly timings with today highlighted,
 * facilities and equipment, accreditations and insurance, gallery,
 * appointment form, map, quick facts and a full footer with the clinic login.
 *
 * Every section hides itself when its data is empty. Presentation only: the
 * H1, intro, breadcrumbs, quick facts and JSON-LD come from SiteView. NMC: no
 * ratings, reviews, testimonials, before/after or superiority claims.
 */

const P = "/templates/bright-care";
const STOCK: HeroSlide[] = [
  { src: `${P}/hero-1.jpg`, alt: "Bright, clean clinic waiting area" },
  { src: `${P}/hero-2.jpg`, alt: "Doctor talking with a patient during a consultation" },
  { src: `${P}/hero-3.jpg`, alt: "Clinic reception desk" },
  { src: `${P}/hero-4.jpg`, alt: "Doctor with a mother and child at the clinic" },
  { src: `${P}/hero-5.jpg`, alt: "Doctor in the clinic laboratory" },
];

const LINK_LABELS: Record<string, string> = {
  website: "Website",
  googleBusiness: "Google",
  practo: "Practo",
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
};

function initials(name: string): string {
  const parts = name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w));
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "+";
}

/** A facility's icon from its name (lab, pharmacy, X-ray…). */
function facilityIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (/lab|patholog|blood test|sample/.test(n)) return FlaskConical;
  if (/pharm|medic|chemist/.test(n)) return Pill;
  if (/x-?ray|scan|sonograph|ultrasound|imaging/.test(n)) return ScanLine;
  if (/ecg|cardio|monitor/.test(n)) return Activity;
  if (/wheel|lift|ramp|access/.test(n)) return Accessibility;
  if (/park/.test(n)) return Car;
  if (/wait|lounge|seating/.test(n)) return Armchair;
  if (/ambulance/.test(n)) return Ambulance;
  if (/vaccin|injection/.test(n)) return Syringe;
  if (/micro/.test(n)) return Microscope;
  if (/wi-?fi|internet/.test(n)) return Wifi;
  if (/emergenc/.test(n)) return Siren;
  return ShieldCheck;
}

/** Services in the clinic's own groups (order of first appearance); ungrouped last. */
function serviceGroups(s: PublicEstablishment): { group: string; items: ServiceItem[] }[] {
  const order: string[] = [];
  for (const x of s.services) if (x.group && !order.includes(x.group)) order.push(x.group);
  const item = (x: PublicEstablishment["services"][number]): ServiceItem => {
    const d = describeService(x.name, x.description);
    return { name: x.name, text: d.text, icon: d.icon };
  };
  const groups = order.map((g) => ({ group: g, items: s.services.filter((x) => x.group === g).map(item) }));
  const rest = s.services.filter((x) => !x.group).map(item);
  if (rest.length) groups.push({ group: groups.length ? "Other services" : "All services", items: rest });
  return groups.filter((g) => g.items.length);
}

function Eyebrow({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={cn("inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em]", light ? "text-bc-sun" : "text-bc-coral-2")}>
      <span aria-hidden className={cn("flex size-5 items-center justify-center rounded-md", light ? "bg-white/10" : "bg-bc-coral-soft")}>
        <Plus className="size-3.5" strokeWidth={3} />
      </span>
      {children}
    </p>
  );
}

function SectionHead({ eyebrow, title, intro, id, light, center = true }: { eyebrow: string; title: string; intro?: string; id: string; light?: boolean; center?: boolean }) {
  return (
    <div className={cn("cm-reveal mb-10 max-w-2xl sm:mb-12", center && "mx-auto text-center")}>
      <Eyebrow light={light}>{eyebrow}</Eyebrow>
      <h2 id={id} className={cn("mt-3 text-[30px] font-extrabold leading-[1.12] tracking-tight sm:text-[40px]", light ? "text-white" : "text-bc-navy")}>
        {title}
      </h2>
      {intro && <p className={cn("mt-4 text-[17px] leading-relaxed", light ? "text-white/75" : "text-bc-muted")}>{intro}</p>}
    </div>
  );
}

function DoctorCard({ d, i }: { d: PublicSiteDoctor; i: number }) {
  return (
    <article className="bc-doc cm-reveal group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-bc ring-1 ring-bc-line transition duration-300 hover:-translate-y-1.5 hover:shadow-bc-lg" style={{ ["--cm-delay" as string]: `${(i % 3) * 90}ms` }}>
      <div className="relative aspect-[4/4.2] overflow-hidden bg-gradient-to-br from-bc-sky to-white">
        {d.photo ? (
          <Image src={d.photo.url} alt={d.photo.alt} fill sizes="(min-width:1024px) 360px, (min-width:640px) 45vw, 90vw" className="object-cover object-top" />
        ) : (
          <span aria-hidden className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-28 items-center justify-center rounded-full bg-bc-blue text-4xl font-extrabold text-white shadow-bc-lg ring-8 ring-white">{initials(d.name)}</span>
          </span>
        )}
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-bc-navy/55 to-transparent" />
        {d.role && <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-bc-navy shadow-sm">{d.role}</span>}
        {d.specialty && (
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-bc-blue px-3 py-1 text-xs font-bold text-white shadow-md">
            <Stethoscope aria-hidden className="size-3.5" /> {d.specialty}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex-1">
          <h3 className="text-xl font-extrabold tracking-tight text-bc-navy">{d.name}</h3>
          {d.qualifications && <p className="mt-1 text-sm font-medium text-bc-muted">{d.qualifications}</p>}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-bc-line pt-4">
          <BookDoctor name={d.name} />
          {d.url && (
            <a href={d.url} {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})} className="inline-flex items-center gap-1 text-sm font-bold text-bc-blue hover:text-bc-navy">
              View profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ClinicBrightCare({ site: s, seo }: SiteTemplateProps) {
  const theme = getTheme(s.themeKey, s.kind);
  const TypeIcon = THEME_ICONS[theme.icon];
  const typeName = s.category?.name ?? (s.kind === "hospital" ? "Hospital" : "Clinic");
  const area = s.address.area.name;
  const phone = s.phones[0];
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hello ${s.name}, I would like to book an appointment.`)}` : undefined;
  const thisYear = new Date().getFullYear();
  const years = s.yearStarted && s.yearStarted < thisYear ? thisYear - s.yearStarted : undefined;
  const hasTimings = s.is24x7 || s.timings.some((t) => t.slots.length > 0);
  const daysOpen = s.timings.filter((t) => t.slots.length > 0).length;
  const specialties = [...new Set(s.doctors.map((d) => d.specialty).filter((x): x is string => Boolean(x)))];
  const groups = serviceGroups(s);
  const slides = [...(s.coverPhoto ? [{ src: s.coverPhoto.url, alt: s.coverPhoto.alt }] : []), ...STOCK].slice(0, 5);
  const aboutMain = s.gallery[0] ?? { url: `${P}/consult.jpg`, alt: "Doctor consulting a patient" };
  const aboutInset = s.gallery[1] ?? { url: `${P}/child.jpg`, alt: "Doctor checking a child" };
  const withPhotos = s.doctors.filter((d) => d.photo).slice(0, 4);
  const hourLines = s.is24x7 || !hasTimings ? [] : openDaysSummary(s.timings).split(" | ").map((line) => ({ days: line.split(" · ")[0]!, hours: line.split(" · ")[1] ?? "" }));
  const firstHours = hourLines[0];

  const nav: NavLink[] = [
    { label: "About", href: "#about" },
    ...(groups.length ? [{ label: "Services", href: "#services" }] : []),
    ...(s.doctors.length ? [{ label: "Doctors", href: "#doctors" }] : []),
    ...(hasTimings ? [{ label: "Timings", href: "#timings" }] : []),
    ...(s.gallery.length ? [{ label: "Gallery", href: "#gallery" }] : []),
    { label: "Contact", href: "#contact" },
    ...(s.cardUrl ? [{ label: "Visiting card", href: s.cardUrl }] : []),
  ];
  // The footer lists every section, the nav only the main ones.
  const footerLinks: NavLink[] = [
    ...nav.filter((l) => l.href.startsWith("#")),
    ...(s.facilities.length || s.equipment.length ? [{ label: "Facilities", href: "#facilities" }] : []),
  ];

  const stats = [
    ...(years ? [{ value: years, suffix: "+", label: "Years of care" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Doctor" : "Doctors" }] : []),
    ...(specialties.length > 1 ? [{ value: specialties.length, suffix: "", label: "Specialities" }] : []),
    ...(s.services.length ? [{ value: s.services.length, suffix: "", label: "Services" }] : []),
    ...(s.is24x7 ? [{ value: 24, suffix: "×7", label: "Open hours" }] : daysOpen ? [{ value: daysOpen, suffix: "", label: "Days open a week" }] : []),
  ].slice(0, 4);

  const steps = [
    { icon: CalendarCheck, title: "Book your visit", text: `Request a time on this page, call${wa ? " or WhatsApp" : ""} the front desk, or walk in during clinic hours.` },
    { icon: ClipboardList, title: "Registration", text: "Share your name, age and any old reports or prescriptions at the front desk." },
    { icon: Stethoscope, title: "Consultation", text: "Your doctor examines you, explains what they find and talks you through the options." },
    { icon: HeartHandshake, title: "Follow-up", text: "Tests, medicines and the next visit are planned with you before you leave." },
  ];

  const facts = [
    ...(s.languages.length ? [{ icon: Languages, label: "Languages spoken", value: s.languages.join(", ") }] : []),
    ...(s.registration?.number ? [{ icon: BadgeCheck, label: "Registration", value: [s.registration.authority, s.registration.number].filter(Boolean).join(" · ") }] : []),
    ...(s.insurance?.cashless ? [{ icon: ShieldCheck, label: "Insurance", value: "Cashless treatment available" }] : []),
    ...(s.doctors.length ? [{ icon: Users, label: "Our team", value: `${s.doctors.length} doctor${s.doctors.length === 1 ? "" : "s"}${specialties.length > 1 ? ` across ${specialties.length} specialities` : ""}` }] : []),
  ];

  return (
    <div id="top" className="bc-theme overflow-x-clip bg-white font-sans text-bc-text">
      <RevealObserver rootId="top" />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate -mt-[76px] flex min-h-[640px] flex-col justify-start overflow-hidden pb-28 pt-[100px] text-white sm:min-h-[720px] sm:justify-center sm:pt-[124px] lg:h-[calc(100svh-120px)] lg:max-h-[800px] lg:min-h-[540px] lg:pb-32 lg:pt-[100px]">
          <HeroSlides slides={slides} />
          <div aria-hidden className="absolute inset-0 z-[3] bg-gradient-to-r from-bc-navy/95 via-bc-navy/80 to-bc-navy/25" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 z-[3] h-40 bg-gradient-to-t from-bc-navy/70 to-transparent" />
          <svg aria-hidden className="absolute -left-10 top-24 z-[3] h-64 w-64 text-white/[0.06]" viewBox="0 0 100 100">
            <defs>
              <pattern id="bc-dots" width="10" height="10" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.6" fill="currentColor" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#bc-dots)" />
          </svg>

          <div className="relative z-10 mx-auto grid w-full max-w-[1240px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
            <div className="min-w-0 max-w-3xl">
              <div className="cm-rise flex flex-wrap items-center gap-2.5">
                {/* The type is in the subheading under the name, so the coral chip says how long the clinic has been here. */}
                <span className="inline-flex items-center gap-2 rounded-full bg-bc-coral px-3.5 py-1.5 text-sm font-bold text-white shadow-[0_10px_24px_-12px_rgb(244_93_72/0.9)]">
                  <TypeIcon aria-hidden className="size-4" strokeWidth={2} />
                  {s.yearStarted ? `Since ${s.yearStarted}` : s.address.area.name}
                </span>
                <OpenNow timings={s.timings} is24x7={s.is24x7} />
              </div>
              <div
                className="cm-rise mt-7 sm:mt-6 short:mt-4 [&_h1]:!font-sans [&_h1]:!text-[36px] [&_h1]:!font-extrabold [&_h1]:!leading-[1.06] [&_h1]:!tracking-tight [&_h1]:!text-white sm:[&_h1]:!text-[54px] lg:[&_h1]:!text-[58px] short:[&_h1]:!text-[48px] [&_p]:!text-white/85 [&_svg]:!text-bc-sun"
                style={{ ["--cm-delay" as string]: "120ms" }}
              >
                {seo.heading}
              </div>
              {s.tagline && (
                <p className="cm-rise mt-5 max-w-2xl text-lg font-semibold leading-relaxed text-white sm:text-xl short:mt-3" style={{ ["--cm-delay" as string]: "220ms" }}>
                  {s.tagline}
                </p>
              )}
              {s.shortDescription && (
                <p className="cm-rise mt-3 hidden max-w-2xl text-[17px] leading-relaxed text-white/75 sm:block [@media(min-width:64rem)_and_(max-height:800px)]:hidden" style={{ ["--cm-delay" as string]: "300ms" }}>
                  {s.shortDescription}
                </p>
              )}
              <div id="hero-actions" className="cm-rise mt-9 flex flex-wrap gap-3 sm:mt-8 short:mt-5" style={{ ["--cm-delay" as string]: "380ms" }}>
                <a href="#appointment" className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-bc-coral px-7 font-bold text-white shadow-[0_16px_30px_-14px_rgb(244_93_72/0.95)] transition hover:-translate-y-0.5 hover:bg-bc-coral-2">
                  <CalendarCheck aria-hidden className="size-5" strokeWidth={2.2} /> Book appointment
                </a>
                {phone && (
                  <a href={`tel:+${phone}`} className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-white px-6 font-bold text-bc-navy transition hover:-translate-y-0.5 hover:bg-bc-sky">
                    <Phone aria-hidden className="size-5" strokeWidth={2} /> Call the clinic
                  </a>
                )}
                <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-[52px] items-center gap-2 rounded-full px-6 font-bold text-white ring-2 ring-white/40 transition hover:bg-white/10 hover:ring-white">
                  <MapPin aria-hidden className="size-5" strokeWidth={2} /> Directions
                </a>
              </div>
              {withPhotos.length > 1 && (
                <div className="cm-rise mt-8 hidden items-center gap-4 sm:flex [@media(min-width:64rem)_and_(max-height:940px)]:hidden" style={{ ["--cm-delay" as string]: "460ms" }}>
                  <ul className="flex -space-x-3">
                    {withPhotos.map((d) => (
                      <li key={d.name} className="relative size-11 overflow-hidden rounded-full ring-[3px] ring-bc-navy">
                        <Image src={d.photo!.url} alt="" fill sizes="44px" className="object-cover object-top" />
                      </li>
                    ))}
                  </ul>
                  <p className="text-sm leading-snug text-white/80">
                    <strong className="block text-base text-white">
                      {s.doctors.length} doctors{specialties.length > 1 ? `, ${specialties.length} specialities` : ""}
                    </strong>
                    under one roof in {area}
                  </p>
                </div>
              )}
            </div>

            {/* Glass card with this week's hours (large screens). */}
            {hasTimings && (
              <div className="bc-float relative hidden lg:block [@media(min-width:64rem)_and_(max-height:720px)]:hidden">
                <div className="rounded-3xl bg-white/12 p-6 ring-1 ring-white/25 backdrop-blur-xl">
                  <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-bc-sun">
                    <Clock aria-hidden className="size-4" /> Clinic hours
                  </p>
                  {s.is24x7 ? (
                    <p className="mt-3 text-2xl font-extrabold">Open 24 hours, all 7 days</p>
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {hourLines.map(({ days, hours }) => (
                        <li key={days} className="border-b border-white/15 pb-3 last:border-0 last:pb-0">
                          <span className="block text-sm font-semibold text-white/70">{days}</span>
                          <span className="block font-bold">{hours}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {s.appointmentNote && <p className="mt-4 rounded-2xl bg-white/10 px-4 py-3 text-sm text-white/85">{s.appointmentNote}</p>}
                </div>
                <span aria-hidden className="absolute -right-4 -top-4 flex size-12 items-center justify-center rounded-2xl bg-bc-coral text-white shadow-lg">
                  <Plus className="size-6" strokeWidth={3} />
                </span>
              </div>
            )}
          </div>
        </section>

        {/* --------------------------------------------- Info cards over the hero */}
        <section aria-label="At a glance" className="relative z-10 -mt-20 px-4 sm:px-6 lg:-mt-24">
          <ul className="mx-auto grid max-w-[1240px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <li className="cm-rise flex gap-4 rounded-2xl bg-bc-blue p-5 text-white shadow-bc-lg" style={{ ["--cm-delay" as string]: "450ms" }}>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <Clock aria-hidden className="size-6" strokeWidth={1.9} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-white/75">{firstHours ? `Clinic hours · ${firstHours.days}` : "Clinic hours"}</span>
                <span className="mt-0.5 block font-bold leading-snug">{s.is24x7 ? "Open 24×7" : (firstHours?.hours ?? "Call for timings")}</span>
                {hasTimings && (
                  <a href="#timings" className="mt-1.5 inline-flex items-center gap-1 text-sm font-bold text-bc-sun hover:underline">
                    Full timings <ArrowRight aria-hidden className="size-3.5" />
                  </a>
                )}
              </span>
            </li>
            <li className="cm-rise flex gap-4 rounded-2xl bg-white p-5 shadow-bc-lg ring-1 ring-bc-line" style={{ ["--cm-delay" as string]: "520ms" }}>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-bc-coral-soft text-bc-coral-2">
                <CalendarCheck aria-hidden className="size-6" strokeWidth={1.9} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-bc-muted">Appointments</span>
                <span className="mt-0.5 block font-bold leading-snug text-bc-navy">{s.appointmentNote ?? "Book online or call the front desk"}</span>
                <a href="#appointment" className="mt-1.5 inline-flex items-center gap-1 text-sm font-bold text-bc-coral-2 hover:underline">
                  Book now <ArrowRight aria-hidden className="size-3.5" />
                </a>
              </span>
            </li>
            <li className="cm-rise flex gap-4 rounded-2xl bg-white p-5 shadow-bc-lg ring-1 ring-bc-line" style={{ ["--cm-delay" as string]: "590ms" }}>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-bc-sky text-bc-blue">
                <MapPin aria-hidden className="size-6" strokeWidth={1.9} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-bc-muted">Find us</span>
                <span className="mt-0.5 block font-bold leading-snug text-bc-navy">
                  {area}, {s.address.city.name}
                </span>
                <a href={s.directionsUrl} target="_blank" rel="noopener" className="mt-1.5 inline-flex items-center gap-1 text-sm font-bold text-bc-blue hover:underline">
                  Get directions <ArrowUpRight aria-hidden className="size-3.5" />
                </a>
              </span>
            </li>
            <li className="cm-rise flex gap-4 rounded-2xl bg-bc-navy p-5 text-white shadow-bc-lg" style={{ ["--cm-delay" as string]: "660ms" }}>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-bc-sun">
                {s.emergencyPhone ? <Siren aria-hidden className="size-6" strokeWidth={1.9} /> : <Phone aria-hidden className="size-6" strokeWidth={1.9} />}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-white/70">{s.emergencyPhone ? "Emergency" : "Front desk"}</span>
                {(s.emergencyPhone ?? phone) && (
                  <a href={`tel:+${s.emergencyPhone ?? phone}`} className="mt-0.5 block text-lg font-extrabold tabular-nums hover:underline">
                    {formatPhone((s.emergencyPhone ?? phone)!)}
                  </a>
                )}
                {wa && (
                  <a href={wa} target="_blank" rel="noopener" className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-[#5be38f] hover:underline">
                    <MessageCircle aria-hidden className="size-3.5" /> WhatsApp us
                  </a>
                )}
              </span>
            </li>
          </ul>
        </section>

        {/* ----------------------------------------------------------- About */}
        <section id="about" aria-labelledby="about-title" className="scroll-mt-20 px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20">
          <div className="mx-auto max-w-[1240px]">
            <div className="mb-10 text-sm [&_a]:text-bc-blue [&_nav]:text-bc-muted">{seo.breadcrumbs}</div>
            <div className="grid items-start gap-14 lg:grid-cols-2 lg:gap-16">
              <div className="cm-reveal cm-left relative mx-auto w-full max-w-[560px] pb-10 pr-6 sm:pr-14 lg:sticky lg:top-28">
                <div className="relative aspect-[4/3.4] overflow-hidden rounded-[28px] shadow-bc-lg">
                  <Image src={aboutMain.url} alt={aboutMain.alt} fill sizes="(min-width:1024px) 520px, 90vw" className="object-cover" />
                </div>
                {s.logo ? (
                  <div className="absolute bottom-0 right-0 flex aspect-square w-[40%] items-center justify-center rounded-3xl border-[6px] border-white bg-white p-[9%] shadow-bc-lg ring-1 ring-bc-line">
                    <Image src={s.logo.url} alt={s.logo.alt} width={240} height={240} className="h-full w-full rounded-2xl object-contain" />
                  </div>
                ) : (
                  <div className="absolute bottom-0 right-0 aspect-square w-[44%] overflow-hidden rounded-3xl border-[6px] border-white shadow-bc-lg">
                    <Image src={aboutInset.url} alt={aboutInset.alt} fill sizes="240px" className="object-cover" />
                  </div>
                )}
                {years ? (
                  <div className="bc-float absolute -left-2 top-8 flex flex-col items-center justify-center rounded-3xl bg-bc-coral px-5 py-4 text-center text-white shadow-bc-lg sm:-left-6">
                    <span className="text-4xl font-extrabold leading-none">
                      <CountUp value={years} suffix="+" />
                    </span>
                    <span className="mt-1 text-xs font-bold uppercase tracking-wider text-white/90">Years of care</span>
                  </div>
                ) : null}
              </div>

              <div className="min-w-0">
                <div className="cm-reveal">
                  <Eyebrow>About us</Eyebrow>
                  <h2 id="about-title" className="mt-3 text-[30px] font-extrabold leading-[1.12] tracking-tight text-bc-navy sm:text-[40px]">
                    {s.yearStarted ? `Caring for families in ${area} since ${s.yearStarted}` : `Welcome to ${s.name}`}
                  </h2>
                </div>
                <div className="cm-reveal mt-5 space-y-4 text-[17px] leading-relaxed text-bc-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                  <div className="font-semibold text-bc-navy">{seo.intro}</div>
                  {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
                </div>
                {facts.length > 0 && (
                  <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                    {facts.map((f, i) => (
                      <li key={f.label} className="cm-reveal flex gap-3 rounded-2xl bg-bc-ice p-4 ring-1 ring-bc-line" style={{ ["--cm-delay" as string]: `${150 + i * 80}ms` }}>
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-bc-blue shadow-sm">
                          <f.icon aria-hidden className="size-5" strokeWidth={1.9} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-bold uppercase tracking-wider text-bc-muted">{f.label}</span>
                          <span className="block font-semibold text-bc-navy">{f.value}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="cm-reveal mt-8 flex flex-wrap gap-3" style={{ ["--cm-delay" as string]: "300ms" }}>
                  <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-bc-blue px-6 font-bold text-white transition hover:-translate-y-0.5 hover:bg-bc-blue-2">
                    Book a visit <ArrowRight aria-hidden className="size-4" />
                  </a>
                  {s.doctors.length > 0 && (
                    <a href="#doctors" className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-bold text-bc-navy ring-2 ring-bc-line transition hover:ring-bc-blue">
                      Meet our doctors
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------- Numbers */}
        {stats.length >= 2 && (
          <section aria-label="In numbers" className="relative overflow-hidden bg-bc-navy px-4 py-14 text-white sm:px-6">
            <svg aria-hidden className="absolute inset-0 h-full w-full text-white/[0.05]" preserveAspectRatio="none">
              <defs>
                <pattern id="bc-plus" width="44" height="44" patternUnits="userSpaceOnUse">
                  <path d="M20 14h4v6h6v4h-6v6h-4v-6h-6v-4h6z" fill="currentColor" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#bc-plus)" />
            </svg>
            <ul className={cn("relative mx-auto grid max-w-[1240px] gap-8 text-center", stats.length === 4 ? "grid-cols-2 lg:grid-cols-4" : stats.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
              {stats.map((x, i) => (
                <li key={x.label} className="cm-reveal" style={{ ["--cm-delay" as string]: `${i * 90}ms` }}>
                  <span className="block text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                    <CountUp value={x.value} suffix={x.suffix} />
                  </span>
                  <span className="mt-2 block text-sm font-semibold uppercase tracking-[0.14em] text-white/65">{x.label}</span>
                  <span aria-hidden className="mx-auto mt-3 block h-1 w-10 rounded-full bg-bc-coral" />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* -------------------------------------------------------- Services */}
        {groups.length > 0 && (
          <section id="services" aria-labelledby="services-title" className="scroll-mt-20 bg-bc-ice px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1240px]">
              <SectionHead id="services-title" eyebrow="Our services" title="What we can help you with" intro={`Consultations, tests and treatment at ${s.name}. Ask the front desk if you don't see what you need.`} />
              <ServiceTabs groups={groups} />
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ Your visit */}
        <section aria-labelledby="visit-title" className="px-4 py-20 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-[1240px]">
            <SectionHead id="visit-title" eyebrow="Your visit" title="Seeing a doctor here, step by step" />
            <div className="cm-reveal relative">
              <span aria-hidden className="bc-steps-line absolute left-[12.5%] right-[12.5%] top-9 hidden h-0.5 bg-gradient-to-r from-bc-blue via-bc-coral to-bc-mint lg:block" />
              <ol className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {steps.map((st, i) => (
                  <li key={st.title} className="cm-rise text-center" style={{ ["--cm-delay" as string]: `${i * 120}ms` }}>
                    <span className="relative mx-auto flex size-[72px] items-center justify-center rounded-full bg-white text-bc-blue shadow-bc-lg ring-1 ring-bc-line">
                      <st.icon aria-hidden className="size-8" strokeWidth={1.7} />
                      <span className="absolute -right-1 -top-1 flex size-7 items-center justify-center rounded-full bg-bc-coral text-xs font-extrabold text-white ring-4 ring-white">{i + 1}</span>
                    </span>
                    <h3 className="mt-5 text-lg font-extrabold text-bc-navy">{st.title}</h3>
                    <p className="mx-auto mt-2 max-w-[260px] text-[15px] leading-relaxed text-bc-muted">{st.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- Doctors */}
        {s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-20 bg-bc-ice px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1240px]">
              <SectionHead
                id="doctors-title"
                eyebrow="Our doctors"
                title={s.doctors.length === 1 ? "Meet your doctor" : "Meet the doctors"}
                intro={specialties.length > 1 ? `${specialties.join(" · ")}` : undefined}
              />
              <ul className={cn("grid gap-6 sm:grid-cols-2", s.doctors.length >= 3 && "lg:grid-cols-3", s.doctors.length === 4 && "xl:grid-cols-4")}>
                {s.doctors.map((d, i) => (
                  <li key={d.id ?? d.name}>
                    <DoctorCard d={d} i={i} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* -------------------------------------------- Photo band (family) */}
        <section aria-label="Book a visit" className="relative isolate overflow-hidden px-4 py-20 text-white sm:px-6 sm:py-28">
          <Image src={`${P}/family.jpg`} alt="" fill sizes="100vw" className="-z-20 object-cover object-[50%_30%]" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-bc-blue/95 via-bc-blue/85 to-bc-navy/50" />
          <div className="mx-auto grid max-w-[1240px] items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="cm-reveal max-w-2xl">
              <Eyebrow light>Close to home</Eyebrow>
              <h2 className="mt-3 text-[30px] font-extrabold leading-[1.12] tracking-tight sm:text-[42px]">
                Care for your family in {area}, {s.address.city.name}
              </h2>
              {specialties.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2">
                  {specialties.map((x) => (
                    <li key={x} className="rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-semibold ring-1 ring-white/25 backdrop-blur">
                      {x}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="cm-reveal cm-right flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-bc-coral px-7 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-bc-coral-2">
                <CalendarCheck aria-hidden className="size-5" /> Book appointment
              </a>
              {wa && (
                <a href={wa} target="_blank" rel="noopener" className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-white px-6 font-bold text-bc-navy transition hover:-translate-y-0.5">
                  <MessageCircle aria-hidden className="size-5 text-[#1f9d55]" /> WhatsApp
                </a>
              )}
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- Timings */}
        {hasTimings && (
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-20 px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
              <div className="cm-reveal cm-left">
                <Eyebrow>Timings</Eyebrow>
                <h2 id="timings-title" className="mt-3 text-[30px] font-extrabold leading-[1.12] tracking-tight text-bc-navy sm:text-[40px]">
                  When you can visit us
                </h2>
                <div className="mt-5">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </div>
                {s.appointmentNote && (
                  <p className="mt-6 flex gap-3 rounded-2xl bg-bc-coral-soft p-5 font-semibold text-bc-navy">
                    <CalendarCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-bc-coral-2" /> {s.appointmentNote}
                  </p>
                )}
                <div className="mt-6 space-y-3">
                  {phone && (
                    <a href={`tel:+${phone}`} className="flex items-center gap-3 rounded-2xl bg-bc-ice p-4 ring-1 ring-bc-line transition hover:ring-bc-blue/40">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-bc-blue text-white">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span>
                        <span className="block text-xs font-bold uppercase tracking-wider text-bc-muted">Call to book</span>
                        <span className="block text-lg font-extrabold text-bc-navy tabular-nums">{formatPhone(phone)}</span>
                      </span>
                    </a>
                  )}
                  {s.emergencyPhone && (
                    <a href={`tel:+${s.emergencyPhone}`} className="flex items-center gap-3 rounded-2xl bg-bc-coral-soft p-4 ring-1 ring-bc-coral/20">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-bc-coral text-white">
                        <Siren aria-hidden className="size-5" />
                      </span>
                      <span>
                        <span className="block text-xs font-bold uppercase tracking-wider text-bc-coral-2">Emergency</span>
                        <span className="block text-lg font-extrabold text-bc-navy tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                      </span>
                    </a>
                  )}
                </div>
              </div>
              <div className="cm-reveal cm-right overflow-hidden rounded-3xl bg-white shadow-bc-lg ring-1 ring-bc-line">
                <div className="flex items-center justify-between gap-3 bg-bc-blue px-5 py-4 text-white sm:px-6">
                  <p className="flex items-center gap-2 font-bold">
                    <Clock aria-hidden className="size-5" /> Weekly timings
                  </p>
                  <span className="text-sm text-white/75">India time</span>
                </div>
                {s.is24x7 ? (
                  <div className="p-8 text-center">
                    <p className="text-5xl font-extrabold text-bc-blue">24×7</p>
                    <p className="mt-2 text-lg font-semibold text-bc-navy">Open 24 hours, all 7 days</p>
                  </div>
                ) : (
                  <div className="p-2 sm:p-3">
                    <WeekBoard timings={s.timings} />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ Facilities */}
        {(s.facilities.length > 0 || s.equipment.length > 0) && (
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-20 bg-bc-ice px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1240px]">
              <SectionHead id="facilities-title" eyebrow="Facilities" title={s.equipment.length && s.facilities.length ? "Facilities and equipment" : s.facilities.length ? "Facilities at the clinic" : "Equipment at the clinic"} />
              {s.facilities.length > 0 && (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li key={f.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 3) * 90}ms` }}>
                        <div className="group flex h-full gap-4 rounded-2xl bg-white p-5 shadow-bc ring-1 ring-bc-line transition duration-300 hover:-translate-y-1 hover:shadow-bc-lg">
                          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-bc-sky text-bc-blue transition group-hover:bg-bc-blue group-hover:text-white">
                            <Icon aria-hidden className="size-6" strokeWidth={1.8} />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-bold text-bc-navy">{f.name}</span>
                            {f.description && <span className="mt-1 block text-[15px] leading-relaxed text-bc-muted">{f.description}</span>}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal rounded-3xl bg-bc-navy p-6 text-white sm:p-8", s.facilities.length > 0 && "mt-10")}>
                  <p className="flex items-center gap-2 font-bold text-bc-sun">
                    <Microscope aria-hidden className="size-5" /> Equipment
                  </p>
                  <ul className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="flex gap-3">
                        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-bc-mint text-white">
                          <Check aria-hidden className="size-3.5" strokeWidth={3} />
                        </span>
                        <span>
                          <span className="block font-semibold">{e.name}</span>
                          {e.description && <span className="block text-sm text-white/65">{e.description}</span>}
                        </span>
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
          <section aria-labelledby="trust-title" className="px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1240px]">
              <SectionHead
                id="trust-title"
                eyebrow={s.awards.length && s.insurance ? "Accreditations and insurance" : s.awards.length ? "Accreditations" : "Insurance"}
                title={s.awards.length ? "Recognition and accreditations" : "Insurance and cashless treatment"}
              />
              {s.awards.length > 0 && (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {s.awards.map((a, i) => (
                    <li key={`${a.title}-${i}`} className="cm-reveal cm-zoom" style={{ ["--cm-delay" as string]: `${(i % 3) * 90}ms` }}>
                      <div className="relative flex h-full items-start gap-4 overflow-hidden rounded-2xl bg-gradient-to-br from-white to-bc-ice p-5 shadow-bc ring-1 ring-bc-line">
                        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-bc-sun/20 text-[#b07a0c] ring-4 ring-bc-sun/10">
                          <Award aria-hidden className="size-7" strokeWidth={1.8} />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-bold leading-snug text-bc-navy">{a.title}</span>
                          {(a.awardingBody || a.year) && <span className="mt-1 block text-sm text-bc-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {s.insurance && (
                <div className={cn("cm-reveal", s.awards.length > 0 && "mt-12")}>
                  <div className="flex flex-wrap items-center justify-center gap-3 text-center">
                    {s.insurance.cashless && (
                      <span className="inline-flex items-center gap-2 rounded-full bg-bc-mint-soft px-4 py-2 font-bold text-[#0b7a6a]">
                        <ShieldCheck aria-hidden className="size-5" /> Cashless treatment available
                      </span>
                    )}
                    {s.insurance.providers.length > 0 && <span className="text-sm font-semibold text-bc-muted">We work with these insurers and TPAs:</span>}
                  </div>
                  {s.insurance.providers.length > 0 && (
                    <div className="bc-marquee-wrap relative mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
                      <ul className={cn("flex w-max gap-3", s.insurance.providers.length > 4 && "bc-marquee")}>
                        {(s.insurance.providers.length > 4 ? [...s.insurance.providers, ...s.insurance.providers] : s.insurance.providers).map((p, i) => (
                          <li key={`${p}-${i}`} aria-hidden={i >= s.insurance!.providers.length || undefined} className="whitespace-nowrap rounded-xl bg-white px-5 py-3 font-semibold text-bc-navy shadow-bc ring-1 ring-bc-line">
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className={cn("scroll-mt-20 px-4 py-20 sm:px-6 sm:py-24", (s.awards.length > 0 || s.insurance) && "bg-bc-ice")}>
            <div className="mx-auto max-w-[1240px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title="Inside the clinic" />
              <div className="cm-reveal">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative isolate scroll-mt-16 overflow-hidden bg-bc-navy px-4 py-20 sm:px-6 sm:py-24">
          <svg aria-hidden viewBox="0 0 1400 200" preserveAspectRatio="none" className="absolute inset-x-0 top-1/2 -z-10 h-40 w-full -translate-y-1/2 text-white/[0.07]">
            <path className="bc-ecg" d="M0 100 H420 l30 -60 l30 120 l30 -110 l24 50 H760 l26 -44 l26 88 l26 -44 H1400" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
          </svg>
          <div aria-hidden className="absolute -right-32 -top-32 -z-10 size-96 rounded-full bg-bc-blue/40 blur-3xl" />
          <div className="mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
            <div className="cm-reveal cm-left text-white">
              <Eyebrow light>Appointments</Eyebrow>
              <h2 id="appointment-title" className="mt-3 text-[30px] font-extrabold leading-[1.12] tracking-tight sm:text-[42px]">
                Book an appointment
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-white/75">Send a request and the front desk will call you back to confirm a time. For anything urgent, please call.</p>
              <ul className="mt-8 space-y-4">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="group flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10 text-bc-sun transition group-hover:bg-bc-coral group-hover:text-white">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="text-lg font-bold tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="group flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10 text-[#5be38f] transition group-hover:bg-[#1f9d55] group-hover:text-white">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      <span className="text-lg font-bold">WhatsApp the clinic</span>
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="group flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10 text-bc-sun transition group-hover:bg-bc-blue group-hover:text-white">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="break-all text-lg font-bold">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right rounded-3xl bg-white p-5 shadow-bc-lg sm:p-8">
              <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20 px-4 py-20 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-[1240px]">
            <SectionHead id="contact-title" eyebrow="Location" title="How to reach us" />
            <div className="cm-reveal relative">
              <iframe
                title={`Map showing ${s.name}`}
                src={s.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[340px] w-full rounded-3xl border-0 shadow-bc ring-1 ring-bc-line sm:h-[440px]"
              />
              <div className="relative -mt-16 mx-3 rounded-3xl bg-white p-6 shadow-bc-lg ring-1 ring-bc-line sm:mx-6 lg:absolute lg:bottom-6 lg:left-6 lg:mx-0 lg:mt-0 lg:w-[420px]">
                <p className="text-lg font-extrabold text-bc-navy">{s.name}</p>
                <address className="mt-3 flex gap-3 not-italic text-bc-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-bc-coral" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="mt-3 flex gap-3 text-bc-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-bc-blue" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="mt-3 flex gap-3 text-bc-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-bc-blue" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-5 flex flex-wrap gap-2">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-bc-blue px-5 text-sm font-bold text-white hover:bg-bc-blue-2">
                    <MapPin aria-hidden className="size-4" /> Get directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-bc-navy ring-2 ring-bc-line hover:ring-bc-blue">
                      <Phone aria-hidden className="size-4" /> Call
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Quick facts */}
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-20 bg-bc-ice px-4 py-20 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" eyebrow="Quick facts" title="Questions patients ask" />
            <div className="cm-reveal [&_dd]:!text-bc-muted [&_dl>div]:!rounded-2xl [&_dl>div]:!shadow-bc [&_dl>div]:!ring-bc-line [&_dt]:!font-bold [&_dt]:!text-bc-navy">{seo.quickFacts}</div>
          </div>
        </section>
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="relative overflow-hidden bg-[#0a1f44] px-4 text-white sm:px-6">
        <div className="mx-auto max-w-[1240px]">
          <div className="grid gap-6 border-b border-white/10 py-10 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <p className="text-2xl font-extrabold tracking-tight sm:text-3xl">Need to see a doctor? We&apos;re here to help.</p>
            <a href="#appointment" className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-bc-coral px-7 font-bold text-white transition hover:-translate-y-0.5 hover:bg-bc-coral-2">
              <CalendarCheck aria-hidden className="size-5" /> Book appointment
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-xl bg-white object-cover" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-xl bg-bc-blue font-extrabold">{initials(s.name)}</span>
                )}
                <span>
                  <span className="block text-lg font-extrabold leading-tight">{s.name}</span>
                  <span className="block text-sm text-white/65">
                    {typeName} · {area}, {s.address.city.name}
                  </span>
                </span>
              </div>
              {s.shortDescription && <p className="max-w-sm text-sm leading-relaxed text-white/65">{s.shortDescription}</p>}
              {Object.keys(s.links).length > 0 && (
                <ul className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(s.links).map(([key, href]) => (
                    <li key={key}>
                      <a href={href} target="_blank" rel="noopener me" className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white/85 transition hover:bg-bc-coral hover:text-white">
                        {LINK_LABELS[key] ?? key}
                        <ArrowUpRight aria-hidden className="size-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <nav aria-label="Footer">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-bc-sun">Quick links</p>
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
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-bc-sun">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-white/50" />
                    <a href={`tel:+${p}`} className="hover:text-white">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-white/50" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-white">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-white/50" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-bc-sun">Clinic hours</p>
              {s.is24x7 ? (
                <p className="mt-4 text-sm text-white/80">Open 24 hours, all 7 days</p>
              ) : hasTimings ? (
                <ul className="mt-4 space-y-2 text-sm text-white/80">
                  {openDaysSummary(s.timings)
                    .split(" | ")
                    .map((line) => (
                      <li key={line}>{line}</li>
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
          className="fixed inset-x-0 bottom-0 z-40 border-t border-bc-line bg-white/95 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-full sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-2">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold text-bc-navy">
                  <Phone aria-hidden className="size-5 text-bc-blue" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold text-bc-navy">
                  <MessageCircle aria-hidden className="size-5 text-[#1f9d55]" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-bc-coral text-xs font-bold text-white">
                <CalendarCheck aria-hidden className="size-5" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
