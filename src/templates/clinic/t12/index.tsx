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
  Droplet,
  FlaskConical,
  Landmark,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  Plus,
  ShieldCheck,
  Siren,
  Sprout,
  Stethoscope,
  Syringe,
  Waves,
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
import { Notes } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Homoeopathy clinic design 2 — "Pulsatilla" (clinic slot t12; Design 2 in
 * the Homeopathy clinic picker), named after the violet pasque flower. Light
 * and modern where Arnica (Design 1) is an old apothecary: soft lilac-white
 * and white with deep aubergine, pulsatilla violet, silver sage and a gold
 * "stamen" accent; bold sans headings with one word in a violet-to-mauve
 * gradient; ripples (potentisation) spreading from a round photo slideshow,
 * and white globules.
 *
 * Hero: name, tagline, buttons and hours / doctors / location beside the
 * clinic's photos in a circle with ripples. Then a slow ribbon of what the
 * clinic helps with; about with a pill-shaped photo and figures;
 * "Understanding homoeopathy": how a medicine is made (source, mother
 * tincture, dilution and succussion, globules), four facts about homoeopathy
 * in India, and common questions; what the clinic helps with as an index;
 * the first visit and after, as a line of four steps; the clinic's notes
 * (lib/procedures.ts) as a magazine page with a drawer reader; doctors (one:
 * a feature; more: cards); "alongside, not instead of" with the emergency
 * note over a meadow photo; facilities; timings; registration and
 * insurance; gallery; appointment on lilac; map; quick facts; aubergine
 * footer with the clinic login.
 *
 * Every section hides itself when empty. Presentation only: H1, intro,
 * quick facts and JSON-LD come from SiteView. NMC / NCH: no ratings,
 * reviews, testimonials, before/after photos, cure or "no side effects"
 * claims; conditions are listed for information. Shared parts (slideshow,
 * open badge, week table, form, back to top) come from Bright Care,
 * re-coloured by `.pu-theme`.
 */

const STOCK = SITE_STOCK["pulsatilla"]!;

const pad = (n: number) => String(n).padStart(2, "0");

