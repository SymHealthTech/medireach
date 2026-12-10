import { SITE_STOCK, pickAboutPhoto, stockHero, stockPhoto } from "@/templates/design-photos";
import Image from "next/image";
import { ArrowUpRight, Award, BadgeCheck, CalendarCheck, Car, Check, Clock, Landmark, Mail, MapPin, MessageCircle, Phone, Pill, ShieldCheck, Siren, Stethoscope, Syringe } from "lucide-react";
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
import { FillLine, Myths, Notes, Wheel } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Homoeopathy clinic design 3 — "Calendula" (clinic slot t13; Design 3 in
 * the Homeopathy clinic picker), named after the marigold. Warm and sunny
 * where Arnica (Design 1) is an old apothecary and Pulsatilla (Design 2) is
 * cool violet: cream and sand with deep teal ink, calendula orange and
 * peach; Fraunces headings with the key word circled by a hand-drawn
 * marigold loop; rounded "bento" tiles, flowers drawn as petals, sunburst
 * rays.
 *
 * Hero: a bento of tiles: the name, tagline and buttons; the clinic's
 * photos rising into a tall tile; today's hours, the doctors and the
 * location. Then about; "a consultation about all of you": a calendula of
 * eight petals, one for each part of life the homoeopath asks about, with
 * an example question; "homoeopathy, simply explained" (three principles,
 * homoeopathy in India, and cards that turn over to correct common
 * misunderstandings); what the clinic helps with as tiles; the care journey
 * from before the first visit to the months after, along a line that fills
 * as you scroll; the clinic's notes (lib/procedures.ts) as a list beside a
 * preview, with a reader; doctors in petal frames (one: a feature);
 * "part of your care, never all of it" on marigold, with the emergency
 * note; facilities; timings; registration and insurance; gallery;
 * appointment on teal; map; quick facts; teal footer with the clinic login.
 *
 * Every section hides itself when empty. Presentation only: H1, intro,
 * quick facts and JSON-LD come from SiteView. NMC / NCH: no ratings,
 * reviews, testimonials, before/after photos, cure or "no side effects"
 * claims; conditions are listed for information. Shared parts (slideshow,
 * open badge, week table, form, back to top) come from Bright Care,
 * re-coloured by `.ca-theme`.
 */

const STOCK = SITE_STOCK["calendula"]!;

/** A calendula flower: two rings of petals, with a coloured centre when `centre` names a colour (decorative). */
function Bloom({ className, petals = 16, centre }: { className?: string; petals?: number; centre?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={className}>
      {[...Array(petals)].map((_, i) => (
        <ellipse key={`o${i}`} cx="100" cy="42" rx="12" ry="40" fill="currentColor" transform={`rotate(${(i * 360) / petals} 100 100)`} />
      ))}
      {[...Array(petals)].map((_, i) => (
        <ellipse key={`i${i}`} cx="100" cy="62" rx="8" ry="24" fill="currentColor" opacity={0.6} transform={`rotate(${(i * 360) / petals + 180 / petals} 100 100)`} />
      ))}
      {centre && <circle cx="100" cy="100" r="22" fill={centre} />}
    </svg>
  );
}

