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
  FileCheck2,
  Info,
  Landmark,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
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
import { SERVICE_ICONS } from "@/templates/clinic/service-icons";
import { HeroSlides } from "@/templates/clinic/t2/HeroSlides";
import { BackToTop, BookDoctor, OpenNow, WeekBoard } from "@/templates/clinic/t2/Interactive";
import { SiteAppointmentForm } from "@/templates/clinic/t2/SiteAppointmentForm";
import { ShowAfter } from "@/templates/portfolio/classic/ShowAfter";
import { CountUp, RevealObserver } from "@/templates/portfolio/t2/Motion";
import type { PublicSiteDoctor, SiteTemplateProps } from "@/templates/types";
import { DayRhythm, Doshas, Manuscripts, Seasons, type RhythmStep, type Season } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Ayurveda clinic design 1 — "Tulsi" (clinic slot t14; Design 1 in the
 * Ayurveda clinic picker). Warm and traditional, like an old Ayurvedic
 * house: sandalwood cream with deep tulsi green, turmeric and a touch of
 * kumkum red, and dark kadha brown for the deep sections. Fraunces headings
 * with the key word in kumkum over a turmeric double rule; temple-arch photo
 * frames, a slowly turning mandala, a toran of mango leaves and marigolds
 * across the top, kolam dots, palm-leaf manuscript cards, a diya's flame and
 * Devanagari names beside the English ones (decorative, never the only label).
 *
 * Hero: name, tagline and buttons with hours / doctors / location on a
 * palm-leaf strip (always in the first screen on laptops), beside the
 * clinic's photos glowing in one after another inside a temple arch. Then
 * about; "Understanding Ayurveda" (the three doshas, prakriti, Ayurveda in
 * India and the three classical texts); treatments as palm-leaf groups; the
 * first consultation with the eight-fold examination; Panchakarma (only when
 * the clinic lists it); the daily routine on the sun's arc and the six
 * seasons; the clinic's notes (lib/procedures.ts) as manuscripts with a
 * reader; the doctors in arches; taking Ayurvedic medicines safely;
 * facilities; timings with an emergency note; registration and insurance;
 * gallery; appointment on tulsi green; map; quick facts; brown footer.
 *
 * Every section hides itself when empty. Presentation only: H1, intro,
 * quick facts and JSON-LD come from SiteView. NMC / NCISM: no ratings,
 * reviews, testimonials, before/after photos, cure, "no side effects" or
 * "100% natural / safe" claims; conditions are listed for information.
 * Shared parts (slideshow, open badge, week table, form, back to top) come
 * from Bright Care, re-coloured by `.tl-theme`.
 */

const STOCK = SITE_STOCK["tulsi"]!;

const pad = (n: number) => String(n).padStart(2, "0");

/** The temple-arch clip path used by `.tl-arch` (drawn once per page). */
function ArchDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <clipPath id="tl-arch" clipPathUnits="objectBoundingBox">
          <path d={ARCH} />
        </clipPath>
      </defs>
    </svg>
  );
}
/** A cusped temple arch in a 1 × 1 box. */
const ARCH = "M0,1 L0,0.33 C0,0.18 0.2,0.1 0.36,0.06 C0.44,0.04 0.48,0.025 0.5,0 C0.52,0.025 0.56,0.04 0.64,0.06 C0.8,0.1 1,0.18 1,0.33 L1,1 Z";

/** The arch's outline, stretched over its box (offset behind a photo). */
function ArchLine({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1 1" preserveAspectRatio="none" className={cn("pointer-events-none absolute", className)}>
      <path d={ARCH} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** A mandala of petals and dots, drawn in fine lines. */
function Mandala({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="-100 -100 200 200" fill="none" stroke="currentColor" strokeWidth="0.6" className={className}>
      <circle r="96" />
      <circle r="88" strokeDasharray="1 3" />
      <circle r="58" />
      <circle r="22" />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={`p${i}`} d="M0 -58 C 10 -68 10 -80 0 -88 C -10 -80 -10 -68 0 -58 Z" transform={`rotate(${i * 22.5})`} />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <path key={`q${i}`} d="M0 -22 C 12 -32 12 -46 0 -56 C -12 -46 -12 -32 0 -22 Z" transform={`rotate(${i * 30})`} />
      ))}
      {Array.from({ length: 32 }, (_, i) => (
        <circle key={`d${i}`} cx="0" cy="-92" r="1.4" fill="currentColor" transform={`rotate(${i * 11.25})`} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <path key={`r${i}`} d="M0 -6 L0 -18" transform={`rotate(${i * 45})`} />
      ))}
    </svg>
  );
}

/**
 * A toran: mango leaves and marigolds hanging from scalloped strings,
 * swaying a little. Drawn at a fixed size (2400 × 80) and centred, so it
 * keeps its scale on every screen; the edges are cut by its box.
 */
function Toran({ className }: { className?: string }) {
  const SPAN = 200;
  const W = 2400;
  const y = (x: number) => {
    const t = (x % SPAN) / SPAN;
    return 4 + 56 * t * (1 - t);
  };
  const items = Array.from({ length: W / 25 - 1 }, (_, i) => 25 + i * 25).filter((x) => x % SPAN !== 0);
  const string = Array.from({ length: W / SPAN }, (_, k) => `Q ${k * SPAN + SPAN / 2} ${4 + 28} ${(k + 1) * SPAN} 4`).join(" ");
  return (
    <div aria-hidden className={cn("pointer-events-none overflow-hidden", className)}>
      <svg width={W} height="80" viewBox={`0 0 ${W} 80`} className="absolute left-1/2 top-0 -translate-x-1/2 max-sm:origin-top max-sm:scale-75">
        <path d={`M0 4 ${string}`} fill="none" stroke="#8a5d14" strokeWidth="1.4" />
        {items.map((x, i) => {
          const top = y(x);
          return i % 2 ? (
          <g key={x} className={i % 4 === 1 ? "tl-sway" : "tl-sway-2"} style={{ transformOrigin: `${x}px ${top}px` }}>
            <line x1={x} y1={top} x2={x} y2={top + 8} stroke="#8a5d14" strokeWidth="1" />
            <circle cx={x} cy={top + 16} r="8" fill="#e3a21a" />
            <circle cx={x} cy={top + 16} r="8" fill="none" stroke="#c9810f" strokeWidth="1.2" strokeDasharray="2 2.2" />
            <circle cx={x} cy={top + 16} r="2.6" fill="#a8362a" />
          </g>
        ) : (
          <g key={x} className={i % 4 === 0 ? "tl-sway-2" : "tl-sway"} style={{ transformOrigin: `${x}px ${top}px` }}>
            <path d={`M${x} ${top} C ${x + 9} ${top + 12} ${x + 7} ${top + 30} ${x} ${top + 40} C ${x - 7} ${top + 30} ${x - 9} ${top + 12} ${x} ${top} Z`} fill="#2b6a40" />
            <path d={`M${x} ${top + 3} L${x} ${top + 36}`} stroke="#3a8052" strokeWidth="0.8" />
          </g>
        );
        })}
      </svg>
    </div>
  );
}

/** A clay diya with its flame. */
function Diya({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={className}>
      <path className="tl-flame" d="M20 4 C 25 11 25 17 20 21 C 15 17 15 11 20 4 Z" fill="#e3a21a" />
      <path className="tl-flame" d="M20 10 C 22.5 14 22.5 17 20 19 C 17.5 17 17.5 14 20 10 Z" fill="#fbefcf" />
      <path d="M4 22 C 8 34 32 34 36 22 Z" fill="#a8362a" />
      <path d="M4 22 L36 22" stroke="#8a5d14" strokeWidth="1.5" />
    </svg>
  );
}