function Eyebrow({ children, light, center }: { children: React.ReactNode; light?: boolean; center?: boolean }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.16em]",
        light ? "bg-white/10 text-pu-lilac" : "bg-pu-lilac-soft text-pu-violet",
        center && "mx-auto",
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-pu-gold" />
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
    <div className={cn("cm-reveal mb-12 sm:mb-14", center ? "mx-auto flex max-w-2xl flex-col items-center text-center" : "max-w-2xl", className)}>
      <Eyebrow light={light}>{eyebrow}</Eyebrow>
      <h2 id={id} className={cn("mt-5 text-[34px] font-bold leading-[1.06] tracking-[-0.03em] sm:text-[50px]", light ? "text-white" : "text-pu-ink")}>
        {title}
        {word && (
          <>
            {" "}
            <span className={cn("pu-grad", light && "pu-grad-light")}>{word}</span>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {intro && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/75" : "text-pu-muted")}>{intro}</p>}
    </div>
  );
}

/** Ripples spreading from a circle (the hero photo, a doctor's portrait). */
function Ripples({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      {[0, 2.5, 5].map((d) => (
        <span key={d} className="pu-ring absolute inset-0 rounded-full border border-pu-violet/40" style={{ ["--pu-delay" as string]: `${d}s` }} />
      ))}
    </span>
  );
}

function Globule({ className }: { className?: string }) {
  return <span aria-hidden className={cn("pu-globule absolute block", className)} />;
}

function DoctorPortrait({ d, size, sizes }: { d: PublicSiteDoctor; size: string; sizes: string }) {
  return (
    <div className={cn("relative shrink-0", size)}>
      <span aria-hidden className="absolute -inset-3 rounded-full border border-dashed border-pu-lilac" />
      <div className="relative size-full overflow-hidden rounded-full bg-pu-lilac-soft ring-4 ring-pu-white">
        {d.photo ? (
          <Image src={d.photo.url} alt={d.photo.alt} fill sizes={sizes} className="object-cover object-top" />
        ) : (
          <span className="flex size-full items-center justify-center text-5xl font-bold text-pu-violet">{initials(d.name)}</span>
        )}
      </div>
    </div>
  );
}

function DoctorFeature({ d, clinic }: { d: PublicSiteDoctor; clinic: string }) {
  return (
    <div className="grid items-center gap-14 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
      <div className="cm-reveal cm-left relative mx-auto aspect-square w-full max-w-[380px]">
        <Ripples />
        <DoctorPortrait d={d} size="size-full" sizes="(min-width:768px) 380px, 85vw" />
        <Globule className="pu-float right-2 top-6 size-7" />
        <Globule className="pu-float-2 bottom-10 left-0 size-5" />
      </div>
      <div className="cm-reveal cm-right min-w-0">
        <Eyebrow>Your homoeopath</Eyebrow>
        <h3 className="mt-5 text-[38px] font-bold leading-[1.05] tracking-[-0.03em] text-pu-ink sm:text-[50px]">{d.name}</h3>
        {d.specialty && <p className="mt-3 text-lg font-semibold text-pu-violet">{d.specialty}</p>}
        {d.qualifications && <p className="mt-2 text-[17px] text-pu-text/75">{d.qualifications}</p>}
        {d.role && <p className="mt-5 inline-flex rounded-full bg-pu-gold-soft px-4 py-1.5 text-sm font-bold text-pu-ink">{d.role}</p>}
        <p className="mt-6 max-w-xl text-[19px] leading-relaxed text-pu-ink/80">
          From the first consultation to every follow-up at {clinic}, you see the same doctor, who knows your history.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="inline-flex min-h-12 items-center rounded-full bg-pu-violet px-6 text-white">
            <BookDoctor name={d.name} className="!text-white hover:!text-pu-gold-soft" />
          </span>
          {d.url && (
            <a
              href={d.url}
              {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-pu-white px-6 text-sm font-bold text-pu-ink ring-1 ring-pu-line transition hover:ring-pu-violet"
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
      <article className="flex h-full flex-col items-center rounded-[32px] bg-pu-white px-7 pb-8 pt-10 text-center shadow-pu ring-1 ring-pu-line sm:flex-row sm:items-start sm:gap-7 sm:text-left">
        <DoctorPortrait d={d} size="size-36" sizes="144px" />
        <div className="mt-7 flex min-w-0 flex-1 flex-col self-stretch sm:mt-0">
          {d.role && <p className="self-center rounded-full bg-pu-gold-soft px-3 py-1 text-xs font-bold text-pu-ink sm:self-start">{d.role}</p>}
          <h3 className={cn("text-[24px] font-bold leading-tight tracking-[-0.02em] text-pu-ink", d.role && "mt-3")}>{d.name}</h3>
          {d.specialty && <p className="mt-1 font-semibold text-pu-violet">{d.specialty}</p>}
          {d.qualifications && <p className="mt-2 flex-1 text-sm leading-relaxed text-pu-text/70">{d.qualifications}</p>}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-start">
            <BookDoctor name={d.name} className="!text-pu-violet hover:!text-pu-ink" />
            {d.url && (
              <a href={d.url} {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})} className="inline-flex items-center gap-1 text-sm font-bold text-pu-ink/70 hover:text-pu-ink">
                Profile <ArrowUpRight aria-hidden className="size-4" />
              </a>
            )}
          </div>
        </div>
      </article>
    </li>
  );
}

export default function ClinicPulsatilla({ site: s, seo }: SiteTemplateProps) {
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
  const ribbon = s.services.length >= 6 ? s.services.map((sv) => sv.name) : [];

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
    { label: "Your first visit", href: "#consultation" },
    ...(s.gallery.length ? [{ label: "Gallery", href: "#gallery" }] : []),
    ...(s.facilities.length || s.equipment.length ? [{ label: "Facilities", href: "#facilities" }] : []),
  ]);
  const figures = [
    ...(years ? [{ value: years, suffix: "+", label: "Years in practice" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Homoeopath" : "Homoeopaths" }] : []),
    ...(s.services.length ? [{ value: s.services.length, suffix: "", label: "Areas of care" }] : []),
  ];

  const making = [
    {
      icon: Sprout,
      title: "The source",
      text: "Plants such as pulsatilla, arnica and calendula, minerals and other natural substances, prepared to the standards of the Homoeopathic Pharmacopoeia of India.",
    },
    { icon: FlaskConical, title: "The mother tincture", text: "Plant material is steeped in alcohol to make the mother tincture, marked Q or Ø: the starting point for each medicine." },
    {
      icon: Waves,
      title: "Dilution and succussion",
      text: "The tincture is diluted step by step and shaken firmly at each step. On the C scale each step is one part in a hundred, so 30C means thirty steps.",
    },
    { icon: Droplet, title: "Globules and drops", text: "The final liquid is added to sugar globules or tablets, or given as drops, and labelled with the medicine's name and potency." },
  ];
  const facts = [
    { big: "1796", text: "Samuel Hahnemann, a German physician, describes the principle of similars." },
    { big: "AYUSH", text: "One of India's recognised systems of medicine, under the Ministry of Ayush." },
    { big: "5½ yrs", text: "The BHMS degree, including a one-year internship. Many doctors add an MD (Hom.)." },
    { big: "2020", text: "The National Commission for Homoeopathy Act sets today's standards for education and practice." },
  ];
  const questions = [
    {
      q: "What is homoeopathy?",
      a: "A system of medicine developed by the German physician Samuel Hahnemann in the 1790s. It rests on the principle of similars: a substance that causes certain symptoms in a healthy person is given, in very small doses, for similar symptoms. The medicine is chosen for the whole person, not only the complaint.",
    },
    {
      q: "Is homoeopathy recognised in India?",
      a: "Yes. It is one of the AYUSH systems under the Ministry of Ayush. Education and practice are regulated by the National Commission for Homoeopathy, and every homoeopathic doctor must hold a recognised degree, such as a BHMS, and be registered with a State Board or Council of Homoeopathy.",
    },
    {
      q: "Can I take it with my other medicines?",
      a: "Homoeopathic medicines are usually taken alongside other treatment. Please don't stop or change medicines another doctor has prescribed, such as inhalers, insulin, thyroid or blood pressure tablets, and tell both doctors everything you take.",
    },
    {
      q: "How long does treatment take?",
      a: "It depends on the problem and the person. A recent complaint may need a short course; a problem of many years usually needs regular follow-ups over several months. The doctor reviews how you are at each visit, and will tell you if a test, another treatment or a specialist would help.",
    },
    {
      q: "Is it suitable for children?",
      a: "Children are often brought for colds, allergies, skin problems and poor appetite, and medicines are given as small globules. Homoeopathy doesn't replace vaccination, and a child who is very unwell should be seen by a paediatrician or at a hospital straight away.",
    },
    {
      q: "Is there anything I should avoid?",
      a: "It depends on the medicine and the doctor. Many homoeopaths ask you to keep medicines away from strong smells such as camphor and menthol, and to leave a short gap between food and each dose. Your doctor will tell you what applies to you.",
    },
  ];
  const steps = [
    {
      title: "First consultation",
      time: "Usually 45–90 min",
      text: "Your complaint in your own words, then your health and family history, sleep, appetite, energy, mood, and what makes things better or worse.",
    },
    { title: "Examination and reports", time: "As needed", text: "A physical examination and a look at your reports. Tests are suggested only when they would change the plan." },
    { title: "Your medicine", time: "At the clinic", text: "How and when to take it, written down, with what to watch for and when to call the clinic." },
    { title: "Follow-ups", time: "Every 2–6 weeks", text: "To review how you are and adjust the medicine. If another treatment or a specialist would help, you will be told." },
  ];
  const bring = ["Recent reports and prescriptions", "Every medicine and supplement you take", "Notes on how the problem has changed", "For children: the vaccination card"];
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
    <div id="top" className="pu-theme overflow-x-clip bg-pu-white font-sans text-pu-text">
      <RevealObserver rootId="top" />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate overflow-hidden bg-pu-mist">
          <div aria-hidden className="pu-dots absolute inset-0 -z-10" />
          <div aria-hidden className="absolute -right-48 -top-48 -z-10 size-[680px] rounded-full bg-pu-lilac/35 blur-3xl" />
          <div aria-hidden className="absolute -bottom-56 -left-40 -z-10 size-[520px] rounded-full bg-pu-sage-soft blur-3xl" />
          <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:min-h-[min(820px,calc(100svh-76px))] lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-14 lg:py-12 short:lg:py-8">
            <div className="cm-rise min-w-0">
              <Eyebrow>
                Homoeopathy<span className="max-sm:hidden">{s.yearStarted ? ` · since ${s.yearStarted}` : ""}</span>
              </Eyebrow>
              <div className="mt-6 [&_h1]:!font-sans [&_h1]:!text-[40px] [&_h1]:!font-bold [&_h1]:!leading-[1.02] [&_h1]:!tracking-[-0.035em] [&_h1]:!text-pu-ink sm:[&_h1]:!text-[56px] lg:[&_h1]:!text-[66px] short:[&_h1]:!text-[52px] [&_p]:!mt-4 [&_p]:!text-[15px] [&_p]:!font-semibold [&_p]:!text-pu-muted [&_svg]:!text-pu-violet short:mt-4">
                {seo.heading}
              </div>
              {s.tagline && <p className="mt-5 max-w-xl text-[19px] leading-relaxed text-pu-text/80 sm:text-[21px] short:mt-3">{s.tagline}</p>}
              <div id="hero-actions" className="mt-8 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap short:mt-5">
                <a href="#appointment" className="col-span-2 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-pu-violet px-7 font-bold text-white shadow-pu transition hover:bg-pu-ink">
                  <CalendarCheck aria-hidden className="size-5" /> Book a consultation
                </a>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener"
                    className={cn("inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-pu-white px-6 font-bold text-pu-ink ring-1 ring-pu-line transition hover:ring-pu-violet", !phone && "col-span-2")}
                  >
                    <MessageCircle aria-hidden className="size-5 text-pu-violet" /> WhatsApp
                  </a>
                )}
                {phone && (
                  <a href={`tel:+${phone}`} className={cn("inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-pu-white px-6 font-bold text-pu-ink ring-1 ring-pu-line sm:hidden", !wa && "col-span-2")}>
                    <Phone aria-hidden className="size-5 text-pu-violet" /> Call
                  </a>
                )}
              </div>

              {/* Hours, doctors and location, in the first screen. */}
              <ul className="mt-9 grid gap-5 border-t border-pu-line pt-6 sm:grid-cols-3 sm:gap-6 short:mt-6 short:pt-4">
                <li className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-pu-violet">
                    <Clock aria-hidden className="size-3.5" /> Hours
                  </p>
                  <p className="mt-1.5 text-[14.5px] font-semibold leading-snug text-pu-ink">
                    {s.is24x7 ? "Open 24 hours, all 7 days" : hourLines[0] ? `${hourLines[0].days} · ${hourLines[0].hours}` : "Please call for timings"}
                  </p>
                  {hasTimings && (
                    <span className="mt-2 block [&>span]:!px-2.5 [&>span]:!py-1 [&>span]:!text-xs">
                      <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                    </span>
                  )}
                </li>
                {shown("doctors") && s.doctors.length > 0 && (
                  <li className="min-w-0">
                    <a href="#doctors" className="group block">
                      <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-pu-violet">
                        <Stethoscope aria-hidden className="size-3.5" /> {s.doctors.length === 1 ? "Your doctor" : "Doctors"}
                      </p>
                      <p className="mt-1.5 text-[14.5px] font-semibold leading-snug text-pu-ink group-hover:text-pu-violet">
                        {s.doctors.length <= 2 ? s.doctors.map((d) => d.name).join(" & ") : `${s.doctors.length} homoeopaths`}
                      </p>
                      {one?.qualifications && <p className="mt-0.5 line-clamp-1 text-xs text-pu-muted">{one.qualifications}</p>}
                    </a>
                  </li>
                )}
                <li className="min-w-0">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="group block">
                    <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-pu-violet">
                      <MapPin aria-hidden className="size-3.5" /> Find us
                    </p>
                    <p className="mt-1.5 text-[14.5px] font-semibold leading-snug text-pu-ink group-hover:text-pu-violet">
                      {area}, {city} <ArrowUpRight aria-hidden className="inline size-3.5" />
                    </p>
                    {s.address.landmark && <p className="mt-0.5 line-clamp-1 text-xs text-pu-muted">{s.address.landmark}</p>}
                  </a>
                </li>
              </ul>
            </div>

            {/* The clinic's photos in a circle, with ripples and globules. */}
            <div className="relative mx-auto w-full max-w-[min(500px,82vw)] py-6 lg:max-w-[520px] short:lg:max-w-[440px]">
              <div className="relative aspect-square">
                <Ripples />
                <span aria-hidden className="absolute -inset-5 rounded-full border border-dashed border-pu-lilac" />
                <div className="pu-orb absolute inset-0 isolate rounded-full shadow-pu-lg ring-[10px] ring-pu-white">
                  <HeroSlides
                    slides={slides}
                    slideClass="pu-slide"
                    controlsClass="-bottom-14 left-1/2 -translate-x-1/2 rounded-full bg-pu-white px-3.5 py-2 shadow-pu ring-1 ring-pu-line"
                    barClass="bg-pu-lilac hover:bg-pu-violet/50"
                    pauseClass="text-pu-ink ring-pu-line hover:bg-pu-lilac-soft"
                  />
                </div>
                <div aria-hidden className="pu-orbit absolute -inset-10 z-10">
                  <Globule className="left-[8%] top-[14%] size-6" />
                  <Globule className="right-[4%] top-[40%] size-4" />
                  <Globule className="bottom-[6%] left-[38%] size-5" />
                </div>
                <div className="pu-float absolute -left-3 bottom-[12%] z-10 flex max-w-[230px] items-center gap-3 rounded-[20px] bg-pu-white/95 p-3 pr-4 shadow-pu-lg ring-1 ring-pu-line backdrop-blur sm:-left-10">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pu-lilac-soft text-pu-violet">
                    <Leaf aria-hidden className="size-5" />
                  </span>
                  <p className="text-[13px] font-semibold leading-snug text-pu-ink">Medicine chosen for the whole person</p>
                </div>
                {years && (
                  <div className="pu-float-2 absolute -right-2 top-[6%] z-10 flex size-24 flex-col items-center justify-center rounded-full bg-pu-ink text-center text-white shadow-pu-lg sm:-right-6 sm:size-28">
                    <span className="text-[26px] font-bold leading-none sm:text-[30px]">{years}+</span>
                    <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-pu-gold">years</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------- Ribbon of conditions */}
        {ribbon.length > 0 && (
          <div aria-hidden className="overflow-hidden bg-pu-violet py-4 text-white">
            <div className="pu-marquee flex w-max">
              {[0, 1].map((k) => (
                <ul key={k} className="flex shrink-0 items-center">
                  {ribbon.map((n) => (
                    <li key={`${k}-${n}`} className="flex items-center gap-6 pr-6 text-[15px] font-semibold">
                      {n}
                      <span className="pu-globule size-2.5" />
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
          <div className="mx-auto grid max-w-[1200px] items-center gap-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20">
            <div className="min-w-0">
              <div className="cm-reveal">
                <Eyebrow>About the clinic</Eyebrow>
                <h2 id="about-title" className="mt-5 text-[34px] font-bold leading-[1.06] tracking-[-0.03em] text-pu-ink sm:text-[50px]">
                  {s.yearStarted ? (
                    <>
                      Caring for {area} <span className="pu-grad">since {s.yearStarted}</span>
                    </>
                  ) : (
                    <>
                      Welcome to <span className="pu-grad">{s.name}</span>
                    </>
                  )}
                </h2>
              </div>
              <div className="cm-reveal mt-8 space-y-4 text-[17px] leading-relaxed text-pu-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="text-[20px] font-medium leading-relaxed text-pu-ink">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              <div className="cm-reveal mt-8 flex flex-wrap gap-2.5 text-sm font-semibold text-pu-ink" style={{ ["--cm-delay" as string]: "200ms" }}>
                {s.languages.length > 0 && <span className="rounded-full bg-pu-mist px-4 py-2 ring-1 ring-pu-line">Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-pu-mist px-4 py-2 ring-1 ring-pu-line">
                    <BadgeCheck aria-hidden className="size-4 text-pu-violet" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                  </span>
                )}
              </div>
            </div>
            <div className="cm-reveal cm-right relative mx-auto w-full max-w-[420px] pb-10 lg:pb-0">
              <div className="relative aspect-[4/5] overflow-hidden rounded-full bg-pu-lilac-soft shadow-pu-lg">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 420px, 90vw" className="object-cover" />
              </div>
              <Globule className="pu-float -right-3 top-10 size-9" />
              <Globule className="pu-float-2 right-10 top-2 size-5" />
              {s.logo && (
                <span className="absolute -top-4 left-2 flex size-24 items-center justify-center rounded-full bg-pu-white p-1.5 shadow-pu-lg">
                  <Image src={s.logo.url} alt={s.logo.alt} width={100} height={100} className="size-full rounded-full object-cover" />
                </span>
              )}
              {figures.length > 0 && (
                <ul className="absolute -bottom-2 -left-4 right-6 grid grid-cols-3 divide-x divide-pu-line rounded-[24px] bg-pu-white py-4 shadow-pu-lg ring-1 ring-pu-line sm:-left-10 lg:-bottom-8">
                  {figures.map((f) => (
                    <li key={f.label} className="px-2 text-center">
                      <p className="text-[28px] font-bold leading-none tracking-[-0.03em] text-pu-violet sm:text-[32px]">
                        <CountUp value={f.value} suffix={f.suffix} />
                      </p>
                      <p className="mt-1.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-pu-muted">{f.label}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
        )}

        {/* --------------------------------------------- Understanding homoeopathy */}
        {shown("homoeopathy") && (
        <section id="homoeopathy" aria-labelledby="homoeopathy-title" className="relative scroll-mt-24 overflow-hidden bg-pu-mist px-4 py-20 sm:px-6 sm:py-28">
          <span aria-hidden className="absolute -right-56 -top-56 size-[560px] rounded-full border border-pu-lilac/60" />
          <span aria-hidden className="absolute -right-40 -top-40 size-[400px] rounded-full border border-pu-lilac/50" />
          <div className="relative mx-auto max-w-[1200px]">
            <SectionHead
              id="homoeopathy-title"
              eyebrow="Understanding homoeopathy"
              title="How a homoeopathic medicine"
              word="is made"
              intro="Homoeopathy was developed by the German physician Samuel Hahnemann at the end of the 18th century. Its medicines are prepared in four steps, in pharmacies that follow the Homoeopathic Pharmacopoeia of India."
            />
            <ol className="cm-reveal relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <span aria-hidden className="pu-grow absolute left-[12%] right-[12%] top-[46px] hidden h-0.5 rounded-full bg-gradient-to-r from-pu-lilac via-pu-violet/50 to-pu-lilac lg:block" />
              {making.map((m, i) => (
                <li key={m.title} className="relative rounded-[28px] bg-pu-white p-7 shadow-pu ring-1 ring-pu-line">
                  <div className="flex items-center justify-between">
                    <span className="relative flex size-12 items-center justify-center rounded-full bg-pu-violet text-white ring-8 ring-pu-lilac-soft">
                      <m.icon aria-hidden className="size-5" strokeWidth={1.75} />
                    </span>
                    {/* Fainter dots for each step: the medicine is diluted further. */}
                    <span aria-hidden className="flex gap-1">
                      {[0, 1, 2, 3].map((k) => (
                        <span key={k} className={cn("size-2 rounded-full", k <= i ? "bg-pu-violet" : "bg-pu-lilac-soft")} style={{ opacity: k <= i ? 1 - k * 0.22 : 1 }} />
                      ))}
                    </span>
                  </div>
                  <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-pu-muted">Step {pad(i + 1)}</p>
                  <h3 className="mt-1.5 text-[21px] font-bold leading-snug tracking-[-0.01em] text-pu-ink">{m.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-pu-text/75">{m.text}</p>
                </li>
              ))}
            </ol>

            <ul className="mt-6 grid gap-px overflow-hidden rounded-[28px] bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
              {facts.map((f, i) => (
                <li key={f.big} className="cm-reveal bg-pu-ink p-7 text-white" style={{ ["--cm-delay" as string]: `${i * 90}ms` }}>
                  <p className="text-[34px] font-bold leading-none tracking-[-0.03em] text-pu-gold">{f.big}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/80">{f.text}</p>
                </li>
              ))}
            </ul>

            <div className="mt-16 grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
              <div className="cm-reveal lg:sticky lg:top-28 lg:self-start">
                <h3 className="text-[30px] font-bold leading-tight tracking-[-0.03em] text-pu-ink sm:text-[38px]">
                  Questions people <span className="pu-grad">ask</span>
                </h3>
                <p className="mt-4 text-[17px] leading-relaxed text-pu-muted">Short answers to what patients most often want to know before their first visit.</p>
                <p className="mt-6 flex gap-3 rounded-[22px] bg-pu-white p-5 text-[15px] leading-relaxed text-pu-text/80 ring-1 ring-pu-line">
                  <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-pu-violet" />
                  Homoeopathy is used alongside, not instead of, emergency and specialist care.
                </p>
              </div>
              <div className="space-y-3">
                {questions.map((x, i) => (
                  <details key={x.q} className="pu-acc cm-reveal group rounded-[24px] bg-pu-white ring-1 ring-pu-line open:shadow-pu" style={{ ["--cm-delay" as string]: `${i * 60}ms` }} open={i === 0}>
                    <summary className="flex cursor-pointer items-center justify-between gap-4 px-6 py-5 text-[18px] font-bold text-pu-ink sm:px-7">
                      {x.q}
                      <span className="pu-plus flex size-9 shrink-0 items-center justify-center rounded-full bg-pu-lilac-soft text-pu-violet">
                        <Plus aria-hidden className="size-4" strokeWidth={2.5} />
                      </span>
                    </summary>
                    <p className="px-6 pb-6 text-[16px] leading-relaxed text-pu-text/80 sm:px-7">{x.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------------------ Treatments */}
        {shown("treatments") && groups.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <div className="mb-12 grid gap-5 sm:mb-14 lg:grid-cols-2 lg:items-end lg:gap-16">
                <SectionHead id="treatments-title" eyebrow="What we help with" title="Care for" word="every age" center={false} className="mb-0 sm:mb-0" />
                <p className="cm-reveal text-[17px] leading-relaxed text-pu-muted">
                  The problems patients most often bring to {s.name}. They are listed for information: whether homoeopathy suits you, and alongside which other care, is decided at your consultation.
                </p>
              </div>
              <div className="divide-y divide-pu-line border-y border-pu-line">
                {groups.map((g, gi) => {
                  const Icon = SERVICE_ICONS[g.items[0]!.icon];
                  return (
                    <article key={g.group} className="cm-reveal grid gap-6 py-9 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-10">
                      <div className="flex items-start gap-4">
                        <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-2xl", gi % 2 ? "bg-pu-sage-soft text-pu-ink" : "bg-pu-lilac-soft text-pu-violet")}>
                          <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold tabular-nums text-pu-violet">{pad(gi + 1)}</p>
                          <h3 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-pu-ink">{g.group}</h3>
                          <p className="mt-1 text-sm font-semibold text-pu-muted">
                            {g.items.length} {g.items.length === 1 ? "entry" : "entries"}
                          </p>
                        </div>
                      </div>
                      <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
                        {g.items.map((it) => (
                          <li key={it.name} className="flex gap-3">
                            <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full bg-pu-gold" />
                            <span>
                              <span className="block font-semibold leading-snug text-pu-ink">{it.name}</span>
                              {it.text && <span className="mt-1 block text-[14.5px] leading-relaxed text-pu-text/65">{it.text}</span>}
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
        <section id="consultation" aria-labelledby="consultation-title" className="scroll-mt-24 bg-pu-lilac-soft/60 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="consultation-title"
              eyebrow="Your first visit"
              title="A first visit that"
              word="takes its time"
              intro="The first consultation is long and unhurried, because the medicine is chosen for you as well as for the complaint."
            />
            <ol className="cm-reveal relative grid gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              <span aria-hidden className="pu-grow absolute left-8 right-8 top-8 hidden h-0.5 rounded-full bg-pu-violet/30 lg:block" />
              {steps.map((st, i) => (
                <li key={st.title} className="relative">
                  <span className="relative z-10 flex size-16 items-center justify-center rounded-full bg-pu-white text-[24px] font-bold text-pu-violet shadow-pu ring-1 ring-pu-line">{pad(i + 1)}</span>
                  <p className="mt-6 inline-flex rounded-full bg-pu-white px-3 py-1 text-xs font-bold uppercase tracking-[0.1em] text-pu-violet ring-1 ring-pu-line">{st.time}</p>
                  <h3 className="mt-3 text-[22px] font-bold tracking-[-0.02em] text-pu-ink">{st.title}</h3>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-pu-text/75">{st.text}</p>
                </li>
              ))}
            </ol>
            <div className="cm-reveal mt-14 rounded-[28px] bg-pu-white p-6 shadow-pu ring-1 ring-pu-line sm:p-8">
              <p className="text-lg font-bold text-pu-ink">What to bring</p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {bring.map((b) => (
                  <li key={b} className="flex gap-2.5 text-[15px] leading-relaxed text-pu-text/85">
                    <Check aria-hidden className="mt-1 size-4 shrink-0 text-pu-violet" strokeWidth={2.5} />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------------ Notes (guides) */}
        {shown("guides") && s.procedures.length > 0 && (
          <section id="guides" aria-labelledby="guides-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="guides-title"
                eyebrow="Notes from the clinic"
                title="Read before"
                word="your visit"
                intro="Short notes from the doctors: what to expect, how to take your medicines, and answers to the questions patients ask most."
              />
              <Notes items={s.procedures} clinic={s.name} />
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 bg-pu-mist px-4 py-20 sm:px-6 sm:py-28">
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
                  <SectionHead id="doctors-title" eyebrow="Our doctors" title="Meet" word="your homoeopaths" intro={`At ${s.name}, you see the same doctor at every follow-up, who knows your history.`} />
                  <ul className={cn("mx-auto grid gap-6", s.doctors.length === 2 ? "max-w-5xl lg:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3")}>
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
        <section aria-labelledby="alongside-title" className="relative isolate overflow-hidden bg-pu-ink px-4 py-20 text-white sm:px-6 sm:py-28">
          <Image src={band.src} alt={band.alt} fill sizes="100vw" className="-z-20 object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-pu-ink via-pu-ink/80 to-pu-ink/10" />
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="alongside-title"
              eyebrow="Part of your care"
              title="Alongside,"
              word="not instead of"
              after="your other care"
              light
              center={false}
              intro="Homoeopathy is often used together with the care of your family doctor and specialists. A few things matter more than any medicine:"
              className="mb-10 sm:mb-12"
            />
            <ul className="grid gap-4 md:grid-cols-3">
              {alongside.map((t, i) => (
                <li key={t.title} className="cm-reveal rounded-[26px] bg-white/[0.08] p-7 ring-1 ring-white/15 backdrop-blur-sm" style={{ ["--cm-delay" as string]: `${i * 100}ms` }}>
                  <span className={cn("flex size-12 items-center justify-center rounded-full", i === 2 ? "bg-pu-gold text-pu-ink" : "bg-white/15 text-pu-lilac")}>
                    <t.icon aria-hidden className="size-5" strokeWidth={1.75} />
                  </span>
                  <p className="mt-5 text-xl font-bold">{t.title}</p>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-white/75">{t.text}</p>
                </li>
              ))}
            </ul>
            <div className="cm-reveal mt-8 flex flex-wrap gap-3">
              {phone && (
                <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pu-white px-6 text-sm font-bold text-pu-ink transition hover:bg-pu-gold-soft">
                  <Phone aria-hidden className="size-4" /> Call the clinic
                </a>
              )}
              {s.emergencyPhone && (
                <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pu-gold px-6 text-sm font-bold text-pu-ink">
                  Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                </a>
              )}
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
                word={s.facilities.length && s.equipment.length ? "unhurried" : s.facilities.length ? "facilities" : "equipment"}
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li key={f.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 4) * 80}ms` }}>
                        <div className="h-full rounded-[28px] bg-pu-mist p-7 transition hover:-translate-y-1 hover:bg-pu-lilac-soft">
                          <span className="flex size-12 items-center justify-center rounded-full bg-pu-white text-pu-violet ring-4 ring-pu-lilac-soft">
                            <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                          </span>
                          <h3 className="mt-5 text-[19px] font-bold tracking-[-0.01em] text-pu-ink">{f.name}</h3>
                          {f.description && <p className="mt-2 text-[15px] leading-relaxed text-pu-text/70">{f.description}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal text-center", s.facilities.length > 0 && "mt-12")}>
                  {s.facilities.length > 0 && <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-pu-violet">Equipment at the clinic</p>}
                  <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="inline-flex items-center gap-2 rounded-full bg-pu-white px-4 py-2 text-sm font-semibold text-pu-ink ring-1 ring-pu-line">
                        <span aria-hidden className="size-1.5 rounded-full bg-pu-gold" />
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
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 bg-pu-mist px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div>
                <SectionHead id="timings-title" eyebrow="Timings" title="When we're" word="open" center={false} className="mb-7 sm:mb-7" />
                <div className="cm-reveal">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </div>
                {s.appointmentNote && <p className="cm-reveal mt-6 rounded-[24px] bg-pu-white p-6 text-[16px] font-semibold leading-relaxed text-pu-ink ring-1 ring-pu-line">{s.appointmentNote}</p>}
                <a href="#appointment" className="cm-reveal mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-pu-violet px-6 text-sm font-bold text-white transition hover:bg-pu-ink">
                  <CalendarCheck aria-hidden className="size-4" /> Request an appointment
                </a>
              </div>
              <div className="cm-reveal cm-right self-start rounded-[32px] bg-pu-white p-4 shadow-pu ring-1 ring-pu-line sm:p-7">
                <div className="flex items-center justify-between border-b border-pu-line px-3 pb-4 pt-3">
                  <p className="text-2xl font-bold tracking-[-0.02em] text-pu-ink">This week</p>
                  <span className="rounded-full bg-pu-lilac-soft px-3 py-1 text-xs font-bold text-pu-violet">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center text-3xl font-bold text-pu-violet">Open 24 hours, all 7 days</p>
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
                      <div className="flex h-full items-center gap-4 rounded-[26px] bg-pu-white px-6 py-5 shadow-pu ring-1 ring-pu-line">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-pu-gold-soft text-pu-ink">
                          <Award aria-hidden className="size-6" strokeWidth={1.75} />
                        </span>
                        <span>
                          <span className="block font-bold leading-snug text-pu-ink">{a.title}</span>
                          {(a.awardingBody || a.year) && <span className="mt-0.5 block text-sm text-pu-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {insurance && (
                <div className={cn("cm-reveal mx-auto max-w-3xl text-center", s.awards.length > 0 && "mt-12")}>
                  {insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-pu-sage-soft px-4 py-2 font-bold text-pu-ink">
                      <ShieldCheck aria-hidden className="size-5 text-pu-violet" /> Cashless treatment available
                    </p>
                  )}
                  {insurance.providers.length > 0 && (
                    <>
                      <p className="mt-5 text-sm font-bold text-pu-muted">Insurers and TPAs we work with</p>
                      <p className="mt-2 text-xl font-semibold leading-relaxed text-pu-ink">{insurance.providers.join("  ·  ")}</p>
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
              <div className="cm-reveal [&_button]:!rounded-[28px]">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative isolate scroll-mt-20 overflow-hidden bg-pu-lilac-soft px-4 py-20 sm:px-6 sm:py-28">
          <span aria-hidden className="absolute -right-48 -top-48 -z-10 size-[460px] rounded-full border border-pu-lilac" />
          <span aria-hidden className="absolute -right-32 -top-32 -z-10 size-[300px] rounded-full border border-pu-lilac" />
          <Globule className="pu-float -z-10 bottom-16 right-[8%] hidden size-10 lg:block" />
          <Globule className="pu-float-2 -z-10 bottom-32 right-[14%] hidden size-5 lg:block" />
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
            <div className="cm-reveal cm-left">
              <Eyebrow>Appointments</Eyebrow>
              <h2 id="appointment-title" className="mt-5 text-[34px] font-bold leading-[1.06] tracking-[-0.03em] text-pu-ink sm:text-[48px]">
                Book a <span className="pu-grad">consultation</span>
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-pu-text/80">Send a request and the clinic will call you back to confirm a time. If it is your first visit, please say so, as first consultations take longer.</p>
              <ul className="mt-8 space-y-3">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="flex items-center gap-3 rounded-full bg-pu-white py-2 pl-2 pr-5 font-semibold text-pu-ink ring-1 ring-pu-line transition hover:ring-pu-violet">
                      <span className="flex size-10 items-center justify-center rounded-full bg-pu-violet text-white">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full bg-pu-white py-2 pl-2 pr-5 font-semibold text-pu-ink ring-1 ring-pu-line transition hover:ring-pu-violet">
                      <span className="flex size-10 items-center justify-center rounded-full bg-pu-sage text-white">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      WhatsApp the clinic
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="flex items-center gap-3 rounded-full bg-pu-white py-2 pl-2 pr-5 font-semibold text-pu-ink ring-1 ring-pu-line transition hover:ring-pu-violet">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pu-gold text-pu-ink">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 break-all">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right rounded-[32px] bg-pu-white p-6 shadow-pu-lg ring-1 ring-pu-line sm:p-10">
              <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead id="contact-title" eyebrow="Location" title="Visit" word="the clinic" />
            <div className="grid overflow-hidden rounded-[32px] bg-pu-mist ring-1 ring-pu-line lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 p-7 sm:p-10">
                <p className="text-[24px] font-bold tracking-[-0.02em] text-pu-ink">{s.name}</p>
                <address className="flex gap-3 not-italic text-pu-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-pu-violet" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-pu-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-pu-violet" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-pu-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-pu-violet" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-pu-violet px-5 text-sm font-bold text-white hover:bg-pu-ink">
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-pu-white px-5 text-sm font-bold text-pu-ink ring-1 ring-pu-line hover:ring-pu-violet">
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
            <div className="cm-reveal [&_dd]:!text-pu-muted [&_dl>div]:!rounded-[24px] [&_dl>div]:!bg-pu-mist [&_dl>div]:!shadow-none [&_dl>div]:!ring-pu-line [&_dt]:!text-lg [&_dt]:!font-bold [&_dt]:!text-pu-ink">
              {seo.quickFacts}
            </div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="relative overflow-hidden bg-pu-ink px-4 text-white sm:px-6">
        <span aria-hidden className="absolute -right-48 -top-48 size-[520px] rounded-full border border-white/[0.07]" />
        <span aria-hidden className="absolute -right-32 -top-32 size-[360px] rounded-full border border-white/[0.07]" />
        <span aria-hidden className="absolute -right-16 -top-16 size-[200px] rounded-full border border-white/[0.07]" />
        <div className="relative mx-auto max-w-[1200px]">
          <div className="flex flex-col items-start gap-6 border-b border-white/10 py-16 md:flex-row md:items-end md:justify-between">
            <p className="max-w-2xl text-[34px] font-bold leading-[1.08] tracking-[-0.03em] sm:text-[48px]">
              Care that begins <span className="pu-grad pu-grad-light">by listening</span>
            </p>
            <a href="#appointment" className="inline-flex min-h-[54px] shrink-0 items-center gap-2 rounded-full bg-pu-gold px-7 font-bold text-pu-ink transition hover:bg-white">
              <CalendarCheck aria-hidden className="size-5" /> Book a consultation
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-full object-cover" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-full bg-pu-violet text-lg font-bold">{initials(s.name)}</span>
                )}
                <span>
                  <span className="block text-lg font-bold leading-tight">{s.name}</span>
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
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-sm text-white/85 transition hover:border-pu-lilac hover:text-pu-lilac"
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
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-pu-gold">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/75 transition hover:text-pu-lilac">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/75 transition hover:text-pu-lilac">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-pu-gold">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-pu-lilac" />
                    <a href={`tel:+${p}`} className="hover:text-pu-lilac">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-pu-lilac" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-pu-lilac">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-pu-lilac" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-pu-gold">Clinic hours</p>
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
          className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 rounded-full bg-pu-ink/95 p-1.5 shadow-pu-lg backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-[150%] sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-1.5">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <Phone aria-hidden className="size-4 text-pu-lilac" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <MessageCircle aria-hidden className="size-4 text-pu-sage" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-pu-violet text-sm font-bold text-white">
                <CalendarCheck aria-hidden className="size-4" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
