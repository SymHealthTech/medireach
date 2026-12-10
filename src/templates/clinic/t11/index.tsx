import { SITE_STOCK, pickAboutPhoto, stockHero, stockPhoto } from "@/templates/design-photos";
import Image from "next/image";
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarCheck,
  Car,
  Check,
  Clock,
  Droplets,
  HeartHandshake,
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
  Sun,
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
import { Notebook } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Homoeopathy clinic design 1 — "Arnica" (clinic slot t11; Design 1 in the
 * Homeopathy clinic picker). Calm and botanical, like an old apothecary:
 * warm linen and sage with deep moss green, arnica-flower yellow and a touch
 * of lavender; Fraunces headings with one italic word on a yellow brush
 * stroke; remedy-label cards with notched corners and a double rule;
 * line-drawn sprigs and globules.
 *
 * Hero: the clinic's photos fill the screen and come into focus one after
 * another, with the name on a remedy label (hours, doctors and location
 * inside it, so they are always in the first screen) and a turning seal.
 * Then about with an arched photo; "Understanding homoeopathy" (principles,
 * homoeopathy in India, two centuries in five dates, and a note that it is
 * used alongside other care); what the clinic helps with as label cards;
 * the consultation in four steps with what to bring; the clinic's notes
 * (lib/procedures.ts) as a notebook with a reader; the doctor (one: a
 * feature; more: cards); how to take the medicines; facilities; timings
 * with an emergency note; registration and insurance; gallery; appointment
 * on moss; map; quick facts; moss-ink footer with the clinic login.
 *
 * Every section hides itself when empty. Presentation only: H1, intro,
 * quick facts and JSON-LD come from SiteView. NMC / NCH: no ratings,
 * reviews, testimonials, before/after photos, cure or "no side effects"
 * claims; conditions are listed for information. Shared parts (slideshow,
 * open badge, week table, form, back to top) come from Bright Care,
 * re-coloured by `.ar-theme`.
 */

const STOCK = SITE_STOCK["arnica"]!;

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];
const pad = (n: number) => String(n).padStart(2, "0");

/** A line-drawn sprig. Draws itself in when inside a `cm-reveal` block (`now`: on load). */
function Sprig({ className, now }: { className?: string; now?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={cn(now ? "ar-draw-now" : "ar-draw", className)}>
      <path pathLength={1} d="M60 114 C 58 86 60 58 70 30 C 74 20 78 12 84 6" />
      <path pathLength={1} d="M61 92 C 46 90 32 80 24 64 C 40 62 54 72 61 92" />
      <path pathLength={1} d="M62 82 C 74 78 88 66 92 50 C 78 52 66 64 62 82" />
      <path pathLength={1} d="M64 60 C 52 56 42 44 40 30 C 54 32 62 44 64 60" />
      <path pathLength={1} d="M67 48 C 78 44 86 34 88 22 C 76 24 68 34 67 48" />
    </svg>
  );
}

/** Small white globules, as in a homoeopathic medicine bottle. */
function Globules({ className }: { className?: string }) {
  const dots: [number, number, number][] = [
    [20, 30, 9],
    [40, 18, 7],
    [44, 40, 10],
    [66, 28, 8],
    [62, 52, 6],
    [24, 54, 6],
    [84, 44, 7],
  ];
  return (
    <svg aria-hidden viewBox="0 0 100 70" className={className}>
      <defs>
        <radialGradient id="ar-globule" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.7" stopColor="#f4f1e8" />
          <stop offset="1" stopColor="#d9d4c4" />
        </radialGradient>
      </defs>
      {dots.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="url(#ar-globule)" />
      ))}
    </svg>
  );
}

function Eyebrow({ children, light, center }: { children: React.ReactNode; light?: boolean; center?: boolean }) {
  return (
    <p className={cn("flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.2em]", light ? "text-ar-arnica" : "text-ar-moss", center && "justify-center")}>
      <Leaf aria-hidden className="size-4" strokeWidth={1.75} />
      {children}
    </p>
  );
}