/** A word circled by a hand-drawn marigold loop that draws itself in (`now`: on load). */
function Loop({ children, tone = "sun", now }: { children: React.ReactNode; tone?: "sun" | "cream"; now?: boolean }) {
  return (
    <span className="relative inline-block whitespace-nowrap px-[0.12em]">
      <svg aria-hidden viewBox="0 0 200 60" preserveAspectRatio="none" className={cn("pointer-events-none absolute -inset-x-[6%] -inset-y-[22%] h-[144%] w-[112%] overflow-visible", now ? "ca-loop-now" : "ca-loop")}>
        <path
          pathLength={1}
          d="M14 36 C 8 18, 62 6, 112 6 C 162 6, 196 18, 192 34 C 188 50, 130 57, 82 55 C 36 53, 4 44, 12 28 C 18 16, 52 9, 88 8"
          fill="none"
          stroke={tone === "cream" ? "var(--color-ca-cream)" : "var(--color-ca-marigold)"}
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}

function Eyebrow({ children, tone }: { children: React.ReactNode; tone?: "light" | "sun" }) {
  return (
    <p className={cn("flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.18em]", tone === "light" ? "text-ca-petal" : tone === "sun" ? "text-ca-ink" : "text-ca-amber")}>
      <Bloom className={cn("size-4 shrink-0", tone === "light" ? "text-ca-marigold" : tone === "sun" ? "text-ca-cream" : "text-ca-marigold")} petals={12} />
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
  tone,
  center = true,
  className,
}: {
  eyebrow: string;
  title: string;
  word?: string;
  after?: string;
  intro?: string;
  id: string;
  tone?: "light" | "sun";
  center?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("cm-reveal mb-12 sm:mb-16", center ? "mx-auto flex max-w-2xl flex-col items-center text-center" : "max-w-2xl", className)}>
      <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      <h2 id={id} className={cn("mt-5 font-display text-[36px] font-medium leading-[1.08] tracking-[-0.025em] sm:text-[52px]", tone === "light" ? "text-white" : "text-ca-ink")}>
        {title}
        {word && (
          <>
            {" "}
            <Loop tone={tone === "sun" ? "cream" : "sun"}>{word}</Loop>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {intro && <p className={cn("mt-5 text-[17px] leading-relaxed", tone === "light" ? "text-white/75" : tone === "sun" ? "text-ca-ink/80" : "text-ca-muted")}>{intro}</p>}
    </div>
  );
}

/** A doctor's portrait in a ring of calendula petals. */
function PetalFrame({ d, size, sizes }: { d: PublicSiteDoctor; size: string; sizes: string }) {
  return (
    <div className={cn("group relative shrink-0", size)}>
      <svg aria-hidden viewBox="0 0 200 200" className="absolute -inset-[11%] size-[122%] transition-transform duration-[1600ms] ease-out group-hover:rotate-[30deg]">
        {[...Array(28)].map((_, i) => (
          <ellipse key={i} cx="100" cy="14" rx="6.5" ry="15" fill={i % 2 ? "var(--color-ca-petal)" : "var(--color-ca-marigold)"} transform={`rotate(${(i * 360) / 28} 100 100)`} />
        ))}
      </svg>
      <div className="relative size-full overflow-hidden rounded-full bg-ca-peach ring-4 ring-ca-cream">
        {d.photo ? (
          <Image src={d.photo.url} alt={d.photo.alt} fill sizes={sizes} className="object-cover object-top" />
        ) : (
          <span className="flex size-full items-center justify-center font-display text-5xl font-semibold text-ca-amber">{initials(d.name)}</span>
        )}
      </div>
    </div>
  );
}

function DoctorFeature({ d, clinic }: { d: PublicSiteDoctor; clinic: string }) {
  return (
    <div className="grid items-center gap-16 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
      <div className="cm-reveal cm-left mx-auto w-full max-w-[340px] p-8">
        <PetalFrame d={d} size="aspect-square w-full" sizes="(min-width:768px) 300px, 70vw" />
      </div>
      <div className="cm-reveal cm-right min-w-0">
        <Eyebrow>Your homoeopath</Eyebrow>
        <h3 className="mt-5 font-display text-[40px] font-medium leading-[1.05] tracking-[-0.025em] text-ca-ink sm:text-[52px]">{d.name}</h3>
        {d.specialty && <p className="mt-3 text-lg font-semibold text-ca-teal">{d.specialty}</p>}
        {d.qualifications && <p className="mt-2 text-[17px] text-ca-text/75">{d.qualifications}</p>}
        {d.role && <p className="mt-5 inline-flex rounded-full bg-ca-peach px-4 py-1.5 text-sm font-bold text-ca-amber">{d.role}</p>}
        <p className="mt-6 max-w-xl text-[19px] leading-relaxed text-ca-ink/80">At {clinic}, you see the same doctor from the first consultation to every follow-up, so your whole story is known.</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="inline-flex min-h-12 items-center rounded-full bg-ca-ink px-6 text-white">
            <BookDoctor name={d.name} className="!text-white hover:!text-ca-petal" />
          </span>
          {d.url && (
            <a
              href={d.url}
              {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-ca-cream px-6 text-sm font-bold text-ca-ink ring-1 ring-ca-line transition hover:ring-ca-marigold"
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
      <article className="flex h-full flex-col items-center rounded-[32px] bg-ca-cream px-7 pb-8 pt-12 text-center shadow-ca ring-1 ring-ca-line">
        <PetalFrame d={d} size="size-44" sizes="176px" />
        {d.role && <p className="mt-8 rounded-full bg-ca-peach px-3 py-1 text-xs font-bold text-ca-amber">{d.role}</p>}
        <h3 className={cn("font-display text-[26px] font-medium leading-tight tracking-[-0.015em] text-ca-ink", d.role ? "mt-3" : "mt-8")}>{d.name}</h3>
        {d.specialty && <p className="mt-1.5 font-semibold text-ca-teal">{d.specialty}</p>}
        {d.qualifications && <p className="mt-2 flex-1 text-sm leading-relaxed text-ca-text/70">{d.qualifications}</p>}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <BookDoctor name={d.name} className="!text-ca-teal hover:!text-ca-ink" />
          {d.url && (
            <a href={d.url} {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})} className="inline-flex items-center gap-1 text-sm font-bold text-ca-ink/70 hover:text-ca-ink">
              Profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

const TILE_TONES = ["bg-ca-cream ring-1 ring-ca-line", "bg-ca-peach", "bg-ca-teal-soft", "bg-ca-sand ring-1 ring-ca-line"];

export default function ClinicCalendula({ site: s, seo }: SiteTemplateProps) {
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

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(s.hiddenSections);
  const nav: NavLink[] = visibleLinks(s.hiddenSections, [
    { label: "About", href: "#about" },
    { label: "Your visit", href: "#consultation" },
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
    { label: "After the first visit", href: "#journey" },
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
      title: "The principle of similars",
      text: "A substance that causes certain symptoms in a healthy person is used, in very small doses, for similar symptoms. Samuel Hahnemann, a German physician, described it in 1796.",
    },
    {
      title: "The smallest dose",
      text: "Medicines are diluted step by step and shaken at each step, following the Homoeopathic Pharmacopoeia of India. The number on the label, such as 30C, tells you how it was prepared.",
    },
    {
      title: "The whole person",
      text: "Two people with the same complaint may be given different medicines, because the choice also depends on their sleep, appetite, mood and history.",
    },
  ];
  const india = [
    { big: "Ayush", text: "One of India's recognised systems of medicine, under the Ministry of Ayush." },
    { big: "NCH", text: "The National Commission for Homoeopathy (Act of 2020) regulates education and practice." },
    { big: "5½ yrs", text: "The BHMS degree, including a one-year internship; many doctors add an MD (Hom.)." },
    { big: "Registered", text: "Every homoeopathic doctor must be registered with a State Board or Council of Homoeopathy." },
  ];
  const myths = [
    {
      myth: "I'll have to stop my other medicines.",
      fact: "No. Homoeopathic medicines are usually taken alongside other treatment. Never stop insulin, inhalers, thyroid or blood pressure tablets on your own; tell both doctors everything you take.",
    },
    {
      myth: "A homoeopath doesn't look at reports.",
      fact: "Reports help the doctor understand the problem and follow it over time. Tests are suggested when they would change the plan, or to rule out something that needs other care.",
    },
    {
      myth: "Everyone with migraine gets the same medicine.",
      fact: "Not usually. The medicine is chosen for the whole person, so two people with the same complaint may be given different medicines.",
    },
    {
      myth: "Anyone can prescribe homoeopathic medicines.",
      fact: "In India, homoeopathy is practised by doctors with a recognised degree, such as a BHMS, who are registered with a State Board or Council of Homoeopathy.",
    },
  ];
  const journey = [
    {
      when: "Before your visit",
      title: "Gather your story",
      text: "Bring your reports and prescriptions, and a list of every medicine and supplement you take. For a child, bring the vaccination card.",
    },
    {
      when: "Day one · 45–90 min",
      title: "The first consultation",
      text: "Your complaint in your own words, then the rest of you: sleep, appetite, mood, routine, past illnesses and family history, with an examination.",
    },
    { when: "Same day", title: "Your medicine", text: "Dispensed at the clinic, with how and when to take it written down, and what to avoid, if anything." },
    { when: "After 2–4 weeks", title: "The first follow-up", text: "How you have been and what has changed, and whether the medicine or its dose should be adjusted." },
    {
      when: "The months after",
      title: "Regular follow-ups",
      text: "For long-standing problems, follow-ups every four to eight weeks. If a test, another treatment or a specialist would help, you will be told.",
    },
    { when: "Between visits", title: "Call when you need to", text: "Call the clinic if something worries you. In an emergency, go to the nearest hospital or call 108." },
  ];
  const alongside = [
    { icon: Pill, title: "Keep your other medicines", text: "Don't stop medicines another doctor has prescribed. Tell both doctors everything you take." },
    { icon: Syringe, title: "Keep vaccinations on time", text: "Homoeopathy doesn't replace vaccination, for children or adults." },
    {
      icon: Siren,
      title: "In an emergency",
      text: "For chest pain, difficulty breathing, a fit, an injury or a high fever in a baby, go to the nearest hospital or call 108.",
    },
  ];

  return (
    <div id="top" className="ca-theme overflow-x-clip bg-ca-cream font-sans text-ca-text">
      <RevealObserver rootId="top" />
      <Nav
        name={s.name}
        tagline={[typeName, area].join(" · ")}
        logo={s.logo}
        initials={initials(s.name)}
        links={nav}
        phone={phone}
        place={s.address.landmark ? `${area}, ${city} · ${s.address.landmark}` : `${area}, ${city}`}
        directionsUrl={s.directionsUrl}
      />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="px-3 pb-8 pt-2 sm:px-6 sm:pb-12">
          <div className="mx-auto grid max-w-[1280px] gap-3 lg:grid-cols-12 lg:gap-4">
            <div className="cm-rise relative isolate overflow-hidden rounded-[32px] bg-ca-sand px-6 pb-9 pt-9 sm:px-10 sm:pt-12 lg:col-span-7 lg:px-12 lg:pb-12 lg:pt-14 short:lg:pb-9 short:lg:pt-10">
              <Bloom className="ca-spin pointer-events-none absolute -right-28 -top-28 -z-10 size-80 text-ca-petal/50" />
              <Eyebrow>Homoeopathy{s.yearStarted ? ` · since ${s.yearStarted}` : ""}</Eyebrow>
              <div className="mt-6 [&_h1]:!font-display [&_h1]:!text-[42px] [&_h1]:!font-medium [&_h1]:!leading-[1.02] [&_h1]:!tracking-[-0.03em] [&_h1]:!text-ca-ink sm:[&_h1]:!text-[58px] lg:[&_h1]:!text-[64px] short:[&_h1]:!text-[54px] [&_p]:!mt-4 [&_p]:!text-[15px] [&_p]:!font-semibold [&_p]:!text-ca-muted [&_svg]:!text-ca-marigold-2 short:mt-4">
                {seo.heading}
              </div>
              {s.tagline && <p className="mt-5 max-w-xl text-[19px] leading-relaxed text-ca-text/80 sm:text-[21px] short:mt-3">{s.tagline}</p>}
              <div id="hero-actions" className="mt-8 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap short:mt-6">
                <a href="#appointment" className="col-span-2 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-ca-ink px-7 font-bold text-white shadow-ca transition hover:bg-ca-teal">
                  <CalendarCheck aria-hidden className="size-5 text-ca-petal" /> Book a consultation
                </a>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener"
                    className={cn("inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-ca-cream px-6 font-bold text-ca-ink ring-1 ring-ca-line transition hover:ring-ca-marigold", !phone && "col-span-2")}
                  >
                    <MessageCircle aria-hidden className="size-5 text-ca-teal" /> WhatsApp
                  </a>
                )}
                {phone && (
                  <a href={`tel:+${phone}`} className={cn("inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-ca-cream px-6 font-bold text-ca-ink ring-1 ring-ca-line sm:hidden", !wa && "col-span-2")}>
                    <Phone aria-hidden className="size-5 text-ca-teal" /> Call
                  </a>
                )}
              </div>
            </div>

            {/* The clinic's photos, rising into a tall tile. */}
            <div className="relative min-h-[400px] overflow-hidden rounded-[32px] bg-ca-ink sm:min-h-[520px] lg:col-span-5 lg:row-span-2 lg:min-h-0">
              <HeroSlides
                slides={slides}
                slideClass="ca-slide"
                controlsClass="bottom-4 left-4 rounded-full bg-ca-cream/95 px-3.5 py-2 shadow-ca"
                barClass="bg-ca-line hover:bg-ca-petal"
                pauseClass="text-ca-ink ring-ca-line hover:bg-ca-peach"
              />
              {years && (
                <div className="ca-bob absolute right-4 top-4 z-10 flex size-[104px] flex-col items-center justify-center rounded-full bg-ca-marigold text-center text-ca-ink shadow-ca-lg sm:right-5 sm:top-5 sm:size-[120px]">
                  <span className="font-display text-[34px] font-semibold leading-none sm:text-[40px]">{years}+</span>
                  <span className="mt-1 max-w-[80px] text-[10px] font-bold uppercase leading-tight tracking-[0.12em]">years in {area}</span>
                </div>
              )}
            </div>

            {/* Today's hours, the doctors and the way there: always in the first screen. */}
            <ul className="grid gap-3 sm:grid-cols-3 lg:col-span-7 lg:gap-4">
              <li className="flex min-w-0 flex-col rounded-[28px] bg-ca-ink p-6 text-white">
                <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-ca-petal">
                  <Clock aria-hidden className="size-3.5" /> Hours
                </p>
                <p className="mt-2 text-[15px] font-semibold leading-snug">
                  {s.is24x7 ? "Open 24 hours, all 7 days" : hourLines[0] ? `${hourLines[0].days} · ${hourLines[0].hours}` : "Please call for timings"}
                </p>
                {hasTimings && (
                  <span className="mt-auto block pt-4 [&>span]:!px-2.5 [&>span]:!py-1 [&>span]:!text-xs">
                    <OpenNow timings={s.timings} is24x7={s.is24x7} />
                  </span>
                )}
              </li>
              {shown("doctors") && s.doctors.length > 0 && (
                <li className="min-w-0 rounded-[28px] bg-ca-peach p-6">
                  <a href="#doctors" className="group flex h-full flex-col">
                    <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-ca-amber">
                      <Stethoscope aria-hidden className="size-3.5" /> {s.doctors.length === 1 ? "Your doctor" : "Doctors"}
                    </p>
                    <span className="mt-3 flex -space-x-2.5">
                      {s.doctors.slice(0, 4).map((d) => (
                        <span key={d.name} className="relative size-10 overflow-hidden rounded-full bg-ca-cream ring-[3px] ring-ca-peach">
                          {d.photo ? (
                            <Image src={d.photo.url} alt="" fill sizes="40px" className="object-cover object-top" />
                          ) : (
                            <span className="flex size-full items-center justify-center text-xs font-bold text-ca-amber">{initials(d.name)}</span>
                          )}
                        </span>
                      ))}
                    </span>
                    <p className="mt-3 text-[15px] font-semibold leading-snug text-ca-ink group-hover:text-ca-teal">
                      {s.doctors.length <= 2 ? s.doctors.map((d) => d.name).join(" & ") : `${s.doctors.length} homoeopaths`}
                    </p>
                  </a>
                </li>
              )}
              <li className={cn("relative isolate min-w-0 overflow-hidden rounded-[28px] bg-ca-marigold p-6", !s.doctors.length && "sm:col-span-2")}>
                <span aria-hidden className="ca-rays ca-spin absolute -right-20 -top-20 -z-10 size-64" />
                <a href={s.directionsUrl} target="_blank" rel="noopener" className="group flex h-full flex-col">
                  <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-ca-ink">
                    <MapPin aria-hidden className="size-3.5" /> Find us
                  </p>
                  <p className="mt-2 font-display text-[22px] font-medium leading-tight text-ca-ink">
                    {area}, {city}
                  </p>
                  {s.address.landmark && <p className="mt-1 line-clamp-2 text-[13px] font-semibold text-ca-ink/75">{s.address.landmark}</p>}
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-bold text-ca-ink">
                    Directions <ArrowUpRight aria-hidden className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </section>

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1200px] items-center gap-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
            <div className="cm-reveal cm-left relative mx-auto w-full max-w-[460px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] rounded-tl-[160px] bg-ca-peach shadow-ca-lg">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 460px, 90vw" className="object-cover" />
              </div>
              <span aria-hidden className="absolute -bottom-10 -right-6 size-36 text-ca-marigold sm:-right-10 sm:size-44">
                <Bloom className="ca-spin size-full" centre="var(--color-ca-amber)" />
              </span>
              {s.logo && (
                <span className="absolute -bottom-2 -right-2 flex size-[76px] items-center justify-center overflow-hidden rounded-full bg-ca-cream p-1 shadow-ca-lg sm:-right-6 sm:size-[92px]">
                  <Image src={s.logo.url} alt={s.logo.alt} width={92} height={92} className="size-full rounded-full object-cover" />
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="cm-reveal">
                <Eyebrow>About the clinic</Eyebrow>
                <h2 id="about-title" className="mt-5 font-display text-[36px] font-medium leading-[1.08] tracking-[-0.025em] text-ca-ink sm:text-[52px]">
                  {s.yearStarted ? (
                    <>
                      In {area} <Loop>since {s.yearStarted}</Loop>
                    </>
                  ) : (
                    <>
                      Welcome to <Loop>{s.name}</Loop>
                    </>
                  )}
                </h2>
              </div>
              <div className="cm-reveal mt-8 space-y-4 text-[17px] leading-relaxed text-ca-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="font-display text-[22px] leading-snug text-ca-ink">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              {figures.length > 0 && (
                <ul className="cm-reveal mt-9 grid grid-cols-3 gap-3" style={{ ["--cm-delay" as string]: "180ms" }}>
                  {figures.map((f, i) => (
                    <li key={f.label} className={cn("rounded-[24px] px-4 py-5", i === 0 ? "bg-ca-ink text-white" : i === 1 ? "bg-ca-peach text-ca-ink" : "bg-ca-teal-soft text-ca-ink")}>
                      <p className={cn("font-display text-[34px] font-semibold leading-none sm:text-[42px]", i === 0 && "text-ca-marigold")}>
                        <CountUp value={f.value} suffix={f.suffix} />
                      </p>
                      <p className={cn("mt-2 text-[11px] font-bold uppercase tracking-[0.1em]", i === 0 ? "text-white/70" : "text-ca-muted")}>{f.label}</p>
                    </li>
                  ))}
                </ul>
              )}
              <div className="cm-reveal mt-6 flex flex-wrap gap-2.5 text-sm font-semibold text-ca-ink" style={{ ["--cm-delay" as string]: "240ms" }}>
                {s.languages.length > 0 && <span className="rounded-full bg-ca-sand px-4 py-2">Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-ca-sand px-4 py-2">
                    <BadgeCheck aria-hidden className="size-4 text-ca-teal" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* ---------------------------------------- The whole-person consultation */}
        {shown("consultation") && (
        <section id="consultation" aria-labelledby="consultation-title" className="scroll-mt-24 bg-ca-sand px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="consultation-title"
              eyebrow="Your first visit"
              title="A consultation about"
              word="all of you"
              intro="The first consultation is long, because a homoeopath chooses the medicine for the whole person, not only the complaint. These are the parts of your life you will be asked about."
            />
            <Wheel />
          </div>
        </section>
        )}

        {/* --------------------------------------------- Understanding homoeopathy */}
        {shown("homoeopathy") && (
        <section id="homoeopathy" aria-labelledby="homoeopathy-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="homoeopathy-title"
              eyebrow="Understanding homoeopathy"
              title="Homoeopathy,"
              word="simply"
              after="explained"
              intro="A system of medicine developed in Germany at the end of the 18th century, and practised in India for more than 150 years."
            />
            <ol className="grid gap-5 md:grid-cols-3">
              {principles.map((p, i) => (
                <li key={p.title} className="cm-reveal relative overflow-hidden rounded-[30px] bg-ca-sand p-8" style={{ ["--cm-delay" as string]: `${i * 100}ms` }}>
                  <span aria-hidden className="absolute -right-3 -top-8 font-display text-[150px] font-semibold leading-none text-ca-petal/55">
                    {i + 1}
                  </span>
                  <h3 className="relative mt-16 font-display text-[26px] font-medium leading-tight tracking-[-0.015em] text-ca-ink">{p.title}</h3>
                  <p className="relative mt-3 text-[15.5px] leading-relaxed text-ca-text/80">{p.text}</p>
                </li>
              ))}
            </ol>

            <div className="cm-reveal relative isolate mt-5 overflow-hidden rounded-[30px] bg-ca-ink p-7 text-white sm:p-10">
              <Bloom className="ca-spin-slow pointer-events-none absolute -bottom-32 -right-24 -z-10 size-80 text-white/[0.05]" />
              <p className="flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.18em] text-ca-petal">Homoeopathy in India</p>
              <ul className="mt-6 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
                {india.map((f) => (
                  <li key={f.big}>
                    <p className="font-display text-[30px] font-semibold leading-none text-ca-marigold">{f.big}</p>
                    <p className="mt-3 text-[15px] leading-relaxed text-white/80">{f.text}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-20">
              <div className="cm-reveal mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <h3 className="font-display text-[30px] font-medium leading-tight tracking-[-0.02em] text-ca-ink sm:text-[40px]">Often misunderstood</h3>
                <p className="max-w-md text-[15.5px] text-ca-muted">Things patients often say at their first visit. Turn a card over for the answer.</p>
              </div>
              <Myths items={myths} />
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------------------ Treatments */}
        {shown("treatments") && groups.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 bg-ca-sand px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="treatments-title"
                eyebrow="What we help with"
                title="What patients"
                word="come for"
                intro={`The problems patients most often bring to ${s.name}. They are listed for information: whether homoeopathy suits you, and alongside which other care, is decided at your consultation.`}
              />
              <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4 [&>*]:break-inside-avoid">
                {groups.map((g, gi) => {
                  const Icon = SERVICE_ICONS[g.items[0]!.icon];
                  return (
                    <article key={g.group} className={cn("cm-reveal rounded-[30px] p-7", TILE_TONES[gi % TILE_TONES.length])} style={{ ["--cm-delay" as string]: `${(gi % 3) * 90}ms` }}>
                      <div className="flex items-center gap-3">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ca-ink text-ca-petal">
                          <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                        </span>
                        <h3 className="font-display text-[23px] font-medium leading-tight tracking-[-0.01em] text-ca-ink">{g.group}</h3>
                      </div>
                      <ul className="mt-5 space-y-3.5">
                        {g.items.map((it) => (
                          <li key={it.name} className="flex gap-3">
                            <Bloom className="mt-1 size-3.5 shrink-0 text-ca-marigold-2" petals={10} />
                            <span>
                              <span className="block font-semibold leading-snug text-ca-ink">{it.name}</span>
                              {it.text && <span className="mt-0.5 block text-[14.5px] leading-relaxed text-ca-text/70">{it.text}</span>}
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

        {/* ---------------------------------------------------- Care journey */}
        {shown("journey") && (
        <section id="journey" aria-labelledby="journey-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHead
                id="journey-title"
                eyebrow="After the first visit"
                title="Care that"
                word="unfolds"
                after="over time"
                center={false}
                intro="Homoeopathic treatment is adjusted at each follow-up. This is how it usually goes, from before the first visit to the months after."
                className="mb-8 sm:mb-10"
              />
              <div className="cm-reveal relative hidden aspect-[16/10] overflow-hidden rounded-[30px] bg-ca-ink lg:block">
                <Image src={band.src} alt={band.alt} fill sizes="(min-width:1024px) 520px, 1px" className="object-cover" />
              </div>
            </div>
            <ol className="relative">
              <span aria-hidden className="absolute bottom-6 left-[23px] top-6 w-[3px] rounded-full bg-ca-line">
                <FillLine className="absolute inset-0 rounded-full bg-ca-marigold" />
              </span>
              {journey.map((j, i) => (
                <li key={j.title} className="cm-reveal relative flex gap-6 pb-10 last:pb-0" style={{ ["--cm-delay" as string]: `${(i % 3) * 80}ms` }}>
                  <span className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full bg-ca-cream font-display text-lg font-semibold text-ca-ink ring-[3px] ring-ca-marigold">
                    {i + 1}
                  </span>
                  <div className="min-w-0 pt-1">
                    <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-ca-amber">{j.when}</p>
                    <h3 className="mt-1.5 font-display text-[25px] font-medium leading-tight tracking-[-0.015em] text-ca-ink">{j.title}</h3>
                    <p className="mt-2 text-[16px] leading-relaxed text-ca-text/80">{j.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        )}

        {/* ------------------------------------------------ Notes (guides) */}
        {shown("guides") && s.procedures.length > 0 && (
          <section id="guides" aria-labelledby="guides-title" className="scroll-mt-24 bg-ca-sand px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="guides-title"
                eyebrow="Notes from the clinic"
                title="Worth reading"
                word="first"
                intro="Short notes from the doctors: what to expect, how to look after your medicines, and answers to the questions patients ask most."
              />
              <Notes items={s.procedures} clinic={s.name} />
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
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
                  <SectionHead id="doctors-title" eyebrow="Our doctors" title="Meet" word="your homoeopaths" intro={`At ${s.name}, you see the same doctor at every follow-up, so your whole story is known.`} />
                  <ul className={cn("mx-auto grid gap-6", s.doctors.length === 2 ? "max-w-4xl sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3")}>
                    {s.doctors.map((d, i) => (
                      <DoctorCard key={d.id ?? d.name} d={d} i={i} />
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>
        )}

        {/* ------------------------------------------- Alongside other care */}
        <section aria-labelledby="alongside-title" className="relative isolate overflow-hidden bg-ca-marigold px-4 py-20 sm:px-6 sm:py-24">
          <span aria-hidden className="ca-rays ca-spin-slow absolute -left-64 -top-64 -z-10 size-[760px]" />
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
            <div>
              <SectionHead
                id="alongside-title"
                eyebrow="Part of your care"
                title="Alongside,"
                word="not instead"
                after="of your other care"
                tone="sun"
                center={false}
                intro="Homoeopathy is often used together with the care of your family doctor and specialists. A few things matter more than any medicine."
                className="mb-8 sm:mb-8"
              />
              <div className="cm-reveal flex flex-wrap gap-3">
                {phone && (
                  <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ca-ink px-6 text-sm font-bold text-white transition hover:bg-ca-teal">
                    <Phone aria-hidden className="size-4" /> Call the clinic
                  </a>
                )}
                {s.emergencyPhone && (
                  <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ca-cream px-6 text-sm font-bold text-ca-ink">
                    Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                  </a>
                )}
              </div>
            </div>
            <ul className="space-y-3">
              {alongside.map((t, i) => (
                <li key={t.title} className="cm-reveal cm-right flex gap-5 rounded-[26px] bg-ca-cream p-6 shadow-ca sm:p-7" style={{ ["--cm-delay" as string]: `${i * 100}ms` }}>
                  <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full", i === 2 ? "bg-ca-ink text-ca-marigold" : "bg-ca-peach text-ca-amber")}>
                    <t.icon aria-hidden className="size-5" strokeWidth={1.75} />
                  </span>
                  <span>
                    <span className="block font-display text-[21px] font-medium text-ca-ink">{t.title}</span>
                    <span className="mt-1 block text-[15.5px] leading-relaxed text-ca-text/80">{t.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ------------------------------------------------------ Facilities */}
        {shown("facilities") && ((s.facilities.length > 0 || s.equipment.length > 0)) && (
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="facilities-title"
                eyebrow="At the clinic"
                title={s.facilities.length && s.equipment.length ? "Made for a" : "Our"}
                word={s.facilities.length && s.equipment.length ? "long talk" : s.facilities.length ? "facilities" : "equipment"}
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li key={f.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 4) * 80}ms` }}>
                        <div className={cn("h-full rounded-[28px] p-7 transition hover:-translate-y-1", TILE_TONES[i % TILE_TONES.length])}>
                          <span className="flex size-12 items-center justify-center rounded-full bg-ca-ink text-ca-petal">
                            <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                          </span>
                          <h3 className="mt-5 font-display text-[21px] font-medium text-ca-ink">{f.name}</h3>
                          {f.description && <p className="mt-2 text-[15px] leading-relaxed text-ca-text/75">{f.description}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal text-center", s.facilities.length > 0 && "mt-12")}>
                  {s.facilities.length > 0 && <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-ca-amber">Equipment at the clinic</p>}
                  <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="inline-flex items-center gap-2 rounded-full bg-ca-sand px-4 py-2 text-sm font-semibold text-ca-ink">
                        <Bloom className="size-3.5 text-ca-marigold-2" petals={10} />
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
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-28">
            <div className="mx-auto grid max-w-[1200px] gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
              <div className="cm-reveal cm-left relative isolate overflow-hidden rounded-[32px] bg-ca-ink p-8 text-white sm:p-12">
                <Bloom className="ca-spin pointer-events-none absolute -bottom-28 -right-28 -z-10 size-80 text-white/[0.06]" />
                <Eyebrow tone="light">Timings</Eyebrow>
                <h2 id="timings-title" className="mt-5 font-display text-[36px] font-medium leading-[1.08] tracking-[-0.025em] sm:text-[50px]">
                  When we&apos;re <Loop>open</Loop>
                </h2>
                <div className="mt-7">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} />
                </div>
                {s.appointmentNote && <p className="mt-6 text-[16.5px] leading-relaxed text-white/80">{s.appointmentNote}</p>}
                <a href="#appointment" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-ca-marigold px-6 text-sm font-bold text-ca-ink transition hover:bg-white">
                  <CalendarCheck aria-hidden className="size-4" /> Request an appointment
                </a>
              </div>
              <div className="cm-reveal cm-right rounded-[32px] bg-ca-sand p-4 sm:p-7">
                <div className="flex items-center justify-between border-b border-ca-line px-3 pb-4 pt-3">
                  <p className="font-display text-2xl font-medium text-ca-ink">This week</p>
                  <span className="rounded-full bg-ca-cream px-3 py-1 text-xs font-bold text-ca-teal">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center font-display text-3xl text-ca-ink">Open 24 hours, all 7 days</p>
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
          <section aria-labelledby="trust-title" className="bg-ca-sand px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="trust-title"
                eyebrow={s.awards.length && insurance ? "Registration and insurance" : s.awards.length ? "Registration" : "Insurance"}
                title={s.awards.length ? "Registered and" : "Insurance and"}
                word={s.awards.length ? "recognised" : "cashless care"}
              />
              {s.awards.length > 0 && (
                <ul className="flex flex-wrap justify-center gap-4">
                  {s.awards.map((a, i) => (
                    <li key={`${a.title}-${i}`} className="cm-reveal w-full max-w-sm" style={{ ["--cm-delay" as string]: `${i * 100}ms` }}>
                      <div className="flex h-full items-center gap-4 rounded-[26px] bg-ca-cream px-6 py-5 ring-1 ring-ca-line">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ca-marigold text-ca-ink">
                          <Award aria-hidden className="size-6" strokeWidth={1.75} />
                        </span>
                        <span>
                          <span className="block font-bold leading-snug text-ca-ink">{a.title}</span>
                          {(a.awardingBody || a.year) && <span className="mt-0.5 block text-sm text-ca-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {insurance && (
                <div className={cn("cm-reveal mx-auto max-w-3xl text-center", s.awards.length > 0 && "mt-12")}>
                  {insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-ca-teal-soft px-4 py-2 font-bold text-ca-ink">
                      <ShieldCheck aria-hidden className="size-5 text-ca-teal" /> Cashless treatment available
                    </p>
                  )}
                  {insurance.providers.length > 0 && (
                    <>
                      <p className="mt-5 text-sm font-bold text-ca-muted">Insurers and TPAs we work with</p>
                      <p className="mt-2 text-xl font-semibold leading-relaxed text-ca-ink">{insurance.providers.join("  ·  ")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title="A look" word="inside" />
              <div className="cm-reveal [&_button]:!rounded-[28px]">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative isolate scroll-mt-20 overflow-hidden bg-ca-ink px-4 py-20 text-white sm:px-6 sm:py-28">
          <Bloom className="ca-spin-slow pointer-events-none absolute -left-40 -top-40 -z-10 size-[520px] text-white/[0.04]" />
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
            <div className="cm-reveal cm-left">
              <Eyebrow tone="light">Appointments</Eyebrow>
              <h2 id="appointment-title" className="mt-5 font-display text-[36px] font-medium leading-[1.08] tracking-[-0.025em] sm:text-[50px]">
                Book a <Loop>consultation</Loop>
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-white/75">Send a request and the clinic will call you back to confirm a time. If it is your first visit, please say so, as first consultations take longer.</p>
              <ul className="mt-8 space-y-3">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="flex items-center gap-3 rounded-full bg-white/[0.07] py-2 pl-2 pr-5 font-semibold ring-1 ring-white/15 transition hover:bg-white/[0.12]">
                      <span className="flex size-10 items-center justify-center rounded-full bg-ca-marigold text-ca-ink">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full bg-white/[0.07] py-2 pl-2 pr-5 font-semibold ring-1 ring-white/15 transition hover:bg-white/[0.12]">
                      <span className="flex size-10 items-center justify-center rounded-full bg-ca-teal text-white">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      WhatsApp the clinic
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="flex items-center gap-3 rounded-full bg-white/[0.07] py-2 pl-2 pr-5 font-semibold ring-1 ring-white/15 transition hover:bg-white/[0.12]">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ca-peach text-ca-ink">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 break-all">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right rounded-[32px] bg-ca-cream p-6 text-ca-text shadow-ca-lg sm:p-10">
              <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead id="contact-title" eyebrow="Location" title="Find" word="the clinic" />
            <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 rounded-[32px] bg-ca-sand p-7 sm:p-10">
                <p className="font-display text-[26px] font-medium text-ca-ink">{s.name}</p>
                <address className="flex gap-3 not-italic text-ca-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-ca-marigold-2" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-ca-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-ca-marigold-2" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-ca-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-ca-marigold-2" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ca-ink px-5 text-sm font-bold text-white hover:bg-ca-teal">
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ca-cream px-5 text-sm font-bold text-ca-ink ring-1 ring-ca-line hover:ring-ca-marigold">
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
                className="h-[340px] w-full rounded-[32px] border-0 bg-ca-sand sm:h-[440px] lg:h-full lg:min-h-[440px]"
              />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Quick facts */}
        {shown("quick-facts") && (
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" eyebrow="Quick facts" title="Good to" word="know" />
            <div className="cm-reveal [&_dd]:!text-ca-muted [&_dl>div]:!rounded-[24px] [&_dl>div]:!bg-ca-sand [&_dl>div]:!shadow-none [&_dl>div]:!ring-ca-line [&_dt]:!font-display [&_dt]:!text-lg [&_dt]:!font-medium [&_dt]:!text-ca-ink">
              {seo.quickFacts}
            </div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="relative isolate overflow-hidden bg-ca-ink-2 px-4 text-white sm:px-6">
        <Bloom className="ca-spin-slow pointer-events-none absolute -right-40 -top-40 -z-10 size-[460px] text-ca-marigold/[0.12]" />
        <div className="relative mx-auto max-w-[1200px]">
          <div className="flex flex-col items-start gap-6 border-b border-white/10 py-16 md:flex-row md:items-end md:justify-between">
            <p className="max-w-2xl font-display text-[36px] font-medium leading-[1.08] tracking-[-0.025em] sm:text-[50px]">
              Care that begins with <span className="text-ca-marigold">your whole story</span>
            </p>
            <a href="#appointment" className="inline-flex min-h-[54px] shrink-0 items-center gap-2 rounded-full bg-ca-marigold px-7 font-bold text-ca-ink transition hover:bg-white">
              <CalendarCheck aria-hidden className="size-5" /> Book a consultation
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-[14px] object-cover" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-[14px] bg-ca-marigold font-display text-lg font-semibold text-ca-ink">{initials(s.name)}</span>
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
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-sm text-white/85 transition hover:border-ca-marigold hover:text-ca-marigold"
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
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-ca-marigold">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/75 transition hover:text-ca-petal">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/75 transition hover:text-ca-petal">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-ca-marigold">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-ca-petal" />
                    <a href={`tel:+${p}`} className="hover:text-ca-petal">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-ca-petal" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-ca-petal">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-ca-petal" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-ca-marigold">Clinic hours</p>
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
              <p className="mt-6 flex gap-2 text-sm leading-relaxed text-white/65">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-ca-marigold" /> Not for emergencies: go to the nearest hospital or call 108.
              </p>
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
          className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 rounded-full bg-ca-ink/95 p-1.5 shadow-ca-lg backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-[150%] sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-1.5">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <Phone aria-hidden className="size-4 text-ca-petal" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <MessageCircle aria-hidden className="size-4 text-ca-petal" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-ca-marigold text-sm font-bold text-ca-ink">
                <CalendarCheck aria-hidden className="size-4" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