/** A tulsi sprig: a stem with paired leaves and a flower spike. Draws itself in a `cm-reveal` block (`now`: on load). */
function Sprig({ className, now }: { className?: string; now?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={cn(now ? "tl-draw-now" : "tl-draw", className)}>
      <path pathLength={1} d="M60 116 C 60 90 60 60 60 14" />
      <path pathLength={1} d="M60 96 C 48 96 36 90 30 80 C 42 78 54 84 60 96" />
      <path pathLength={1} d="M60 96 C 72 96 84 90 90 80 C 78 78 66 84 60 96" />
      <path pathLength={1} d="M60 70 C 50 70 40 64 36 56 C 46 54 56 60 60 70" />
      <path pathLength={1} d="M60 70 C 70 70 80 64 84 56 C 74 54 64 60 60 70" />
      <path pathLength={1} d="M60 46 C 56 40 54 34 56 28 M60 40 C 64 34 66 28 64 22 M60 30 C 57 26 57 20 59 16" />
    </svg>
  );
}

/** A kolam line: loops round a row of dots, drawing itself in. */
function Kolam({ className, light }: { className?: string; light?: boolean }) {
  const dots = [20, 60, 100, 140, 180, 220, 260];
  return (
    <svg aria-hidden viewBox="0 0 280 40" fill="none" className={cn("tl-draw", className)}>
      <path pathLength={1} d="M0 20 C 10 0 30 0 40 20 C 50 40 70 40 80 20 C 90 0 110 0 120 20 C 130 40 150 40 160 20 C 170 0 190 0 200 20 C 210 40 230 40 240 20 C 250 0 270 0 280 20" stroke={light ? "#e3a21a" : "#8a5d14"} strokeWidth="1.5" />
      <path pathLength={1} d="M0 20 C 10 40 30 40 40 20 C 50 0 70 0 80 20 C 90 40 110 40 120 20 C 130 0 150 0 160 20 C 170 40 190 40 200 20 C 210 0 230 0 240 20 C 250 40 270 40 280 20" stroke={light ? "#e3a21a" : "#8a5d14"} strokeWidth="1.5" strokeOpacity="0.55" />
      {dots.map((x) => (
        <circle key={x} cx={x} cy="20" r="2.4" fill={light ? "#fbefcf" : "#a8362a"} />
      ))}
    </svg>
  );
}

function Eyebrow({ children, dev, light, center }: { children: React.ReactNode; dev?: string; light?: boolean; center?: boolean }) {
  return (
    <p className={cn("flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.2em]", light ? "text-tl-turmeric" : "text-tl-leaf", center && "justify-center")}>
      <span aria-hidden className={cn("size-2 rotate-45", light ? "bg-tl-turmeric" : "bg-tl-kumkum")} />
      {children}
      {dev && (
        <span aria-hidden className={cn("text-[14px] font-semibold normal-case tracking-normal", light ? "text-white/55" : "text-tl-brass")}>
          {dev}
        </span>
      )}
    </p>
  );
}