function SectionHead({
  eyebrow,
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
      <Eyebrow light={light} center={center}>
        {eyebrow}
      </Eyebrow>
      <h2 id={id} className={cn("mt-5 font-display text-[34px] font-medium leading-[1.1] tracking-[-0.01em] sm:text-[48px]", light ? "text-white" : "text-ar-ink")}>
        {title}
        {word && (
          <>
            {" "}
            <span className={cn("ar-em", light && "ar-em-light")}>{word}</span>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {intro && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/75" : "text-ar-muted")}>{intro}</p>}
    </div>
  );
}

/** A turning seal with the clinic's line of text around a sprig. */
function Seal({ text, className }: { text: string; className?: string }) {
  return (
    <span aria-hidden className={cn("size-36 items-center justify-center rounded-full bg-ar-moss text-ar-paper shadow-ar-lg", className)}>
      <svg viewBox="0 0 160 160" className="ar-spin absolute inset-0 size-full">
        <defs>
          <path id="ar-seal-path" d="M80 80 m -60 0 a 60 60 0 1 1 120 0 a 60 60 0 1 1 -120 0" />
        </defs>
        {/* Fitted to the ring (2π × 60 ≈ 377), so any clinic's words close the circle without overlapping. */}
        <text fill="currentColor" fontSize="11.5" fontWeight="700">
          <textPath href="#ar-seal-path" textLength="372" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <Sprig now className="relative size-14 text-ar-arnica" />
    </span>
  );
}

function DoctorFeature({ d, clinic }: { d: PublicSiteDoctor; clinic: string }) {
  return (
    <div className="grid items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
      <div className="cm-reveal cm-left relative mx-auto w-full max-w-[380px]">
        <span aria-hidden className="absolute -inset-4 translate-x-3 translate-y-3 rounded-[50%] border border-ar-sage" />
        <div className="relative aspect-[4/5] overflow-hidden rounded-[50%] bg-ar-sage-soft">
          {d.photo ? (
            <Image src={d.photo.url} alt={d.photo.alt} fill sizes="(min-width:768px) 380px, 85vw" className="object-cover object-top" />
          ) : (
            <span className="flex size-full items-center justify-center font-display text-7xl font-medium text-ar-moss">{initials(d.name)}</span>
          )}
        </div>
        <Globules className="ar-float absolute -right-2 bottom-8 w-24" />
      </div>
      <div className="cm-reveal cm-right min-w-0">
        <Eyebrow>Your homoeopath</Eyebrow>
        <h3 className="mt-5 font-display text-[38px] font-medium leading-[1.08] text-ar-ink sm:text-[50px]">{d.name}</h3>
        {d.specialty && <p className="mt-3 text-lg font-semibold text-ar-moss">{d.specialty}</p>}
        {d.qualifications && <p className="mt-2 text-[17px] text-ar-text/75">{d.qualifications}</p>}
        {d.role && <p className="mt-5 inline-flex rounded-full bg-ar-arnica-soft px-4 py-1.5 text-sm font-bold text-ar-amber">{d.role}</p>}
        <p className="mt-6 max-w-xl border-l-2 border-ar-sage pl-5 font-display text-[20px] italic leading-relaxed text-ar-ink/85">
          From the first consultation to every follow-up at {clinic}, you see the same doctor, who knows your history.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="inline-flex min-h-12 items-center rounded-full bg-ar-moss px-6 text-white">
            <BookDoctor name={d.name} className="!text-white hover:!text-ar-arnica" />
          </span>
          {d.url && (
            <a
              href={d.url}
              {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-ar-line bg-ar-paper px-6 text-sm font-bold text-ar-ink transition hover:border-ar-moss"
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
      <article className="ar-card flex h-full flex-col items-center rounded-[30px] bg-ar-paper px-6 pb-8 pt-9 text-center ring-1 ring-ar-line">
        <div className="relative w-44">
          <span aria-hidden className="absolute -inset-2.5 translate-x-1.5 translate-y-1.5 rounded-[50%] border border-ar-sage" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[50%] bg-ar-sage-soft">
            {d.photo ? (
              <Image src={d.photo.url} alt={d.photo.alt} fill sizes="176px" className="object-cover object-top" />
            ) : (
              <span aria-hidden className="flex size-full items-center justify-center font-display text-5xl font-medium text-ar-moss">
                {initials(d.name)}
              </span>
            )}
          </div>
        </div>
        {d.role && <p className="mt-6 rounded-full bg-ar-arnica-soft px-3 py-1 text-xs font-bold text-ar-amber">{d.role}</p>}
        <h3 className={cn("font-display text-2xl font-medium text-ar-ink", d.role ? "mt-3" : "mt-6")}>{d.name}</h3>
        {d.specialty && <p className="mt-1 font-semibold text-ar-moss">{d.specialty}</p>}
        {d.qualifications && <p className="mt-3 flex-1 text-sm leading-relaxed text-ar-text/70">{d.qualifications}</p>}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <BookDoctor name={d.name} className="!text-ar-moss hover:!text-ar-ink" />
          {d.url && (
            <a href={d.url} {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})} className="inline-flex items-center gap-1 text-sm font-bold text-ar-ink/70 hover:text-ar-ink">
              Profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

export default function ClinicArnica({ site: s, seo }: SiteTemplateProps) {
  const typeName = s.category?.name ?? "Homoeopathy Clinic";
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
  const sealText = `Homoeopathy · ${(area.split(",")[0] ?? area).slice(0, 18)}${s.yearStarted ? ` · since ${s.yearStarted}` : ""} · `.toUpperCase();

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(s.hiddenSections);
  const nav: NavLink[] = visibleLinks(s.hiddenSections, [
    { label: "About", href: "#about" },
    { label: "Homoeopathy", href: "#homoeopathy" },
    ...(groups.length ? [{ label: "We help with", href: "#treatments" }] : []),
    ...(s.procedures.length ? [{ label: "Notes", href: "#guides" }] : []),
    ...(s.doctors.length ? [{ label: s.doctors.length === 1 ? "Doctor" : "Doctors", href: "#doctors" }] : []),
    ...(hasTimings ? [{ label: "Timings", href: "#timings" }] : []),
    { label: "Contact", href: "#contact" },
    ...(s.cardUrl ? [{ label: "Visiting card", href: s.cardUrl }] : []),
  ]);
  const footerLinks: NavLink[] = visibleLinks(s.hiddenSections, [
    ...nav.filter((l) => l.href.startsWith("#")),
    { label: "Your consultation", href: "#consultation" },
    ...(s.gallery.length ? [{ label: "Gallery", href: "#gallery" }] : []),
    ...(s.facilities.length || s.equipment.length ? [{ label: "Facilities", href: "#facilities" }] : []),
  ]);
  const figures = [
    ...(years ? [{ value: years, suffix: "+", label: "Years in practice" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Homoeopath" : "Homoeopaths" }] : []),
    ...(s.services.length ? [{ value: s.services.length, suffix: "", label: "Areas of care" }] : []),
  ];

  const principles = [
    {
      title: "The whole person",
      text: "Along with the complaint, the homoeopath asks about sleep, appetite, temperament and what makes you feel better or worse, and chooses the medicine from that whole picture.",
    },
    {
      title: "The principle of similars",
      text: "Homoeopathy's founding idea, similia similibus curentur: a substance that causes certain symptoms in a healthy person is given in tiny doses for similar symptoms.",
    },
    { title: "One medicine at a time", text: "Usually a single medicine is given, so that its effect can be followed carefully at each follow-up and the dose changed if needed." },
    {
      title: "The smallest dose",
      text: "Medicines are prepared by repeated dilution and shaking, called potentisation, and given as sugar globules, tablets or drops, in as few doses as needed.",
    },
  ];
  const india = [
    "One of the AYUSH systems of medicine, under the Ministry of Ayush, Government of India.",
    "Regulated by the National Commission for Homoeopathy, under the NCH Act, 2020.",
    "Homoeopathic doctors hold a BHMS degree: five and a half years, including a one-year internship. Many go on to an MD (Hom.).",
    "Every practitioner must be registered with a State Board or Council of Homoeopathy.",
  ];
  const history = [
    { year: "1796", text: "Samuel Hahnemann, a German physician, describes the principle of similars." },
    { year: "1810", text: "The Organon of Medicine, homoeopathy's founding text, is published." },
    { year: "1839", text: "Dr. Honigberger treats Maharaja Ranjit Singh in Lahore; homoeopathy takes root in India." },
    { year: "1973", text: "The Homoeopathy Central Council Act gives homoeopathy national recognition and a register." },
    { year: "2020", text: "The National Commission for Homoeopathy Act sets today's standards for education and practice." },
  ];
  const steps = [
    {
      title: "Case-taking",
      time: "45–90 minutes",
      text: "You describe the problem in your own words. The doctor then asks about your health history, family history, sleep, appetite, energy and mood, and what makes symptoms better or worse.",
    },
    { title: "Examination and reports", time: "As needed", text: "A physical examination and a look at your reports. Tests are suggested only when they would change the plan." },
    { title: "Your medicine, explained", time: "At the clinic", text: "The doctor explains the medicine, how and when to take it, what to watch for, and any changes to food or routine." },
    { title: "Follow-ups", time: "Every 2–6 weeks", text: "To see how you are and adjust the medicine. Once the doctor knows you, follow-ups are usually much shorter visits." },
  ];
  const bring = ["Recent reports and prescriptions", "A list of every medicine and supplement you take", "Notes on when the problem began and what changes it", "For children: the vaccination card and growth record"];
  const tips = [
    { icon: Droplets, title: "On a clean tongue", text: "Let globules dissolve on the tongue. Most homoeopaths advise a gap of about 15 minutes from food, drinks and toothpaste." },
    { icon: HeartHandshake, title: "Without touching them", text: "Tip the globules into the cap, then into your mouth, so that they aren't handled." },
    { icon: Sun, title: "Stored with care", text: "Keep bottles closed, away from sunlight and heat, and from strong smells such as camphor, perfume and menthol balms." },
    { icon: Pill, title: "With your other medicines", text: "Don't stop medicines another doctor has prescribed. Tell both doctors everything you take." },
  ];

  return (
    <div id="top" className="ar-theme overflow-x-clip bg-ar-linen font-sans text-ar-text">
      <RevealObserver rootId="top" />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate overflow-hidden bg-ar-ink">
          <HeroSlides
            slides={slides}
            slideClass="ar-slide"
            controlsClass="bottom-6 right-4 rounded-full bg-ar-ink/60 px-3.5 py-2 backdrop-blur sm:right-6 lg:bottom-8 lg:right-10"
            barClass="bg-white/35 hover:bg-white/60"
            pauseClass="text-white ring-white/35 hover:bg-white/15"
          />
          <div className="relative z-10 mx-auto flex w-full max-w-[1240px] px-4 pb-6 pt-[min(62vw,340px)] sm:px-6 sm:pb-10 sm:pt-[380px] lg:min-h-[min(860px,calc(100svh-74px))] lg:items-center lg:py-14 short:py-8">
            <div className="relative w-full lg:max-w-[600px] short:lg:max-w-[560px]">
              <Seal text={sealText} className="absolute -right-14 -top-12 z-10 hidden lg:flex short:hidden" />
              <div className="ar-lift cm-rise">
                <div className="ar-label px-6 pb-6 pt-9 text-center sm:px-11 sm:pb-8 sm:pt-11 short:pt-8">
                  <p className="flex items-center justify-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em] text-ar-moss">
                    <span aria-hidden className="h-px w-8 bg-ar-sage" />
                    Homoeopathic care{s.yearStarted ? <span className="max-sm:hidden">{` · Est. ${s.yearStarted}`}</span> : null}
                    <span aria-hidden className="h-px w-8 bg-ar-sage" />
                  </p>
                  <div className="mt-5 [&_h1]:!font-display [&_h1]:!text-[36px] [&_h1]:!font-medium [&_h1]:!leading-[1.06] [&_h1]:!tracking-[-0.015em] [&_h1]:!text-ar-ink sm:[&_h1]:!text-[50px] lg:[&_h1]:!text-[54px] short:[&_h1]:!text-[44px] [&_p]:!mt-3 [&_p]:!justify-center [&_p]:!text-[14px] [&_p]:!font-semibold [&_p]:!text-ar-muted [&_svg]:!text-ar-moss short:mt-3">
                    {seo.heading}
                  </div>
                  {s.tagline && <p className="mx-auto mt-4 max-w-md font-display text-[19px] italic leading-snug text-ar-ink/75 sm:text-[21px]">{s.tagline}</p>}
                  <div aria-hidden className="mt-6 flex items-center justify-center gap-2 short:mt-4">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span key={i} className={cn("rounded-full", i === 2 ? "size-2.5 bg-ar-arnica" : "size-1.5 bg-ar-sage")} />
                    ))}
                  </div>
                  <div id="hero-actions" className="mt-6 grid grid-cols-2 gap-2.5 sm:flex sm:justify-center short:mt-4">
                    <a href="#appointment" className="col-span-2 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-ar-moss px-7 font-bold text-white transition hover:bg-ar-ink">
                      <CalendarCheck aria-hidden className="size-5" /> Book a consultation
                    </a>
                    {wa && (
                      <a
                        href={wa}
                        target="_blank"
                        rel="noopener"
                        className={cn("inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-ar-line bg-ar-paper px-6 font-bold text-ar-ink transition hover:border-ar-moss", !phone && "col-span-2")}
                      >
                        <MessageCircle aria-hidden className="size-5 text-ar-moss" /> WhatsApp
                      </a>
                    )}
                    {phone && (
                      <a
                        href={`tel:+${phone}`}
                        className={cn("inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-ar-line bg-ar-paper px-6 font-bold text-ar-ink sm:hidden", !wa && "col-span-2")}
                      >
                        <Phone aria-hidden className="size-5 text-ar-moss" /> Call
                      </a>
                    )}
                  </div>

                  {/* Hours, doctors and location: inside the label, so always in the first screen. */}
                  <ul className="mt-7 grid gap-px overflow-hidden rounded-[18px] bg-ar-line text-left ring-1 ring-ar-line sm:grid-cols-3 short:mt-5">
                    <li className="bg-ar-linen p-4">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ar-moss">
                        <Clock aria-hidden className="size-3.5" /> Hours
                      </p>
                      <p className="mt-1.5 text-[14px] font-semibold leading-snug text-ar-ink">
                        {s.is24x7 ? "Open 24 hours, all 7 days" : hourLines[0] ? `${hourLines[0].days} · ${hourLines[0].hours}` : "Please call for timings"}
                      </p>
                      {hasTimings && (
                        <span className="mt-2 block [&>span]:!px-2.5 [&>span]:!py-1 [&>span]:!text-xs">
                          <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                        </span>
                      )}
                    </li>
                    {shown("doctors") && s.doctors.length > 0 && (
                      <li className="bg-ar-linen">
                        <a href="#doctors" className="block h-full p-4 transition hover:bg-ar-paper">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ar-moss">
                            <Stethoscope aria-hidden className="size-3.5" /> {s.doctors.length === 1 ? "Your doctor" : "Doctors"}
                          </p>
                          <p className="mt-1.5 text-[14px] font-semibold leading-snug text-ar-ink">{s.doctors.length <= 2 ? s.doctors.map((d) => d.name).join(" & ") : `${s.doctors.length} homoeopaths`}</p>
                          {one?.qualifications && <p className="mt-0.5 line-clamp-1 text-xs text-ar-muted">{one.qualifications}</p>}
                        </a>
                      </li>
                    )}
                    <li className={cn("bg-ar-linen", !s.doctors.length && "sm:col-span-2")}>
                      <a href={s.directionsUrl} target="_blank" rel="noopener" className="block h-full p-4 transition hover:bg-ar-paper">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ar-moss">
                          <MapPin aria-hidden className="size-3.5" /> Find us
                        </p>
                        <p className="mt-1.5 text-[14px] font-semibold leading-snug text-ar-ink">
                          {area}, {city} <ArrowUpRight aria-hidden className="inline size-3.5" />
                        </p>
                        {s.address.landmark && <p className="mt-0.5 line-clamp-1 text-xs text-ar-muted">{s.address.landmark}</p>}
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1200px] items-center gap-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
            <div className="cm-reveal cm-left relative mx-auto w-full max-w-[440px]">
              <span aria-hidden className="absolute -inset-4 -translate-x-3 translate-y-3 rounded-t-full border border-ar-sage" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-ar-sage-soft">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 440px, 90vw" className="object-cover" />
              </div>
              <Sprig className="absolute -left-10 -top-6 hidden size-28 text-ar-moss/70 sm:block" />
              <Globules className="ar-float absolute -right-6 top-16 w-24" />
              {s.logo && (
                <span className="absolute -bottom-6 -right-3 flex size-28 items-center justify-center rounded-full bg-ar-paper p-1.5 shadow-ar-lg sm:-right-8">
                  <Image src={s.logo.url} alt={s.logo.alt} width={120} height={120} className="size-full rounded-full object-cover" />
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="cm-reveal">
                <Eyebrow>About the clinic</Eyebrow>
                <h2 id="about-title" className="mt-5 font-display text-[34px] font-medium leading-[1.1] tracking-[-0.01em] text-ar-ink sm:text-[48px]">
                  {s.yearStarted ? (
                    <>
                      Caring for {area} <span className="ar-em">since {s.yearStarted}</span>
                    </>
                  ) : (
                    <>
                      Welcome to <span className="ar-em">{s.name}</span>
                    </>
                  )}
                </h2>
              </div>
              <div className="cm-reveal mt-8 space-y-4 text-[17px] leading-relaxed text-ar-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="font-display text-[21px] leading-relaxed text-ar-ink">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              {figures.length > 0 && (
                <ul className="cm-reveal mt-10 grid grid-cols-3 divide-x divide-ar-line border-y border-ar-line" style={{ ["--cm-delay" as string]: "200ms" }}>
                  {figures.map((f) => (
                    <li key={f.label} className="px-3 py-5 text-center first:pl-0 sm:px-5">
                      <p className="font-display text-[34px] font-medium leading-none text-ar-amber sm:text-[42px]">
                        <CountUp value={f.value} suffix={f.suffix} />
                      </p>
                      <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-ar-muted">{f.label}</p>
                    </li>
                  ))}
                </ul>
              )}
              <div className="cm-reveal mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-ar-muted" style={{ ["--cm-delay" as string]: "260ms" }}>
                {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && (
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck aria-hidden className="size-4 text-ar-moss" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* --------------------------------------------- Understanding homoeopathy */}
        {shown("homoeopathy") && (
        <section id="homoeopathy" aria-labelledby="homoeopathy-title" className="relative scroll-mt-24 overflow-hidden bg-ar-sage-soft px-4 py-20 sm:px-6 sm:py-28">
          <Sprig className="absolute -right-10 top-10 hidden size-64 text-ar-moss/15 md:block" />
          <Sprig className="absolute -left-16 bottom-0 hidden size-72 -scale-x-100 text-ar-moss/10 lg:block" />
          <div className="relative mx-auto max-w-[1200px]">
            <SectionHead
              id="homoeopathy-title"
              eyebrow="Understanding homoeopathy"
              title="Medicine chosen for"
              word="the whole person"
              intro="Homoeopathy is a system of medicine developed by the German physician Samuel Hahnemann at the end of the 18th century. In India it is one of the recognised AYUSH systems, practised by registered homoeopathic doctors."
            />
            <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {principles.map((p, i) => (
                <li key={p.title} className="cm-reveal" style={{ ["--cm-delay" as string]: `${i * 100}ms` }}>
                  <div className="ar-label h-full px-7 pb-8 pt-9">
                    <p className="font-display text-[30px] font-medium leading-none text-ar-amber">{ROMAN[i]}</p>
                    <h3 className="mt-5 font-display text-[22px] font-medium leading-snug text-ar-ink">{p.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-ar-text/75">{p.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div className="cm-reveal cm-left relative overflow-hidden rounded-[28px] bg-ar-moss p-8 text-white sm:p-10">
                <Sprig className="absolute -bottom-6 -right-6 size-40 text-white/10" />
                <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-ar-arnica">In India</p>
                <h3 className="mt-3 font-display text-[28px] font-medium leading-tight">Homoeopathy in India</h3>
                <ul className="relative mt-6 space-y-4">
                  {india.map((t) => (
                    <li key={t} className="flex gap-3 text-[15px] leading-relaxed text-white/85">
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-ar-arnica text-ar-ink">
                        <Check aria-hidden className="size-3.5" strokeWidth={3} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="cm-reveal cm-right rounded-[28px] bg-ar-paper p-8 ring-1 ring-ar-line sm:p-10">
                <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-ar-moss">A short history</p>
                <h3 className="mt-3 font-display text-[28px] font-medium leading-tight text-ar-ink">Two centuries of homoeopathy</h3>
                <ol className="relative mt-7 space-y-5 before:absolute before:bottom-2 before:left-[59px] before:top-2 before:w-px before:bg-ar-line">
                  {history.map((h) => (
                    <li key={h.year} className="relative grid grid-cols-[52px_minmax(0,1fr)] gap-6">
                      <span className="font-display text-xl font-medium tabular-nums text-ar-amber">{h.year}</span>
                      <span aria-hidden className="absolute left-[55px] top-2 size-2.5 rounded-full bg-ar-sage ring-4 ring-ar-paper" />
                      <p className="text-[15px] leading-relaxed text-ar-text/80">{h.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <p className="cm-reveal mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-[20px] bg-ar-paper/70 px-5 py-4 text-[15px] leading-relaxed text-ar-text/80">
              <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-ar-moss" />
              Homoeopathy is used alongside, not instead of, emergency and specialist care. Please don&apos;t stop medicines another doctor has prescribed without speaking to them first.
            </p>
          </div>
        </section>
        )}

        {/* ------------------------------------------------------ Treatments */}
        {shown("treatments") && groups.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <div className="mb-12 grid gap-5 sm:mb-14 lg:grid-cols-2 lg:items-end lg:gap-16">
                <SectionHead id="treatments-title" eyebrow="What we help with" title="Care for" word="every age" center={false} className="mb-0 sm:mb-0" />
                <p className="cm-reveal text-[17px] leading-relaxed text-ar-muted">
                  The problems patients most often bring to {s.name}. They are listed for information: whether homoeopathy suits you, and alongside which other care, is decided at your consultation.
                </p>
              </div>
              <div className="columns-1 gap-5 md:columns-2 lg:columns-3">
                {groups.map((g, gi) => {
                  const Icon = SERVICE_ICONS[g.items[0]!.icon];
                  return (
                    <article key={g.group} className="cm-reveal mb-5 break-inside-avoid rounded-[26px] bg-ar-paper p-6 ring-1 ring-ar-line sm:p-7" style={{ ["--cm-delay" as string]: `${(gi % 3) * 90}ms` }}>
                      <div className="flex items-center gap-4 border-b border-ar-line pb-5">
                        <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full", gi % 2 ? "bg-ar-lavender-soft text-ar-plum" : "bg-ar-arnica-soft text-ar-amber")}>
                          <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ar-muted">
                            No. {pad(gi + 1)} · {g.items.length} {g.items.length === 1 ? "entry" : "entries"}
                          </p>
                          <h3 className="mt-0.5 font-display text-[23px] font-medium leading-snug text-ar-ink">{g.group}</h3>
                        </div>
                      </div>
                      <ul className="mt-2 divide-y divide-dashed divide-ar-line">
                        {g.items.map((it) => (
                          <li key={it.name} className="flex gap-3 py-3.5">
                            <Leaf aria-hidden className="mt-1 size-4 shrink-0 text-ar-sage" strokeWidth={2} />
                            <span>
                              <span className="block font-semibold leading-snug text-ar-ink">{it.name}</span>
                              {it.text && <span className="mt-1 block text-[14px] leading-relaxed text-ar-text/65">{it.text}</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ---------------------------------------------------- Consultation */}
        {shown("consultation") && (
        <section id="consultation" aria-labelledby="consultation-title" className="scroll-mt-24 bg-ar-paper px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1200px] gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHead
                id="consultation-title"
                eyebrow="Your consultation"
                title="What happens at"
                word="your first visit"
                intro="The first consultation is long and unhurried, because the medicine is chosen for you as well as for the complaint."
                center={false}
                className="mb-8 sm:mb-8"
              />
              <div className="cm-reveal rounded-[24px] bg-ar-arnica-soft p-6 sm:p-7">
                <p className="font-display text-xl font-medium text-ar-ink">What to bring</p>
                <ul className="mt-4 space-y-3">
                  {bring.map((b) => (
                    <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-ar-text/85">
                      <Check aria-hidden className="mt-1 size-4 shrink-0 text-ar-amber" strokeWidth={2.5} />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <ol className="cm-reveal relative space-y-6">
              <span aria-hidden className="ar-stem absolute bottom-10 left-[27px] top-10 w-0.5 rounded-full bg-ar-sage sm:left-[31px]" />
              {steps.map((st, i) => (
                <li key={st.title} className="relative flex gap-5 sm:gap-7">
                  <span className="relative z-10 flex size-14 shrink-0 items-center justify-center rounded-full bg-ar-linen font-display text-2xl font-medium text-ar-moss ring-1 ring-ar-sage sm:size-16 sm:text-[28px]">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1 rounded-[24px] bg-ar-linen p-6 sm:p-7">
                    <p className="inline-flex rounded-full bg-ar-paper px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-ar-moss ring-1 ring-ar-line">{st.time}</p>
                    <h3 className="mt-3 font-display text-[24px] font-medium text-ar-ink">{st.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-ar-text/75">{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        )}

        {/* ------------------------------------------------ Notes (guides) */}
        {shown("guides") && s.procedures.length > 0 && (
          <section id="guides" aria-labelledby="guides-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="guides-title"
                eyebrow="From the clinic's notebook"
                title="Notes on"
                word="homoeopathy"
                intro="Short notes from the clinic: what to expect, how to take your medicines, and answers to the questions patients ask most."
              />
              <Notebook items={s.procedures} clinic={s.name} />
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 bg-ar-mist px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              {one ? (
                <>
                  <h2 id="doctors-title" className="sr-only">
                    Your doctor
                  </h2>
                  <DoctorFeature d={one} clinic={s.name} />
                </>
              ) : (
                <>
                  <SectionHead id="doctors-title" eyebrow="Our doctors" title="Meet" word="your homoeopaths" />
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
        <section aria-labelledby="medicines-title" className="bg-ar-ink px-4 py-20 text-white sm:px-6 sm:py-24">
          <div className="mx-auto grid max-w-[1200px] items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div className="cm-reveal cm-left relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] lg:aspect-[4/5]">
                <Image src={band.src} alt={band.alt} fill sizes="(min-width:1024px) 480px, 100vw" className="object-cover" />
              </div>
              <span className="absolute -bottom-5 left-6 rounded-full bg-ar-arnica px-5 py-2.5 text-sm font-bold text-ar-ink shadow-ar-lg">Your doctor&apos;s advice comes first</span>
            </div>
            <div>
              <SectionHead
                id="medicines-title"
                eyebrow="At home"
                title="Taking your"
                word="medicines"
                light
                center={false}
                intro="Take the dose your doctor gives you, as often as advised. Alongside it, a few habits most homoeopaths suggest:"
                className="mb-8 sm:mb-10"
              />
              <ul className="grid gap-4 sm:grid-cols-2">
                {tips.map((t, i) => (
                  <li key={t.title} className="cm-reveal rounded-[22px] bg-white/[0.06] p-6 ring-1 ring-white/10" style={{ ["--cm-delay" as string]: `${i * 90}ms` }}>
                    <span className="flex size-11 items-center justify-center rounded-full bg-ar-sage/20 text-ar-arnica">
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
                title={s.facilities.length && s.equipment.length ? "Quiet, clean and" : "Our"}
                word={s.facilities.length && s.equipment.length ? "well kept" : s.facilities.length ? "facilities" : "equipment"}
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li key={f.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 4) * 80}ms` }}>
                        <div className="h-full rounded-[26px] bg-ar-paper p-7 ring-1 ring-ar-line transition hover:-translate-y-1 hover:shadow-ar">
                          <span className="flex size-12 items-center justify-center rounded-full bg-ar-sage-soft text-ar-moss">
                            <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                          </span>
                          <h3 className="mt-5 font-display text-xl font-medium text-ar-ink">{f.name}</h3>
                          {f.description && <p className="mt-2 text-[15px] leading-relaxed text-ar-text/70">{f.description}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal text-center", s.facilities.length > 0 && "mt-12")}>
                  {s.facilities.length > 0 && <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-ar-moss">Equipment at the clinic</p>}
                  <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="inline-flex items-center gap-2 rounded-full border border-ar-line bg-ar-paper px-4 py-2 text-sm font-semibold text-ar-ink">
                        <span aria-hidden className="size-1.5 rounded-full bg-ar-arnica" />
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
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 bg-ar-paper px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div>
                <SectionHead id="timings-title" eyebrow="Timings" title="When we're" word="open" center={false} className="mb-7 sm:mb-7" />
                <div className="cm-reveal">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </div>
                {s.appointmentNote && <p className="cm-reveal mt-6 rounded-[22px] bg-ar-arnica-soft p-5 text-[16px] font-semibold leading-relaxed text-ar-ink">{s.appointmentNote}</p>}
                <div className="cm-reveal mt-5 flex gap-4 rounded-[22px] bg-ar-lavender-soft p-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ar-paper text-ar-plum">
                    <Siren aria-hidden className="size-5" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-medium text-ar-ink">In an emergency, go to a hospital</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-ar-text/75">
                      For chest pain, difficulty breathing, a high fever in a baby, an injury or any emergency, please go to the nearest hospital or call 108.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {phone && (
                        <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ar-moss px-5 text-sm font-bold text-white transition hover:bg-ar-ink">
                          <Phone aria-hidden className="size-4" /> Call the clinic
                        </a>
                      )}
                      {s.emergencyPhone && (
                        <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ar-paper px-5 text-sm font-bold text-ar-ink">
                          Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="cm-reveal cm-right ar-label self-start p-4 sm:p-7">
                <div className="flex items-center justify-between border-b border-ar-line px-3 pb-4 pt-3">
                  <p className="font-display text-2xl font-medium text-ar-ink">This week</p>
                  <span className="rounded-full bg-ar-sage-soft px-3 py-1 text-xs font-bold text-ar-moss">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center font-display text-3xl font-medium text-ar-moss">Open 24 hours, all 7 days</p>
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
                    <li key={`${a.title}-${i}`} className="cm-reveal ar-lift w-full max-w-sm" style={{ ["--cm-delay" as string]: `${i * 100}ms` }}>
                      <div className="ar-label flex h-full items-center gap-4 px-7 py-6">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ar-arnica-soft text-ar-amber">
                          <Award aria-hidden className="size-6" strokeWidth={1.75} />
                        </span>
                        <span>
                          <span className="block font-display text-lg font-medium leading-snug text-ar-ink">{a.title}</span>
                          {(a.awardingBody || a.year) && <span className="mt-0.5 block text-sm text-ar-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {insurance && (
                <div className={cn("cm-reveal mx-auto max-w-3xl text-center", s.awards.length > 0 && "mt-12")}>
                  {insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-ar-sage-soft px-4 py-2 font-bold text-ar-moss">
                      <ShieldCheck aria-hidden className="size-5" /> Cashless treatment available
                    </p>
                  )}
                  {insurance.providers.length > 0 && (
                    <>
                      <p className="mt-5 text-sm font-bold text-ar-muted">Insurers and TPAs we work with</p>
                      <p className="mt-2 font-display text-xl leading-relaxed text-ar-ink">{insurance.providers.join("  ·  ")}</p>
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
        <section id="appointment" aria-labelledby="appointment-title" className="relative isolate scroll-mt-20 overflow-hidden bg-ar-moss px-4 py-20 sm:px-6 sm:py-28">
          <Sprig className="absolute -left-10 top-10 -z-10 hidden size-72 text-white/10 md:block" />
          <Globules className="ar-float-2 absolute bottom-10 right-8 -z-10 hidden w-36 opacity-60 lg:block" />
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
            <div className="cm-reveal cm-left">
              <Eyebrow light>Appointments</Eyebrow>
              <h2 id="appointment-title" className="mt-5 font-display text-[34px] font-medium leading-[1.1] text-white sm:text-[46px]">
                Book a <span className="ar-em ar-em-light">consultation</span>
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-white/80">Send a request and the clinic will call you back to confirm a time. If it is your first visit, please say so, as first consultations take longer.</p>
              <ul className="mt-8 space-y-3">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="flex items-center gap-3 rounded-full bg-white/10 py-2 pl-2 pr-5 font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15">
                      <span className="flex size-10 items-center justify-center rounded-full bg-ar-arnica text-ar-ink">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full bg-white/10 py-2 pl-2 pr-5 font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15">
                      <span className="flex size-10 items-center justify-center rounded-full bg-ar-paper text-ar-moss">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      WhatsApp the clinic
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="flex items-center gap-3 rounded-full bg-white/10 py-2 pl-2 pr-5 font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ar-sage text-ar-ink">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 break-all">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right ar-lift">
              <div className="ar-label p-6 sm:p-11">
                <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead id="contact-title" eyebrow="Location" title="Visit" word="the clinic" />
            <div className="grid overflow-hidden rounded-[30px] bg-ar-paper ring-1 ring-ar-line lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 p-7 sm:p-10">
                <p className="font-display text-[26px] font-medium text-ar-ink">{s.name}</p>
                <address className="flex gap-3 not-italic text-ar-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-ar-moss" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-ar-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-ar-moss" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-ar-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-ar-moss" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ar-moss px-5 text-sm font-bold text-white hover:bg-ar-ink">
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ar-line px-5 text-sm font-bold text-ar-ink hover:border-ar-moss">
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
            <div className="cm-reveal [&_dd]:!text-ar-muted [&_dl>div]:!rounded-[22px] [&_dl>div]:!bg-ar-paper [&_dl>div]:!shadow-none [&_dl>div]:!ring-ar-line [&_dt]:!font-display [&_dt]:!text-lg [&_dt]:!font-medium [&_dt]:!text-ar-ink">
              {seo.quickFacts}
            </div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="relative overflow-hidden bg-ar-ink px-4 text-white sm:px-6">
        <Sprig className="absolute -right-12 -top-6 size-72 text-white/[0.06]" />
        <div className="relative mx-auto max-w-[1200px]">
          <div className="flex flex-col items-center gap-6 border-b border-white/10 py-16 text-center">
            <Globules className="w-20" />
            <p className="max-w-2xl font-display text-[32px] font-medium leading-tight sm:text-[46px]">
              A consultation that <span className="italic text-ar-arnica">takes its time</span>
            </p>
            <a href="#appointment" className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-ar-arnica px-7 font-bold text-ar-ink transition hover:bg-white">
              <CalendarCheck aria-hidden className="size-5" /> Book a consultation
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-full object-cover" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-full bg-ar-moss font-display text-lg font-semibold">{initials(s.name)}</span>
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
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-sm text-white/85 transition hover:border-ar-arnica hover:text-ar-arnica"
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
              <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-ar-arnica">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/75 transition hover:text-ar-arnica">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/75 transition hover:text-ar-arnica">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-ar-arnica">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-ar-sage" />
                    <a href={`tel:+${p}`} className="hover:text-ar-arnica">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-ar-sage" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-ar-arnica">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-ar-sage" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-ar-arnica">Clinic hours</p>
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
          className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 rounded-full bg-ar-ink/95 p-1.5 shadow-ar-lg backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-[150%] sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-1.5">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <Phone aria-hidden className="size-4 text-ar-arnica" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <MessageCircle aria-hidden className="size-4 text-ar-sage" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-ar-arnica text-sm font-bold text-ar-ink">
                <CalendarCheck aria-hidden className="size-4" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