function SectionHead({
  eyebrow,
  dev,
  title,
  word,
  after,
  intro,
  id,
  light,
  center = true,
  className,
}: {
  eyebrow: string;
  dev?: string;
  title: string;
  word?: string;
  after?: string;
  intro?: string;
  id: string;
  light?: boolean;
  center?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("cm-reveal mb-12 sm:mb-14", center ? "mx-auto max-w-2xl text-center" : "max-w-2xl", className)}>
      <Eyebrow light={light} center={center} dev={dev}>
        {eyebrow}
      </Eyebrow>
      <h2 id={id} className={cn("mt-5 font-display text-[34px] font-medium leading-[1.12] tracking-[-0.01em] sm:text-[48px]", light ? "text-white" : "text-tl-ink")}>
        {title}
        {word && (
          <>
            {" "}
            <span className={cn("tl-key", light && "tl-key-light")}>{word}</span>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {intro && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/75" : "text-tl-muted")}>{intro}</p>}
    </div>
  );
}

function DoctorFeature({ d, clinic }: { d: PublicSiteDoctor; clinic: string }) {
  return (
    <div className="grid items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
      <div className="cm-reveal cm-left relative mx-auto w-full max-w-[380px]">
        <Mandala className="tl-spin absolute -inset-10 text-tl-brass/25" />
        <ArchLine className="-inset-3 translate-x-3 translate-y-3 text-tl-turmeric" />
        <div className="tl-arch relative aspect-[4/5] overflow-hidden bg-tl-leaf-soft">
          {d.photo ? (
            <Image src={d.photo.url} alt={d.photo.alt} fill sizes="(min-width:768px) 380px, 85vw" className="object-cover object-top" />
          ) : (
            <span className="flex size-full items-center justify-center font-display text-7xl font-medium text-tl-leaf">{initials(d.name)}</span>
          )}
        </div>
      </div>
      <div className="cm-reveal cm-right min-w-0">
        <Eyebrow dev="वैद्य">Your physician</Eyebrow>
        <h3 className="mt-5 font-display text-[38px] font-medium leading-[1.08] text-tl-ink sm:text-[50px]">{d.name}</h3>
        {d.specialty && <p className="mt-3 text-lg font-semibold text-tl-leaf">{d.specialty}</p>}
        {d.qualifications && <p className="mt-2 text-[17px] text-tl-text/75">{d.qualifications}</p>}
        {d.role && <p className="mt-5 inline-flex rounded-full bg-tl-turmeric-soft px-4 py-1.5 text-sm font-bold text-tl-brass">{d.role}</p>}
        <p className="mt-6 max-w-xl border-l-2 border-tl-turmeric pl-5 font-display text-[20px] italic leading-relaxed text-tl-ink/85">
          At {clinic}, the physician who takes your history and reads your pulse is the one who sees you at every follow-up.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="inline-flex min-h-12 items-center rounded-full bg-tl-leaf px-6 text-white">
            <BookDoctor name={d.name} className="!text-white hover:!text-tl-turmeric" />
          </span>
          {d.url && (
            <a
              href={d.url}
              {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-tl-line bg-tl-paper px-6 text-sm font-bold text-tl-ink transition hover:border-tl-leaf"
            >
              Full profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function DoctorCard({ d, i }: { d: PublicSiteDoctor; i: number }) {
  return (
    <li className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 3) * 110}ms` }}>
      <article className="tl-card group flex h-full flex-col items-center rounded-[30px] bg-tl-paper px-6 pb-8 pt-9 text-center shadow-tl ring-1 ring-tl-line">
        <div className="relative w-48">
          <ArchLine className="-inset-2.5 translate-x-1.5 translate-y-1.5 text-tl-turmeric" />
          <div className="tl-arch relative aspect-[4/5] overflow-hidden bg-tl-leaf-soft">
            {d.photo ? (
              <Image src={d.photo.url} alt={d.photo.alt} fill sizes="192px" className="object-cover object-top" />
            ) : (
              <span aria-hidden className="flex size-full items-center justify-center font-display text-5xl font-medium text-tl-leaf">
                {initials(d.name)}
              </span>
            )}
          </div>
        </div>
        {d.role && <p className="mt-6 rounded-full bg-tl-turmeric-soft px-3 py-1 text-xs font-bold text-tl-brass">{d.role}</p>}
        <h3 className={cn("font-display text-2xl font-medium text-tl-ink", d.role ? "mt-3" : "mt-6")}>{d.name}</h3>
        {d.specialty && <p className="mt-1 font-semibold text-tl-leaf">{d.specialty}</p>}
        {d.qualifications && <p className="mt-3 flex-1 text-sm leading-relaxed text-tl-text/70">{d.qualifications}</p>}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <BookDoctor name={d.name} className="!text-tl-leaf hover:!text-tl-kumkum" />
          {d.url && (
            <a href={d.url} {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})} className="inline-flex items-center gap-1 text-sm font-bold text-tl-ink/70 hover:text-tl-ink">
              Profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

export default function ClinicTulsi({ site: s, seo }: SiteTemplateProps) {
  const typeName = s.category?.name ?? "Ayurveda Clinic";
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
  const slides = [...(s.coverPhoto ? [{ src: s.coverPhoto.url, alt: s.coverPhoto.alt }] : []), ...stockHero(STOCK.hero, s.designPhotos)].slice(0, 4);
  const aboutPhoto = pickAboutPhoto("about", s.designPhotos, s.gallery[0], STOCK.about!);
  const band = stockPhoto(STOCK.band!, "band", s.designPhotos);
  const insurance = s.insurance && (s.insurance.cashless || s.insurance.providers.length > 0) ? s.insurance : undefined;
  const one = s.doctors.length === 1 ? s.doctors[0] : undefined;
  // The Panchakarma section is shown only to clinics that list it (or one of its procedures).
  const offered = [...s.services.flatMap((x) => [x.name, x.description ?? ""]), ...s.facilities.map((f) => f.name), ...s.equipment.map((e) => e.name)].join(" ");
  const panchakarma = /panchakarma|virechan|basti|vasti|nasya|vaman/i.test(offered);

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(s.hiddenSections);
  const nav: NavLink[] = visibleLinks(s.hiddenSections, [
    { label: "About", href: "#about" },
    { label: "Ayurveda", href: "#ayurveda" },
    ...(groups.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(s.procedures.length ? [{ label: "Notes", href: "#guides" }] : []),
    ...(s.doctors.length ? [{ label: s.doctors.length === 1 ? "Doctor" : "Doctors", href: "#doctors" }] : []),
    ...(hasTimings ? [{ label: "Timings", href: "#timings" }] : []),
    { label: "Contact", href: "#contact" },
    ...(s.cardUrl ? [{ label: "Visiting card", href: s.cardUrl }] : []),
  ]);
  const footerLinks: NavLink[] = visibleLinks(s.hiddenSections, [
    ...nav.filter((l) => l.href.startsWith("#")),
    { label: "Your consultation", href: "#consultation" },
    ...(panchakarma ? [{ label: "Panchakarma", href: "#panchakarma" }] : []),
    { label: "Daily routine", href: "#rhythm" },
    ...(s.gallery.length ? [{ label: "Gallery", href: "#gallery" }] : []),
    ...(s.facilities.length || s.equipment.length ? [{ label: "Facilities", href: "#facilities" }] : []),
  ]);
  const figures = [
    ...(years ? [{ value: years, suffix: "+", label: "Years in practice" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Physician" : "Physicians" }] : []),
    ...(s.services.length ? [{ value: s.services.length, suffix: "", label: "Treatments and therapies" }] : []),
  ];

  const india = [
    "One of the AYUSH systems of medicine, under the Ministry of Ayush, Government of India.",
    "Education and practice are regulated by the National Commission for Indian System of Medicine (NCISM), under the NCISM Act, 2020.",
    "Ayurvedic doctors hold a BAMS degree: five and a half years, including a one-year internship. Many go on to an MD or MS (Ayurveda) in a branch such as Kayachikitsa or Panchakarma.",
    "Every practitioner must be registered with a State Board or Council of Indian Medicine. Ayurvedic medicines are made under licence, to the standards of the Ayurvedic Pharmacopoeia of India.",
  ];
  const texts = [
    { dev: "चरक संहिता", name: "Charaka Samhita", text: "The great text of internal medicine: diagnosis, diet, daily routine and the use of medicines." },
    { dev: "सुश्रुत संहिता", name: "Sushruta Samhita", text: "The great text of surgery, with anatomy, the care of wounds and hundreds of instruments described." },
    { dev: "अष्टांग हृदय", name: "Ashtanga Hridaya", text: "Vagbhata's summary of both, in verse, still learnt by students of Ayurveda today." },
  ];
  const steps = [
    {
      title: "Your story and your prakriti",
      time: "45–60 minutes",
      text: "You describe the problem in your own words. The physician then asks about your digestion, sleep, energy, habits, the seasons that trouble you and your family's health, to understand your constitution.",
    },
    { title: "The examination", time: "At the clinic", text: "The traditional examination, with the pulse, tongue, eyes and skin, alongside today's checks: blood pressure, weight and your reports." },
    {
      title: "A plan in three parts",
      time: "Explained to you",
      text: "Ahara, what to eat and when; vihara, your routine, exercise and sleep; and aushadha, the medicines and any therapies, with how long to take them.",
    },
    { title: "Follow-ups", time: "Every 2–4 weeks", text: "To see how you are, check the medicines and adjust food and routine with the seasons. Later visits are much shorter." },
  ];
  const bring = ["Recent reports, scans and prescriptions", "Every medicine, tonic and supplement you take, in its box", "A note of your usual meals and sleep times", "Come with a light stomach if you can: the pulse is easiest to read before a meal"];
  const pariksha = [
    { dev: "नाडी", name: "Nadi", text: "Pulse" },
    { dev: "जिह्वा", name: "Jihva", text: "Tongue" },
    { dev: "दृक्", name: "Drik", text: "Eyes" },
    { dev: "स्पर्श", name: "Sparsha", text: "Skin and touch" },
    { dev: "शब्द", name: "Shabda", text: "Voice and breath" },
    { dev: "आकृति", name: "Akriti", text: "Build and posture" },
    { dev: "मल", name: "Mala", text: "Bowel habits" },
    { dev: "मूत्र", name: "Mutra", text: "Urine" },
  ];
  const before = [
    { name: "Snehana", text: "Oleation: medicated ghee taken for a few days, and oil massage." },
    { name: "Swedana", text: "Sudation: herbal steam to warm and loosen the body." },
  ];
  const five = [
    { dev: "वमन", name: "Vamana", text: "Therapeutic vomiting, planned for some Kapha conditions." },
    { dev: "विरेचन", name: "Virechana", text: "Therapeutic purgation with herbal medicines." },
    { dev: "बस्ति", name: "Basti", text: "Medicated oil or herbal enemas, given as a course." },
    { dev: "नस्य", name: "Nasya", text: "Medicated oil or drops given through the nose." },
    { dev: "रक्तमोक्षण", name: "Raktamokshana", text: "Bloodletting; rarely done, and only where it is suitable." },
  ];
  const rhythm: RhythmStep[] = [
    { hour: 5.5, time: "5:30 am", title: "Rise before sunrise", text: "Ayurveda calls the quiet hour before dawn the time to wake." },
    { hour: 6.5, time: "6:30 am", title: "Cleanse", text: "Brush, scrape the tongue, rinse the mouth and sip warm water." },
    { hour: 7.5, time: "7:30 am", title: "Move, then oil and bathe", text: "Exercise to about half your strength; an oil massage (abhyanga) before the bath." },
    { hour: 13, time: "1 pm", title: "The main meal at midday", text: "When Ayurveda holds digestion to be strongest. Sit down, and don't hurry." },
    { hour: 19.5, time: "7:30 pm", title: "A light, early dinner", text: "Two to three hours before bed, so the meal is digested before sleep." },
    { hour: 22, time: "10 pm", title: "Sleep by ten", text: "Screens off a little earlier; a regular bedtime through the week." },
  ];
  const seasons: Season[] = [
    {
      name: "Shishira",
      dev: "शिशिर",
      english: "Late winter",
      months: "Mid-Jan to mid-Mar",
      from: [1, 15],
      advice: "Cold and dry. Warm, freshly cooked, nourishing food; oil massage; keep warm in the wind.",
      tone: "bg-tl-leaf",
    },
    { name: "Vasanta", dev: "वसंत", english: "Spring", months: "Mid-Mar to mid-May", from: [3, 15], advice: "Kapha loosens. Lighter, warm meals, less heavy and fried food, and regular exercise.", tone: "bg-tl-turmeric" },
    { name: "Grishma", dev: "ग्रीष्म", english: "Summer", months: "Mid-May to mid-Jul", from: [5, 15], advice: "Heat and thirst. Light, cooling, liquid food such as buttermilk and fruit; avoid the midday sun.", tone: "bg-tl-kumkum" },
    { name: "Varsha", dev: "वर्षा", english: "Monsoon", months: "Mid-Jul to mid-Sep", from: [7, 15], advice: "Digestion is weak. Warm, freshly cooked meals and boiled water; go easy on raw food and street food.", tone: "bg-tl-leaf" },
    { name: "Sharad", dev: "शरद", english: "Autumn", months: "Mid-Sep to mid-Nov", from: [9, 15], advice: "Pitta rises after the rains. Cooling, simple food; less spicy, sour and fried; shade from the sun.", tone: "bg-tl-turmeric" },
    { name: "Hemanta", dev: "हेमंत", english: "Early winter", months: "Mid-Nov to mid-Jan", from: [11, 15], advice: "Digestion is strong. Wholesome, warm meals, ghee in moderation, oil massage and exercise.", tone: "bg-tl-kumkum" },
  ];
  const safety = [
    { icon: Pill, title: "Only as prescribed", text: "Take the dose and course your physician gives you, and come back for a review rather than carrying on alone." },
    { icon: FileCheck2, title: "From licensed makers", text: "Buy from a licensed pharmacy, and check the label for the maker's licence number, batch and expiry date." },
    { icon: Users, title: "Tell every doctor", text: "Tell your other doctors what you take, and tell us what they prescribe. Don't stop prescribed medicines." },
    { icon: ShieldCheck, title: "With extra care", text: "In pregnancy, when breastfeeding, for children and with kidney or liver disease, take them only on a doctor's advice." },
  ];

  return (
    <div id="top" className="tl-theme overflow-x-clip bg-tl-cream font-sans text-tl-text">
      <RevealObserver rootId="top" />
      <ArchDefs />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate overflow-hidden bg-tl-cream">
          <div aria-hidden className="tl-dots absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_70%,transparent)]" />
          <Toran className="absolute inset-x-0 top-0 h-[60px] sm:h-[80px]" />
          <div className="mx-auto grid w-full max-w-[1240px] items-center gap-8 px-4 pb-10 pt-16 sm:px-6 sm:pt-20 lg:min-h-[min(860px,calc(100svh-80px))] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12 lg:pb-12 lg:pt-20 short:pb-8 short:pt-16">
            {/* The arch of photos: first on phones. */}
            <div className="relative mx-auto w-[min(72vw,300px)] sm:w-[340px] lg:order-2 lg:w-full lg:max-w-[440px] short:lg:max-w-[min(400px,calc((100svh-190px)*0.8))]">
              <Mandala className="tl-spin absolute -inset-[16%] text-tl-brass/30" />
              <ArchLine className="-inset-3 -translate-x-2 translate-y-2 text-tl-turmeric sm:-inset-4" />
              <div className="tl-arch relative aspect-[4/5] overflow-hidden bg-tl-ink">
                <HeroSlides
                  slides={slides}
                  slideClass="tl-slide"
                  controlsClass="bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-tl-ink/55 px-3 py-1.5 backdrop-blur"
                  barClass="bg-white/40 hover:bg-white/70"
                  pauseClass="text-white ring-white/40 hover:bg-white/15"
                />
              </div>
              {years ? (
                <span className="tl-float absolute -left-4 bottom-10 z-10 flex size-[92px] flex-col items-center justify-center rounded-full bg-tl-kumkum text-center text-white shadow-tl-lg ring-4 ring-tl-cream sm:-left-8 sm:size-28">
                  <span className="font-display text-[30px] font-medium leading-none sm:text-[38px]">{years}+</span>
                  <span className="mt-1 max-w-[70%] text-[10px] font-bold uppercase leading-tight tracking-[0.08em] sm:text-[11px]">years of care</span>
                </span>
              ) : null}
              <Sprig now className="absolute -bottom-4 -right-6 z-10 size-24 text-tl-leaf sm:-right-10 sm:size-28" />
            </div>

            <div className="cm-rise min-w-0 text-center lg:order-1 lg:text-left">
              <p className="flex items-center justify-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.2em] text-tl-leaf lg:justify-start">
                <Diya className="size-7" />
                Ayurveda
                <span aria-hidden className="text-[15px] font-semibold normal-case tracking-normal text-tl-brass">
                  आयुर्वेद
                </span>
                {s.yearStarted ? <span className="max-sm:hidden">· Est. {s.yearStarted}</span> : null}
              </p>
              <div className="mt-5 [&_h1]:!font-display [&_h1]:!text-[38px] [&_h1]:!font-medium [&_h1]:!leading-[1.05] [&_h1]:!tracking-[-0.015em] [&_h1]:!text-tl-ink sm:[&_h1]:!text-[54px] lg:[&_h1]:!text-[62px] short:[&_h1]:!text-[50px] [&_p]:!mt-3 [&_p]:!text-[14px] [&_p]:!font-semibold [&_p]:!text-tl-muted [&_p]:max-lg:!justify-center [&_svg]:!text-tl-leaf short:mt-3">
                {seo.heading}
              </div>
              {s.tagline && <p className="mx-auto mt-4 max-w-xl font-display text-[20px] italic leading-snug text-tl-kumkum sm:text-[23px] lg:mx-0">{s.tagline}</p>}
              <div id="hero-actions" className="mt-7 grid grid-cols-2 gap-2.5 sm:flex sm:justify-center lg:justify-start short:mt-5">
                <a href="#appointment" className="col-span-2 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-tl-leaf px-7 font-bold text-white shadow-tl transition hover:bg-tl-ink">
                  <CalendarCheck aria-hidden className="size-5" /> Book a consultation
                </a>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener"
                    className={cn("inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-tl-line bg-tl-paper px-6 font-bold text-tl-ink transition hover:border-tl-leaf", !phone && "col-span-2")}
                  >
                    <MessageCircle aria-hidden className="size-5 text-tl-leaf" /> WhatsApp
                  </a>
                )}
                {phone && (
                  <a
                    href={`tel:+${phone}`}
                    className={cn("inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-tl-line bg-tl-paper px-6 font-bold text-tl-ink sm:hidden", !wa && "col-span-2")}
                  >
                    <Phone aria-hidden className="size-5 text-tl-leaf" /> Call
                  </a>
                )}
              </div>

              {/* Hours, doctors and location on a palm-leaf strip: in the first screen on laptops. */}
              <div className="tl-palm relative mt-8 rounded-[26px] px-3 py-2 text-left sm:px-8 short:mt-6">
                <span aria-hidden className="tl-hole absolute left-3 top-1/2 hidden size-2.5 -translate-y-1/2 rounded-full sm:block" />
                <span aria-hidden className="tl-hole absolute right-3 top-1/2 hidden size-2.5 -translate-y-1/2 rounded-full sm:block" />
                <ul className="grid divide-y divide-tl-brass/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <li className="p-3 sm:px-4 sm:py-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-tl-leaf">
                      <Clock aria-hidden className="size-3.5" /> Hours
                    </p>
                    <p className="mt-1.5 text-[14px] font-semibold leading-snug text-tl-ink">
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
                      <a href="#doctors" className="block h-full p-3 transition hover:bg-tl-paper/60 sm:px-4 sm:py-3.5">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-tl-leaf">
                          <Stethoscope aria-hidden className="size-3.5" /> {s.doctors.length === 1 ? "Your physician" : "Physicians"}
                        </p>
                        <p className="mt-1.5 text-[14px] font-semibold leading-snug text-tl-ink">{s.doctors.length <= 2 ? s.doctors.map((d) => d.name).join(" & ") : `${s.doctors.length} Ayurvedic physicians`}</p>
                        {one?.qualifications && <p className="mt-0.5 line-clamp-1 text-xs text-tl-muted">{one.qualifications}</p>}
                      </a>
                    </li>
                  )}
                  <li className={cn(!s.doctors.length && "sm:col-span-2")}>
                    <a href={s.directionsUrl} target="_blank" rel="noopener" className="block h-full p-3 transition hover:bg-tl-paper/60 sm:px-4 sm:py-3.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-tl-leaf">
                        <MapPin aria-hidden className="size-3.5" /> Find us
                      </p>
                      <p className="mt-1.5 text-[14px] font-semibold leading-snug text-tl-ink">
                        {area}, {city} <ArrowUpRight aria-hidden className="inline size-3.5" />
                      </p>
                      {s.address.landmark && <p className="mt-0.5 line-clamp-1 text-xs text-tl-muted">{s.address.landmark}</p>}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1200px] items-center gap-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
            <div className="cm-reveal cm-left relative mx-auto w-full max-w-[420px]">
              <ArchLine className="-inset-4 translate-x-3 translate-y-3 text-tl-leaf/40" />
              <div className="tl-arch relative aspect-[4/5] overflow-hidden bg-tl-leaf-soft">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 420px, 90vw" className="object-cover" />
              </div>
              <Mandala className="tl-spin-rev absolute -left-14 -top-10 hidden size-40 text-tl-turmeric/60 sm:block" />
              {s.logo && (
                <span className="absolute -bottom-6 -right-3 flex size-28 items-center justify-center rounded-full bg-tl-paper p-1.5 shadow-tl-lg ring-2 ring-tl-turmeric/50 sm:-right-8">
                  <Image src={s.logo.url} alt={s.logo.alt} width={120} height={120} className="size-full rounded-full object-cover" />
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="cm-reveal">
                <Eyebrow dev="परिचय">About the clinic</Eyebrow>
                <h2 id="about-title" className="mt-5 font-display text-[34px] font-medium leading-[1.12] tracking-[-0.01em] text-tl-ink sm:text-[48px]">
                  {s.yearStarted ? (
                    <>
                      Ayurveda in {area} <span className="tl-key">since {s.yearStarted}</span>
                    </>
                  ) : (
                    <>
                      Welcome to <span className="tl-key">{s.name}</span>
                    </>
                  )}
                </h2>
              </div>
              <div className="cm-reveal mt-8 space-y-4 text-[17px] leading-relaxed text-tl-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="font-display text-[21px] leading-relaxed text-tl-ink">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              {figures.length > 0 && (
                <ul className="cm-reveal mt-10 grid grid-cols-3 gap-3" style={{ ["--cm-delay" as string]: "200ms" }}>
                  {figures.map((f) => (
                    <li key={f.label} className="tl-palm rounded-[20px] px-3 py-5 text-center sm:px-4">
                      <p className="font-display text-[32px] font-medium leading-none text-tl-kumkum sm:text-[40px]">
                        <CountUp value={f.value} suffix={f.suffix} />
                      </p>
                      <p className="mt-2 text-[11px] font-bold uppercase leading-snug tracking-[0.12em] text-tl-muted">{f.label}</p>
                    </li>
                  ))}
                </ul>
              )}
              <div className="cm-reveal mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-tl-muted" style={{ ["--cm-delay" as string]: "260ms" }}>
                {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && (
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck aria-hidden className="size-4 text-tl-leaf" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------------- Understanding Ayurveda */}
        {shown("ayurveda") && (
        <section id="ayurveda" aria-labelledby="ayurveda-title" className="relative isolate scroll-mt-24 overflow-hidden bg-tl-sandal px-4 py-20 sm:px-6 sm:py-28">
          <div aria-hidden className="tl-dots absolute inset-0 -z-10 opacity-50" />
          <Mandala className="tl-spin absolute -right-40 -top-40 -z-10 hidden size-[520px] text-tl-brass/15 md:block" />
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="ayurveda-title"
              eyebrow="Understanding Ayurveda"
              dev="आयुर्वेद"
              title="The knowledge of"
              word="life"
              intro="Ayurveda, from the Sanskrit for 'the knowledge of life', is India's traditional system of medicine. It looks at each person's constitution, digestion, daily routine and the seasons, and is practised in India by registered Ayurvedic doctors."
            />
            <div className="cm-reveal">
              <Doshas />
            </div>

            <div className="mt-14 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div className="cm-reveal cm-left relative overflow-hidden rounded-[28px] bg-tl-leaf p-8 text-white sm:p-10">
                <Mandala className="absolute -bottom-16 -right-16 size-56 text-white/10" />
                <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-tl-turmeric">In India</p>
                <h3 className="mt-3 font-display text-[28px] font-medium leading-tight">Ayurveda in India today</h3>
                <ul className="relative mt-6 space-y-4">
                  {india.map((t) => (
                    <li key={t} className="flex gap-3 text-[15px] leading-relaxed text-white/85">
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-tl-turmeric text-tl-ink">
                        <Check aria-hidden className="size-3.5" strokeWidth={3} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="cm-reveal cm-right rounded-[28px] bg-tl-paper p-8 ring-1 ring-tl-line sm:p-10">
                <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-tl-leaf">The classical texts</p>
                <h3 className="mt-3 font-display text-[28px] font-medium leading-tight text-tl-ink">The great three, the Brihat Trayi</h3>
                <ol className="mt-7 space-y-4">
                  {texts.map((t, i) => (
                    <li key={t.name} className="tl-palm relative grid grid-cols-[44px_minmax(0,1fr)] gap-4 rounded-[20px] py-4 pl-4 pr-8">
                      <span aria-hidden className="tl-hole absolute right-3.5 top-1/2 size-2.5 -translate-y-1/2 rounded-full" />
                      <span className="font-display text-[28px] font-medium leading-none text-tl-kumkum">{pad(i + 1)}</span>
                      <span>
                        <span className="flex flex-wrap items-baseline gap-x-2.5">
                          <span className="font-display text-xl font-medium text-tl-ink">{t.name}</span>
                          <span aria-hidden className="text-[15px] font-semibold text-tl-brass">
                            {t.dev}
                          </span>
                        </span>
                        <span className="mt-1 block text-[15px] leading-relaxed text-tl-text/75">{t.text}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <p className="cm-reveal mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-[20px] bg-tl-paper/80 px-5 py-4 text-[15px] leading-relaxed text-tl-text/80">
              <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-tl-leaf" />
              Ayurveda is used alongside, not instead of, emergency and specialist care. Please don&apos;t stop medicines another doctor has prescribed without speaking to them first.
            </p>
          </div>
        </section>
        )}

        {/* ------------------------------------------------------ Treatments */}
        {shown("treatments") && groups.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1120px]">
              <SectionHead
                id="treatments-title"
                eyebrow="Treatments and therapies"
                dev="चिकित्सा"
                title="Care for body,"
                word="season and age"
                intro={`What patients most often come to ${s.name} for. They are listed for information: what suits you, and alongside which other care, is decided at your consultation.`}
              />
              <ol className="space-y-5">
                {groups.map((g, gi) => {
                  const Icon = SERVICE_ICONS[g.items[0]!.icon];
                  return (
                    <li key={g.group} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(gi % 3) * 80}ms` }}>
                      <article className="tl-palm relative grid gap-5 rounded-[30px] px-6 py-7 sm:px-12 sm:py-8 md:grid-cols-[minmax(0,4fr)_minmax(0,9fr)] md:gap-10">
                        <span aria-hidden className="tl-hole absolute left-4 top-1/2 hidden size-3 -translate-y-1/2 rounded-full sm:block" />
                        <span aria-hidden className="tl-hole absolute right-4 top-1/2 hidden size-3 -translate-y-1/2 rounded-full sm:block" />
                        <div className="flex items-start gap-4 md:block">
                          <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full", gi % 3 === 0 ? "bg-tl-leaf text-white" : gi % 3 === 1 ? "bg-tl-turmeric text-tl-ink" : "bg-tl-kumkum text-white")}>
                            <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                          </span>
                          <div className="min-w-0 md:mt-4">
                            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-tl-brass">
                              Leaf {pad(gi + 1)} · {g.items.length} {g.items.length === 1 ? "entry" : "entries"}
                            </p>
                            <h3 className="mt-1 font-display text-[26px] font-medium leading-snug text-tl-ink">{g.group}</h3>
                          </div>
                        </div>
                        <ul className="grid gap-x-8 sm:grid-cols-2">
                          {g.items.map((it) => (
                            <li key={it.name} className="flex gap-3 border-b border-dashed border-tl-brass/25 py-3 last:border-0 sm:[&:nth-last-child(2):nth-child(odd)]:border-0">
                              <Leaf aria-hidden className="mt-1 size-4 shrink-0 text-tl-leaf" strokeWidth={2} />
                              <span>
                                <span className="block font-semibold leading-snug text-tl-ink">{it.name}</span>
                                {it.text && <span className="mt-1 block text-[14px] leading-relaxed text-tl-text/70">{it.text}</span>}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </article>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>
        )}

        {/* ---------------------------------------------------- Consultation */}
        {shown("consultation") && (
        <section id="consultation" aria-labelledby="consultation-title" className="scroll-mt-24 bg-tl-paper px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <div className="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <SectionHead
                  id="consultation-title"
                  eyebrow="Your consultation"
                  dev="परीक्षा"
                  title="What happens at"
                  word="your first visit"
                  intro="The first consultation is long and unhurried: the plan is made for your constitution and routine as well as for the complaint."
                  center={false}
                  className="mb-8 sm:mb-8"
                />
                <div className="cm-reveal rounded-[24px] bg-tl-turmeric-soft p-6 sm:p-7">
                  <p className="font-display text-xl font-medium text-tl-ink">What to bring</p>
                  <ul className="mt-4 space-y-3">
                    {bring.map((b) => (
                      <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-tl-text/85">
                        <Check aria-hidden className="mt-1 size-4 shrink-0 text-tl-kumkum" strokeWidth={2.5} />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <ol className="space-y-5">
                {steps.map((st, i) => (
                  <li key={st.title} className="cm-reveal relative flex gap-5 sm:gap-7" style={{ ["--cm-delay" as string]: `${i * 90}ms` }}>
                    <span className="tl-arch relative flex h-[72px] w-14 shrink-0 items-end justify-center bg-tl-leaf pb-3 font-display text-2xl font-medium text-white sm:h-20 sm:w-16 sm:text-[28px]">{i + 1}</span>
                    <div className="min-w-0 flex-1 rounded-[24px] bg-tl-cream p-6 ring-1 ring-tl-line sm:p-7">
                      <p className="inline-flex rounded-full bg-tl-paper px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-tl-leaf ring-1 ring-tl-line">{st.time}</p>
                      <h3 className="mt-3 font-display text-[24px] font-medium text-tl-ink">{st.title}</h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-tl-text/75">{st.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-16 sm:mt-20">
              <div className="cm-reveal mx-auto max-w-2xl text-center">
                <Kolam className="mx-auto h-8 w-56" />
                <h3 className="mt-5 font-display text-[28px] font-medium leading-tight text-tl-ink sm:text-[34px]">
                  The eight-fold examination, <span className="tl-key">Ashtavidha pariksha</span>
                </h3>
                <p className="mt-3 text-[16px] leading-relaxed text-tl-muted">The classical examination the physician may draw on, alongside modern checks and reports.</p>
              </div>
              <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {pariksha.map((p, i) => (
                  <li key={p.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 4) * 70}ms` }}>
                    <div className="group h-full rounded-[22px] bg-tl-cream px-4 py-5 text-center ring-1 ring-tl-line transition hover:-translate-y-1 hover:bg-tl-leaf hover:ring-tl-leaf">
                      <p aria-hidden className="text-[24px] font-bold leading-none text-tl-kumkum transition group-hover:text-tl-turmeric">
                        {p.dev}
                      </p>
                      <p className="mt-2 font-display text-lg font-medium text-tl-ink transition group-hover:text-white">{p.name}</p>
                      <p className="text-sm text-tl-muted transition group-hover:text-white/75">{p.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
        )}

        {/* ----------------------------------------------------- Panchakarma */}
        {shown("panchakarma") && panchakarma && (
          <section id="panchakarma" aria-labelledby="panchakarma-title" className="relative isolate scroll-mt-24 overflow-hidden bg-tl-ink px-4 py-20 text-white sm:px-6 sm:py-28">
            <div aria-hidden className="tl-dots-light absolute inset-0 -z-10" />
            <Mandala className="tl-spin-rev absolute -left-40 bottom-[-180px] -z-10 hidden size-[520px] text-tl-turmeric/10 md:block" />
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="panchakarma-title"
                eyebrow="Panchakarma"
                dev="पंचकर्म"
                title="Five cleansing therapies,"
                word="planned with care"
                light
                intro="Panchakarma is a course of therapies done over days or weeks, in three stages. It is planned only after a consultation, under a physician's supervision, and only when it suits you."
              />
              <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,6fr)_minmax(0,3fr)] lg:items-stretch">
                <div className="cm-reveal cm-left rounded-[26px] bg-white/[0.06] p-7 ring-1 ring-white/10">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-tl-turmeric">1 · Before</p>
                  <h3 className="mt-2 font-display text-[24px] font-medium">Purvakarma</h3>
                  <ul className="mt-5 space-y-4">
                    {before.map((b) => (
                      <li key={b.name}>
                        <p className="font-semibold">{b.name}</p>
                        <p className="mt-0.5 text-[14px] leading-relaxed text-white/70">{b.text}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="cm-reveal rounded-[26px] bg-tl-turmeric p-7 text-tl-ink" style={{ ["--cm-delay" as string]: "120ms" }}>
                  <p className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.18em] text-tl-ink/70">
                    <span>2 · The main therapies</span>
                    <ArrowRight aria-hidden className="hidden size-4 lg:block" />
                  </p>
                  <h3 className="mt-2 font-display text-[24px] font-medium">Pradhana karma</h3>
                  <ul className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                    {five.map((f) => (
                      <li key={f.name} className="border-l-2 border-tl-kumkum/40 pl-4">
                        <p className="flex flex-wrap items-baseline gap-x-2.5">
                          <span className="font-semibold">{f.name}</span>
                          <span aria-hidden className="text-[16px] font-bold text-tl-kumkum">
                            {f.dev}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[14px] leading-relaxed text-tl-ink/75">{f.text}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="cm-reveal cm-right rounded-[26px] bg-white/[0.06] p-7 ring-1 ring-white/10" style={{ ["--cm-delay" as string]: "240ms" }}>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-tl-turmeric">3 · After</p>
                  <h3 className="mt-2 font-display text-[24px] font-medium">Paschat karma</h3>
                  <p className="mt-5 text-[14px] leading-relaxed text-white/75">
                    A graded diet, samsarjana krama: from thin rice gruel back to ordinary meals over several days, with rest and a gentle routine while digestion recovers.
                  </p>
                </div>
              </div>
              <p className="cm-reveal mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-[20px] bg-white/[0.07] px-5 py-4 text-[15px] leading-relaxed text-white/80">
                <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-tl-turmeric" />
                Not every therapy is suitable for everyone. Pregnancy, some heart, kidney and other illnesses, and frailty can rule some of them out; the physician will tell you what is suitable, and why.
              </p>
            </div>
          </section>
        )}

        {/* ---------------------------------------------- Daily and seasonal rhythm */}
        {shown("rhythm") && (
        <section id="rhythm" aria-labelledby="rhythm-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="rhythm-title"
              eyebrow="Dinacharya and ritucharya"
              dev="दिनचर्या"
              title="In step with"
              word="the day and the seasons"
              intro="Ayurveda gives as much weight to routine as to medicine. A few habits it suggests for every day, and for each of India's six seasons. Your physician will adapt them to you."
            />
            <div className="cm-reveal">
              <DayRhythm steps={rhythm} />
            </div>
            <div className="cm-reveal mb-8 mt-16 flex flex-wrap items-end justify-between gap-4 sm:mt-20">
              <h3 className="font-display text-[28px] font-medium leading-tight text-tl-ink sm:text-[34px]">
                The six seasons{" "}
                <span aria-hidden className="text-[22px] font-semibold text-tl-brass">
                  ऋतुचर्या
                </span>
              </h3>
              <Kolam className="hidden h-8 w-56 sm:block" />
            </div>
            <Seasons seasons={seasons} />
          </div>
        </section>
        )}

        {/* ------------------------------------------------ Notes (guides) */}
        {shown("guides") && s.procedures.length > 0 && (
          <section id="guides" aria-labelledby="guides-title" className="scroll-mt-24 bg-tl-sandal/60 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="guides-title"
                eyebrow="From the clinic's notes"
                dev="टिप्पणी"
                title="Notes on"
                word="Ayurveda"
                intro="Short notes from the physicians: what to expect, food and routine through the year, and answers to the questions patients ask most."
              />
              <Manuscripts items={s.procedures} clinic={s.name} />
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="relative isolate scroll-mt-24 overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              {one ? (
                <>
                  <h2 id="doctors-title" className="sr-only">
                    Your physician
                  </h2>
                  <DoctorFeature d={one} clinic={s.name} />
                </>
              ) : (
                <>
                  <SectionHead id="doctors-title" eyebrow="Our physicians" dev="वैद्य" title="Meet" word="your physicians" />
                  <ul className={cn("mx-auto grid gap-6", s.doctors.length === 2 ? "max-w-3xl sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3")}>
                    {s.doctors.map((d, i) => (
                      <DoctorCard key={d.id ?? d.name} d={d} i={i} />
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>
        )}

        {/* ------------------------------------------------ Taking medicines */}
        <section aria-labelledby="medicines-title" className="relative isolate overflow-hidden bg-tl-ink px-4 py-20 text-white sm:px-6 sm:py-24">
          <div aria-hidden className="tl-dots-light absolute inset-0 -z-10" />
          <div className="mx-auto grid max-w-[1200px] items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div className="cm-reveal cm-left relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] lg:aspect-[4/5]">
                <Image src={band.src} alt={band.alt} fill sizes="(min-width:1024px) 480px, 100vw" className="object-cover" />
              </div>
              <span className="absolute -bottom-5 left-6 inline-flex items-center gap-2 rounded-full bg-tl-turmeric px-5 py-2.5 text-sm font-bold text-tl-ink shadow-tl-lg">
                <Diya className="size-5" /> Natural is not the same as harmless
              </span>
            </div>
            <div>
              <SectionHead
                id="medicines-title"
                eyebrow="At home"
                dev="औषध"
                title="Taking Ayurvedic medicines"
                word="safely"
                light
                center={false}
                intro="Ayurvedic medicines are medicines: some classical preparations contain minerals or metals and are given only under supervision. A few habits keep you safe:"
                className="mb-8 sm:mb-10"
              />
              <ul className="grid gap-4 sm:grid-cols-2">
                {safety.map((t, i) => (
                  <li key={t.title} className="cm-reveal rounded-[22px] bg-white/[0.06] p-6 ring-1 ring-white/10" style={{ ["--cm-delay" as string]: `${i * 90}ms` }}>
                    <span className="flex size-11 items-center justify-center rounded-full bg-tl-turmeric/15 text-tl-turmeric">
                      <t.icon aria-hidden className="size-5" strokeWidth={1.75} />
                    </span>
                    <p className="mt-4 font-display text-xl font-medium">{t.title}</p>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-white/70">{t.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Facilities */}
        {shown("facilities") && ((s.facilities.length > 0 || s.equipment.length > 0)) && (
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="facilities-title"
                eyebrow="At the clinic"
                title={s.facilities.length && s.equipment.length ? "Calm, clean and" : "Our"}
                word={s.facilities.length && s.equipment.length ? "well kept" : s.facilities.length ? "facilities" : "equipment"}
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li key={f.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 4) * 80}ms` }}>
                        <div className="h-full rounded-[26px] bg-tl-paper p-7 ring-1 ring-tl-line transition hover:-translate-y-1 hover:shadow-tl">
                          <span className="flex size-12 items-center justify-center rounded-full bg-tl-leaf-soft text-tl-leaf">
                            <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                          </span>
                          <h3 className="mt-5 font-display text-xl font-medium text-tl-ink">{f.name}</h3>
                          {f.description && <p className="mt-2 text-[15px] leading-relaxed text-tl-text/70">{f.description}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal text-center", s.facilities.length > 0 && "mt-12")}>
                  {s.facilities.length > 0 && <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-tl-leaf">Equipment at the clinic</p>}
                  <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="inline-flex items-center gap-2 rounded-full border border-tl-line bg-tl-paper px-4 py-2 text-sm font-semibold text-tl-ink">
                        <span aria-hidden className="size-1.5 rotate-45 bg-tl-turmeric" />
                        {e.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Timings */}
        {hasTimings && (
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 bg-tl-paper px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div>
                <SectionHead id="timings-title" eyebrow="Timings" title="When we're" word="open" center={false} className="mb-7 sm:mb-7" />
                <div className="cm-reveal">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </div>
                {s.appointmentNote && <p className="cm-reveal mt-6 rounded-[22px] bg-tl-turmeric-soft p-5 text-[16px] font-semibold leading-relaxed text-tl-ink">{s.appointmentNote}</p>}
                <div className="cm-reveal mt-5 flex gap-4 rounded-[22px] bg-tl-kumkum-soft p-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tl-paper text-tl-kumkum">
                    <Siren aria-hidden className="size-5" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-medium text-tl-ink">In an emergency, go to a hospital</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-tl-text/75">
                      For chest pain, difficulty breathing, a high fever in a baby, an injury or any emergency, please go to the nearest hospital or call 108.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {phone && (
                        <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tl-leaf px-5 text-sm font-bold text-white transition hover:bg-tl-ink">
                          <Phone aria-hidden className="size-4" /> Call the clinic
                        </a>
                      )}
                      {s.emergencyPhone && (
                        <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tl-paper px-5 text-sm font-bold text-tl-ink">
                          Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="cm-reveal cm-right tl-palm relative self-start rounded-[28px] p-4 sm:p-7">
                <div className="flex items-center justify-between border-b border-tl-brass/20 px-3 pb-4 pt-3">
                  <p className="font-display text-2xl font-medium text-tl-ink">This week</p>
                  <span className="rounded-full bg-tl-paper px-3 py-1 text-xs font-bold text-tl-leaf">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center font-display text-3xl font-medium text-tl-leaf">Open 24 hours, all 7 days</p>
                ) : (
                  <div className="px-1 pb-2 pt-2">
                    <WeekBoard timings={s.timings} />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------- Registration and insurance */}
        {(s.awards.length > 0 || insurance) && (
          <section aria-labelledby="trust-title" className="px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="trust-title"
                eyebrow={s.awards.length && insurance ? "Registration and insurance" : s.awards.length ? "Registration" : "Insurance"}
                title={s.awards.length ? "Registered and" : "Insurance and"}
                word={s.awards.length ? "recognised" : "cashless care"}
              />
              {s.awards.length > 0 && (
                <ul className="flex flex-wrap justify-center gap-5">
                  {s.awards.map((a, i) => (
                    <li key={`${a.title}-${i}`} className="cm-reveal w-full max-w-sm" style={{ ["--cm-delay" as string]: `${i * 100}ms` }}>
                      <div className="tl-palm relative flex h-full items-center gap-4 rounded-[24px] px-7 py-6">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-tl-turmeric-soft text-tl-brass">
                          <Award aria-hidden className="size-6" strokeWidth={1.75} />
                        </span>
                        <span>
                          <span className="block font-display text-lg font-medium leading-snug text-tl-ink">{a.title}</span>
                          {(a.awardingBody || a.year) && <span className="mt-0.5 block text-sm text-tl-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {insurance && (
                <div className={cn("cm-reveal mx-auto max-w-3xl text-center", s.awards.length > 0 && "mt-12")}>
                  {insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-tl-leaf-soft px-4 py-2 font-bold text-tl-leaf">
                      <ShieldCheck aria-hidden className="size-5" /> Cashless treatment available
                    </p>
                  )}
                  {insurance.providers.length > 0 && (
                    <>
                      <p className="mt-5 text-sm font-bold text-tl-muted">Insurers and TPAs we work with</p>
                      <p className="mt-2 font-display text-xl leading-relaxed text-tl-ink">{insurance.providers.join("  ·  ")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title="A look" word="inside" />
              <div className="cm-reveal [&_button]:!rounded-[24px]">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative isolate scroll-mt-20 overflow-hidden bg-tl-leaf px-4 py-20 sm:px-6 sm:py-28">
          <Mandala className="tl-spin absolute -left-32 -top-32 -z-10 hidden size-[440px] text-white/10 md:block" />
          <Sprig className="absolute bottom-8 right-8 -z-10 hidden size-40 text-white/15 lg:block" />
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
            <div className="cm-reveal cm-left">
              <Eyebrow light dev="परामर्श">
                Appointments
              </Eyebrow>
              <h2 id="appointment-title" className="mt-5 font-display text-[34px] font-medium leading-[1.1] text-white sm:text-[46px]">
                Book a <span className="tl-key tl-key-light">consultation</span>
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-white/80">
                Send a request and the clinic will call you back to confirm a time. If it is your first visit, please say so, as first consultations take longer.
              </p>
              <ul className="mt-8 space-y-3">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="flex items-center gap-3 rounded-full bg-white/10 py-2 pl-2 pr-5 font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15">
                      <span className="flex size-10 items-center justify-center rounded-full bg-tl-turmeric text-tl-ink">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full bg-white/10 py-2 pl-2 pr-5 font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15">
                      <span className="flex size-10 items-center justify-center rounded-full bg-tl-paper text-tl-leaf">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      WhatsApp the clinic
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="flex items-center gap-3 rounded-full bg-white/10 py-2 pl-2 pr-5 font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tl-kumkum text-white">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 break-all">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right">
              <div className="rounded-[30px] bg-tl-paper p-6 shadow-tl-lg ring-4 ring-tl-turmeric/40 sm:p-11">
                <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead id="contact-title" eyebrow="Location" title="Visit" word="the clinic" />
            <div className="grid overflow-hidden rounded-[30px] bg-tl-paper ring-1 ring-tl-line lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 p-7 sm:p-10">
                <p className="font-display text-[26px] font-medium text-tl-ink">{s.name}</p>
                <address className="flex gap-3 not-italic text-tl-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-tl-leaf" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-tl-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-tl-leaf" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-tl-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-tl-leaf" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tl-leaf px-5 text-sm font-bold text-white hover:bg-tl-ink">
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-tl-line px-5 text-sm font-bold text-tl-ink hover:border-tl-leaf">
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
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" eyebrow="Quick facts" title="Good to" word="know" />
            <div className="cm-reveal [&_dd]:!text-tl-muted [&_dl>div]:!rounded-[22px] [&_dl>div]:!bg-tl-paper [&_dl>div]:!shadow-none [&_dl>div]:!ring-tl-line [&_dt]:!font-display [&_dt]:!text-lg [&_dt]:!font-medium [&_dt]:!text-tl-ink">
              {seo.quickFacts}
            </div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="relative isolate overflow-hidden bg-tl-ink px-4 text-white sm:px-6">
        <Toran className="absolute inset-x-0 top-0 -z-10 h-[60px] opacity-80 sm:h-[80px]" />
        <Mandala className="absolute -right-24 top-24 -z-10 size-80 text-white/[0.05]" />
        <div className="relative mx-auto max-w-[1200px]">
          <div className="flex flex-col items-center gap-6 border-b border-white/10 pb-16 pt-24 text-center">
            <Diya className="size-12" />
            <p className="max-w-2xl font-display text-[32px] font-medium leading-tight sm:text-[46px]">
              Care that follows <span className="italic text-tl-turmeric">your nature</span>
            </p>
            <a href="#appointment" className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-tl-turmeric px-7 font-bold text-tl-ink transition hover:bg-white">
              <CalendarCheck aria-hidden className="size-5" /> Book a consultation
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-full object-cover" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-full bg-tl-leaf font-display text-lg font-semibold">{initials(s.name)}</span>
                )}
                <span>
                  <span className="block font-display text-xl font-medium leading-tight">{s.name}</span>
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
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-sm text-white/85 transition hover:border-tl-turmeric hover:text-tl-turmeric"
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
              <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-tl-turmeric">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/75 transition hover:text-tl-turmeric">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/75 transition hover:text-tl-turmeric">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-tl-turmeric">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-tl-turmeric/70" />
                    <a href={`tel:+${p}`} className="hover:text-tl-turmeric">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-tl-turmeric/70" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-tl-turmeric">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-tl-turmeric/70" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-tl-turmeric">Clinic hours</p>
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
          className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 rounded-full bg-tl-ink/95 p-1.5 shadow-tl-lg backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-[150%] sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-1.5">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <Phone aria-hidden className="size-4 text-tl-turmeric" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <MessageCircle aria-hidden className="size-4 text-tl-leaf-soft" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-tl-turmeric text-sm font-bold text-tl-ink">
                <CalendarCheck aria-hidden className="size-4" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
