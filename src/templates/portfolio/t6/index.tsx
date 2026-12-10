import Image from "next/image";
import {
  Activity,
  Apple,
  ArrowRight,
  ArrowUpRight,
  Award,
  Baby,
  BadgeCheck,
  Bone,
  Brain,
  CalendarCheck,
  ClipboardCheck,
  Droplet,
  Eye,
  GraduationCap,
  HeartPulse,
  House,
  IdCard,
  Languages,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  Plus,
  Smile,
  Sparkles,
  Stethoscope,
  Syringe,
  Thermometer,
  UserPlus,
  Users,
  Wind,
} from "lucide-react";
import { Gallery } from "@/components/public/Gallery";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { absUrl } from "@/lib/site";
import { DAY_SHORT, formatSlots, openDaysSummary, slotsForDay, WEEK_ORDER } from "@/lib/timings";
import { describeService, type ServiceIcon } from "@/content/service-descriptions";
import { AppointmentForm } from "@/templates/portfolio/t2/AppointmentForm";
import { HealthTipsSection } from "@/templates/portfolio/t2/HealthTipsSection";
import { CountUp, RevealObserver } from "@/templates/portfolio/t2/Motion";
import { PHOTO_SETS } from "@/templates/shared/specialty-photos";
import { StoryBody } from "@/templates/shared/StoryBody";
import { withDesignPhotos } from "@/templates/design-photos";
import { splitClinics } from "@/templates/shared/clinic-split";
import { VisitingHospitals } from "@/templates/shared/VisitingHospitals";
import type { PortfolioTemplateProps, PublicDoctor } from "@/templates/types";
import { ClinicCards } from "./ClinicCards";
import { ConcernFinder } from "./ConcernFinder";
import { Lens } from "./Lens";
import { LensMark, Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Doctor design "Lumen" (slot t6), dermatologists' design 1. A closer look
 * at skin: pearl and lilac with deep indigo, iris for actions and warm peach
 * accents, light serif headings.
 *
 * pearl nav → hero with a round "lens" slideshow (a dermatoscope's view,
 * turning measuring ring) and the doctor's portrait chip → wavy skin layers →
 * about (arched portrait, facts) → concern finder (conditions sorted into
 * skin, hair and nails, with search) → treatment menu (numbered, opens one
 * at a time) → your visit (three steps over a photo) → credentials (education
 * timeline, awards, memberships) → clinics (week down the side) →
 * appointment → beyond medicine → health tips → gallery → FAQ → footer.
 *
 * Photos: always the skin set (a category design keeps its category's
 * photos, lib/sample-designs.ts), with the doctor's own in place of any they
 * replaced. Every section hides itself when its data is empty. Presentation
 * only: H1, intro and JSON-LD come from the shared wrapper. Shared widgets
 * from design 2 are re-coloured by `.lm-theme` (globals.css).
 *
 * NMC: no ratings, reviews, testimonials, before/after photos, patient
 * counts or superlatives.
 */

const LINK_LABELS: Record<string, string> = {
  website: "Website",
  googleBusiness: "Google",
  practo: "Practo",
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

const ICONS: Record<ServiceIcon, typeof Stethoscope> = {
  stethoscope: Stethoscope,
  droplet: Droplet,
  heart: HeartPulse,
  syringe: Syringe,
  clipboard: ClipboardCheck,
  thermometer: Thermometer,
  apple: Apple,
  users: Users,
  activity: Activity,
  baby: Baby,
  bone: Bone,
  eye: Eye,
  smile: Smile,
  brain: Brain,
  wind: Wind,
  sparkles: Sparkles,
  home: House,
  pill: Pill,
};

function initials(name: string): string {
  const parts = name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.at(-1)?.[0] ?? "")).toUpperCase();
}

const delay = (ms: number) => ({ ["--cm-delay" as string]: `${ms}ms` });

function Section({ id, className, children, labelled = true }: { id: string; className?: string; children: React.ReactNode; labelled?: boolean }) {
  return (
    <section id={id} {...(labelled ? { "aria-labelledby": `${id}-title` } : {})} className={cn("relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28", className)}>
      <div className="relative mx-auto max-w-[1180px]">{children}</div>
    </section>
  );
}

/** Section heading: a small lens and eyebrow, a light serif title whose `accent` words get a peach underline. */
function Heading({
  id,
  eyebrow,
  title,
  accent,
  lead,
  light,
  center,
  long,
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  accent?: string;
  lead?: string;
  light?: boolean;
  center?: boolean;
  /** A long, doctor-written title (the story): smaller type. */
  long?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("cm-reveal max-w-2xl", center && "mx-auto text-center", className)}>
      <p className={cn("inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em]", light ? "text-lm-peach" : "text-lm-iris")}>
        <span aria-hidden className={cn("relative size-3.5 rounded-full ring-[1.5px]", light ? "ring-lm-peach" : "ring-lm-iris")}>
          <span className="absolute inset-[3px] rounded-full bg-lm-peach" />
        </span>
        {eyebrow}
      </p>
      <h2
        id={`${id}-title`}
        className={cn(
          "mt-4 break-words font-display font-medium tracking-tight",
          long ? "text-[28px]/[1.14] sm:text-[38px]/[1.12]" : "text-[36px]/[1.1] sm:text-[50px]/[1.06]",
          light ? "text-white" : "text-lm-ink",
        )}
      >
        {title}
        {accent && (
          <>
            {" "}
            <em className="lm-accent font-normal italic">{accent}</em>
          </>
        )}
      </h2>
      {lead && <p className={cn("mt-4 text-[17px] leading-relaxed", light ? "text-white/70" : "text-lm-muted")}>{lead}</p>}
    </div>
  );
}

/** Three wavy bands, like layers of skin, drawn in as they scroll into view. The front one is lilac, like the section under it. */
function SkinLayers({ className, flip }: { className?: string; flip?: boolean }) {
  const waves = [
    { d: "M0 30 C 160 10, 320 50, 480 30 S 800 10, 960 30 S 1280 50, 1440 30 V60 H0Z", fill: "var(--color-lm-lilac-2)" },
    { d: "M0 38 C 180 22, 360 58, 540 38 S 900 20, 1080 38 S 1300 52, 1440 40 V60 H0Z", fill: "var(--color-lm-peach-soft)" },
    { d: "M0 48 C 200 36, 400 60, 600 48 S 1000 36, 1200 48 S 1380 56, 1440 50 V60 H0Z", fill: "var(--color-lm-lilac)" },
  ];
  return (
    <div aria-hidden className={cn("cm-reveal relative h-14 overflow-hidden sm:h-20", flip && "rotate-180", className)}>
      {waves.map((w, i) => (
        <svg key={i} viewBox="0 0 1440 60" preserveAspectRatio="none" className="lm-layer absolute inset-0 size-full" style={{ ["--lm-delay" as string]: `${i * 160}ms` }}>
          <path d={w.d} fill={w.fill} />
        </svg>
      ))}
    </div>
  );
}

function faqs(d: PublicDoctor): { q: string; a: string }[] {
  const c = d.clinics[0];
  const out: { q: string; a: string }[] = [];
  if (c) {
    const hours = openDaysSummary(c.timings).replace(/ \| /g, "; ");
    out.push({
      q: `Where does ${d.fullName} consult?`,
      a: `${c.name}, ${c.fullAddress}.${
        d.clinics.length > 1
          ? ` Also at ${d.clinics
              .slice(1)
              .map((x) => `${x.name}, ${x.area.name}`)
              .join(" and ")}.`
          : ""
      }`,
    });
    if (hours) out.push({ q: "What are the consultation timings?", a: `${c.name}: ${hours}.${c.appointmentNote ? ` ${c.appointmentNote}` : ""}` });
  }
  out.push({
    q: "How do I book an appointment?",
    a: "Send a request with the form on this page and the clinic will call you back to fix a time. You can also call or WhatsApp the clinic.",
  });
  out.push({
    q: "What should I bring?",
    a: "Earlier prescriptions and reports, the creams, soaps and medicines you use (or photos of their labels), and photos of the problem on days it looked worse.",
  });
  out.push({
    q: "How should I come for a skin, hair or nail visit?",
    a: "If you can, come without make-up on the area to be seen and without nail polish, so it can be examined clearly.",
  });
  if (c && typeof c.fee === "number")
    out.push({ q: "What is the consultation fee?", a: `The consultation fee at ${c.name} is ₹${c.fee.toLocaleString("en-IN")}. Procedures are charged separately.` });
  if (d.languages.length) out.push({ q: `Which languages does ${d.fullName} speak?`, a: `${d.languages.join(", ")}.` });
  return out;
}

export default function LumenPortfolio({ doctor: d, seo }: PortfolioTemplateProps) {
  const photos = withDesignPhotos(PHOTO_SETS.skin, d.designPhotos);
  const { main: mainClinics, visiting } = splitClinics(d.clinics);
  const clinic = d.clinics[0];
  const phone = d.phone ?? clinic?.phone;
  const cardHref = d.cardUrl ?? `${d.url}/card`;
  const firstName = d.fullName.replace(/^Dr\.?\s+/i, "").split(/\s+/)[0];
  const years = d.practiceSinceYear ? new Date().getFullYear() - d.practiceSinceYear : undefined;
  const reg = [d.registration.council, d.registration.number].filter(Boolean).join(" · ");
  const regMore = [d.registration.year ? `Registered in ${d.registration.year}` : "", d.registration.nmrId ? `NMR ID ${d.registration.nmrId}` : ""].filter(Boolean).join(" · ");
  const tips = d.healthTips ?? [];
  const story = d.interestsStory;
  const waHref = d.whatsapp ? `https://wa.me/${d.whatsapp}?text=${encodeURIComponent(`Hello ${d.fullName}, I would like to book an appointment.`)}` : undefined;
  const faq = faqs(d);
  const services = d.services.map((s) => ({ name: s.name, ...describeService(s.name, s.description) }));
  const formClinics = d.clinics.map((c) => ({ id: c.id, name: c.name, area: c.area.name }));
  const hasCredentials = d.qualifications.length > 0 || d.awards.length > 0 || d.memberships.length > 0 || d.publications.length > 0;
  const specialties = [d.primarySpecialty, ...d.secondarySpecialties].filter(Boolean).map((s) => s!.name);

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(d.hiddenSections);
  const nav: NavLink[] = visibleLinks(d.hiddenSections, [
    { label: "About", href: "#about" },
    ...(d.conditionsTreated.length ? [{ label: "Concerns", href: "#concerns" }] : []),
    ...(services.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(hasCredentials ? [{ label: "Credentials", href: "#credentials" }] : []),
    ...(d.clinics.length ? [{ label: "Clinics", href: "#clinics" }] : []),
    { label: "Visiting card", href: cardHref },
    { label: "Contact", href: "#appointment" },
  ]);

  const facts = [
    reg ? { icon: BadgeCheck, label: "Registration", value: reg, more: regMore } : null,
    specialties.length ? { icon: Sparkles, label: "Specialties", value: specialties.join(", ") } : null,
    d.systemLabel ? { icon: Stethoscope, label: "System of medicine", value: d.systemLabel } : null,
    d.languages.length ? { icon: Languages, label: "Languages", value: d.languages.join(", ") } : null,
  ].filter(Boolean) as { icon: typeof BadgeCheck; label: string; value: string; more?: string }[];

  const steps = [
    { t: "Tell us what you have noticed", s: "When it started, what makes it better or worse, and what you have already tried." },
    { t: "A close look", s: "The skin, hair or nails are examined in good light, with magnification where it helps." },
    { t: "A plan you can follow", s: "What to apply or take, how long to give it, and when to come back for a review." },
  ];

  return (
    <div id="lm-top" className="lm-theme overflow-x-clip bg-lm-pearl font-sans text-lm-text">
      <RevealObserver rootId="lm-top" />
      <Nav name={d.fullName} tagline={d.primarySpecialty?.name} links={nav} />

      <main>
        {/* ── Hero ── */}
        <section id="top" aria-label="Introduction" className="relative isolate overflow-hidden px-4 pb-16 pt-10 sm:px-6 lg:pb-20 lg:pt-14">
          <div aria-hidden className="absolute -right-40 -top-40 -z-10 size-[620px] rounded-full bg-lm-lilac blur-3xl" />
          <div aria-hidden className="absolute -bottom-48 -left-40 -z-10 size-[520px] rounded-full bg-lm-peach-soft blur-3xl" />
          <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
            <div className="min-w-0">
              {/* What the design is for, then any specialties beyond the main one (the heading shows that). */}
              <ul className="cm-rise flex flex-wrap items-center gap-2">
                <li className="inline-flex items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-4 text-sm font-semibold text-lm-ink shadow-lm ring-1 ring-lm-line">
                  <LensMark className="size-6 text-lm-iris" /> Skin · Hair · Nails
                </li>
                {specialties.slice(1, 3).map((s) => (
                  <li key={s} className="rounded-full bg-lm-lilac px-3.5 py-1.5 text-sm font-semibold text-lm-iris">
                    {s}
                  </li>
                ))}
              </ul>
              <div
                className="cm-rise mt-6 [&_h1]:!font-display [&_h1]:!text-[44px] [&_h1]:!font-medium [&_h1]:!leading-[1.02] [&_h1]:!tracking-tight [&_h1]:!text-lm-ink sm:[&_h1]:!text-[60px] lg:[&_h1]:!text-[72px] [&_p:first-of-type]:!mt-4 [&_p:first-of-type]:!text-lm-iris [&_p]:!text-lm-muted [&_svg]:!text-lm-peach"
                style={delay(120)}
              >
                {seo.heading}
              </div>
              {d.degreesLine && (
                <p className="cm-rise mt-5 text-lg font-semibold text-lm-ink" style={delay(200)}>
                  {d.degreesLine}
                </p>
              )}
              {d.shortBio && (
                <p className="cm-rise mt-3 max-w-xl text-[17px] leading-relaxed text-lm-muted" style={delay(260)}>
                  {d.shortBio}
                </p>
              )}
              <div className="cm-rise mt-8 flex flex-wrap gap-3" style={delay(340)}>
                <a
                  href="#appointment"
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-lm-iris px-7 font-semibold text-white shadow-[0_18px_36px_-16px_rgb(91_63_208/0.9)] transition hover:-translate-y-0.5 hover:bg-lm-iris-2"
                >
                  <CalendarCheck aria-hidden className="size-5" /> Book a visit
                </a>
                {phone && (
                  <a
                    href={`tel:+${phone}`}
                    className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-white px-6 font-semibold text-lm-ink ring-1 ring-lm-line transition hover:ring-lm-iris/50"
                  >
                    <Phone aria-hidden className="size-5" /> {formatPhone(phone)}
                  </a>
                )}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener"
                    aria-label="WhatsApp"
                    className="inline-flex size-[52px] items-center justify-center rounded-full bg-[#25D366] text-white transition hover:-translate-y-0.5"
                  >
                    <MessageCircle aria-hidden className="size-6" />
                  </a>
                )}
              </div>
              {(years || clinic) && (
                <dl className="cm-rise mt-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-lm-line pt-6" style={delay(420)}>
                  {years && years > 0 && (
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-[0.16em] text-lm-muted">In practice</dt>
                      <dd className="mt-1 font-display text-3xl font-medium text-lm-ink">
                        <CountUp value={years} suffix="+" /> <span className="text-base font-sans font-semibold text-lm-muted">years</span>
                      </dd>
                    </div>
                  )}
                  {clinic && (
                    <div className="min-w-0">
                      <dt className="text-xs font-bold uppercase tracking-[0.16em] text-lm-muted">Clinic</dt>
                      <dd className="mt-1.5 flex items-center gap-1.5 font-semibold text-lm-ink">
                        <MapPin aria-hidden className="size-4 shrink-0 text-lm-peach" />
                        {clinic.name}, {clinic.area.name}
                      </dd>
                    </div>
                  )}
                </dl>
              )}
            </div>

            <div className="cm-rise relative pb-6" style={delay(200)}>
              <Lens slides={photos.hero} />
              {/* The doctor, beside the lens */}
              <div className="lm-bob absolute -left-2 top-[8%] flex max-w-[230px] items-center gap-3 rounded-full bg-white/95 py-1.5 pl-1.5 pr-4 shadow-lm-lg ring-1 ring-lm-line backdrop-blur sm:left-0">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-lm-lilac">
                  {d.photo ? (
                    <Image src={d.photo.url} alt={d.photo.alt} fill priority sizes="48px" className="object-cover object-top" />
                  ) : (
                    <span aria-hidden className="flex h-full items-center justify-center font-display text-lg text-lm-iris">
                      {initials(d.fullName)}
                    </span>
                  )}
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-sm font-bold text-lm-ink">{d.fullName}</span>
                  {d.primarySpecialty && <span className="block truncate text-xs text-lm-muted">{d.primarySpecialty.name}</span>}
                </span>
              </div>
              {d.registration.council && (
                <div className="lm-bob-2 absolute -right-1 top-[58%] hidden items-center gap-2 rounded-2xl bg-lm-ink px-4 py-2.5 text-sm font-semibold text-white shadow-lm-lg sm:flex">
                  <BadgeCheck aria-hidden className="size-4 text-lm-peach" /> Registered doctor
                </div>
              )}
            </div>
          </div>
        </section>

        <SkinLayers />

        {/* ── About ── */}
        {shown("about") && (
        <Section id="about" className="bg-lm-lilac pt-12 lg:pt-16">
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div className="cm-reveal cm-left mx-auto w-full max-w-[420px]">
              <div className="relative">
                <div aria-hidden className="absolute -right-5 -top-5 size-32 rounded-full bg-lm-peach/60" />
                <div aria-hidden className="absolute -bottom-4 -left-4 size-24 rounded-full border-2 border-dashed border-lm-iris/40" />
                <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[32px] bg-white shadow-lm-lg">
                  {d.photo ? (
                    <Image src={d.photo.url} alt={d.photo.alt} fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover object-top" />
                  ) : (
                    <span aria-hidden className="flex h-full items-center justify-center font-display text-7xl text-lm-iris/25">
                      {initials(d.fullName)}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="min-w-0">
              <Heading id="about" eyebrow="About" title={`Meet ${firstName ? `Dr. ${firstName}` : d.fullName}`} />
              <div className="cm-reveal mt-6 font-display text-[22px] font-medium leading-snug text-lm-ink sm:text-[26px]">{seo.intro}</div>
              {d.fullBioHtml && (
                <div
                  className="cm-reveal prose-bio mt-6 text-[17px] leading-[1.8] text-lm-text/85 [&_li]:flex [&_li]:items-center [&_li]:gap-2.5 [&_li]:rounded-full [&_li]:bg-white [&_li]:px-4 [&_li]:py-2.5 [&_li]:font-semibold [&_li]:text-lm-ink [&_li]:shadow-lm [&_li]:before:size-2 [&_li]:before:shrink-0 [&_li]:before:rounded-full [&_li]:before:bg-lm-peach [&_li]:before:content-[''] [&_ul]:mt-6 [&_ul]:grid [&_ul]:!list-none [&_ul]:gap-2.5 [&_ul]:!pl-0 sm:[&_ul]:grid-cols-2"
                  dangerouslySetInnerHTML={{ __html: d.fullBioHtml }}
                />
              )}
              {facts.length > 0 && (
                <dl className="cm-reveal mt-8 grid gap-3 sm:grid-cols-2">
                  {facts.map((f) => (
                    <div key={f.label} className="flex gap-3 rounded-2xl bg-white p-4 shadow-lm ring-1 ring-lm-line">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-lm-lilac text-lm-iris">
                        <f.icon aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <dt className="text-xs font-bold uppercase tracking-[0.14em] text-lm-muted">{f.label}</dt>
                        <dd className="mt-0.5 break-words font-semibold text-lm-ink">
                          {f.value}
                          {f.more && <span className="block text-sm font-normal text-lm-muted">{f.more}</span>}
                        </dd>
                      </span>
                    </div>
                  ))}
                </dl>
              )}
              <div className="cm-reveal mt-8 flex flex-wrap gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-lm-ink px-6 font-semibold text-white transition hover:bg-lm-iris">
                  Book a visit <ArrowRight aria-hidden className="size-4" />
                </a>
                <a href={cardHref} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-lm-ink ring-1 ring-lm-line transition hover:ring-lm-iris/50">
                  <IdCard aria-hidden className="size-5" /> Digital visiting card
                </a>
              </div>
            </div>
          </div>
        </Section>
        )}

        {/* ── Concerns (conditions) ── */}
        {shown("concerns") && d.conditionsTreated.length > 0 && (
          <Section id="concerns">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
              <div>
                <Heading id="concerns" eyebrow="Concerns" title="What brings you" accent="in?" lead="Conditions seen at the clinic, sorted by skin, hair and nails. Search for yours, or ask the clinic if it is not listed." />
                <div className="cm-reveal relative mx-auto mt-10 hidden aspect-square max-w-[340px] lg:block">
                  <div aria-hidden className="absolute inset-0 rounded-full border border-dashed border-lm-iris/40" />
                  <div className="absolute inset-[7%] overflow-hidden rounded-full shadow-lm-lg ring-[6px] ring-white">
                    <Image src={photos.side.src} alt={photos.side.alt} fill sizes="320px" className="object-cover" />
                  </div>
                </div>
              </div>
              <div className="cm-reveal">
                <ConcernFinder conditions={d.conditionsTreated} />
              </div>
            </div>
          </Section>
        )}

        {/* ── Treatments ── */}
        {shown("treatments") && services.length > 0 && (
          <Section id="treatments" className="bg-lm-ink text-white">
            <div aria-hidden className="absolute -right-32 top-10 size-[420px] rounded-full bg-lm-iris/25 blur-3xl" />
            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <Heading id="treatments" eyebrow="Treatments" title="Consultations and" accent="care" lead="Open a treatment to read what it involves. Your plan is decided with you at the visit." light />
                <div className="cm-reveal relative mt-10 hidden aspect-[4/5] max-w-[380px] overflow-hidden rounded-t-full rounded-b-[32px] ring-1 ring-white/15 lg:block">
                  <Image src={photos.feature.src} alt={photos.feature.alt} fill sizes="380px" className="object-cover" />
                </div>
              </div>
              <ol className="space-y-3">
                {services.map((s, i) => {
                  const Icon = ICONS[s.icon] ?? Sparkles;
                  return (
                    <li key={s.name} className="cm-reveal" style={delay((i % 4) * 60)}>
                      <details className="lm-reader group rounded-3xl bg-white/[0.06] ring-1 ring-white/10 transition open:bg-white open:text-lm-ink [&_summary::-webkit-details-marker]:hidden" open={i === 0}>
                        <summary className="flex min-h-[72px] cursor-pointer list-none items-center gap-4 px-5 py-4 sm:px-6">
                          <span className="w-7 shrink-0 font-display text-lg font-medium tabular-nums text-lm-peach group-open:text-lm-iris">{String(i + 1).padStart(2, "0")}</span>
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-lm-peach group-open:bg-lm-lilac group-open:text-lm-iris">
                            <Icon aria-hidden className="size-5" />
                          </span>
                          <span className="min-w-0 flex-1 text-[17px] font-semibold">{s.name}</span>
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full ring-1 ring-white/25 transition group-open:rotate-45 group-open:bg-lm-iris group-open:text-white group-open:ring-0">
                            <Plus aria-hidden className="size-4" strokeWidth={2.4} />
                          </span>
                        </summary>
                        <div className="px-5 pb-5 pl-[68px] text-[16px] leading-relaxed text-lm-muted sm:pl-[108px] sm:pr-16">{s.text}</div>
                      </details>
                    </li>
                  );
                })}
              </ol>
            </div>
          </Section>
        )}

        {/* ── Your visit ── */}
        <section aria-labelledby="visit-title" className="relative isolate overflow-hidden px-4 py-20 sm:px-6 lg:py-24">
          <Image src={photos.band.src} alt="" fill sizes="100vw" className="-z-20 object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-lm-pearl via-lm-pearl/90 to-lm-pearl/60" />
          <div className="mx-auto max-w-[1180px]">
            <Heading id="visit" eyebrow="Your visit" title="What happens at" accent="the clinic" />
            <ol className="mt-12 grid gap-5 md:grid-cols-3">
              {steps.map((st, i) => (
                <li key={st.t} className="cm-reveal relative rounded-[28px] bg-white/95 p-7 shadow-lm-lg ring-1 ring-lm-line backdrop-blur" style={delay(i * 120)}>
                  <span className="flex size-14 items-center justify-center rounded-full bg-lm-ink font-display text-2xl font-medium text-white ring-[6px] ring-lm-lilac">{i + 1}</span>
                  <h3 className="mt-5 text-xl font-bold text-lm-ink">{st.t}</h3>
                  <p className="mt-2 leading-relaxed text-lm-muted">{st.s}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Credentials ── */}
        {shown("credentials") && hasCredentials && (
          <Section id="credentials">
            <Heading
              id="credentials"
              eyebrow="Credentials"
              title="Training and"
              accent="recognition"
              lead={d.registration.council ? `Registered with the ${d.registration.council}${d.registration.year ? ` since ${d.registration.year}` : ""}.` : undefined}
            />
            {d.qualifications.length > 0 && (
              <ol className="cm-reveal relative mt-12 grid gap-6 md:grid-cols-3 lg:grid-cols-4">
                <span aria-hidden className="absolute left-0 right-0 top-[22px] hidden h-px bg-lm-line md:block" />
                {d.qualifications.map((q, i) => (
                  <li key={`${q.degree}-${i}`} className="relative">
                    <span className="relative flex size-11 items-center justify-center rounded-full bg-white text-lm-iris shadow-lm ring-1 ring-lm-line">
                      <GraduationCap aria-hidden className="size-5" />
                    </span>
                    {q.year && <p className="mt-4 text-sm font-bold tabular-nums text-lm-peach">{q.year}</p>}
                    <p className="mt-1 font-display text-2xl font-normal text-lm-ink">{q.degree}</p>
                    {q.specialization && !q.degree.includes(q.specialization) && <p className="font-semibold text-lm-iris">{q.specialization}</p>}
                    <p className="mt-1 text-sm text-lm-muted">{q.institute}</p>
                  </li>
                ))}
              </ol>
            )}
            {(d.awards.length > 0 || d.memberships.length > 0 || d.publications.length > 0) && (
              <div className="mt-14 grid gap-6 lg:grid-cols-2">
                {d.awards.length > 0 && (
                  <div className="cm-reveal rounded-[28px] bg-white p-6 shadow-lm ring-1 ring-lm-line sm:p-8">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-lm-iris">
                      <Award aria-hidden className="size-4" /> Awards
                    </p>
                    <ul className="mt-5 divide-y divide-lm-line">
                      {d.awards.map((a) => (
                        <li key={`${a.title}-${a.year}`} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                          {a.photo ? (
                            <a href={a.photo.url} target="_blank" rel="noopener" className="relative block size-20 shrink-0 overflow-hidden rounded-2xl ring-1 ring-lm-line">
                              <Image src={a.photo.url} alt={a.photo.alt} fill sizes="80px" className="object-cover transition duration-500 hover:scale-110" />
                            </a>
                          ) : (
                            <span className="rounded-full bg-lm-peach-soft px-2.5 py-0.5 text-xs font-bold tabular-nums text-lm-ink">{a.year}</span>
                          )}
                          <span className="min-w-0">
                            {a.photo && <span className="mb-1 inline-block rounded-full bg-lm-peach-soft px-2.5 py-0.5 text-xs font-bold tabular-nums text-lm-ink">{a.year}</span>}
                            <span className="block break-words font-semibold text-lm-ink">{a.title}</span>
                            <span className="block break-words text-sm text-lm-muted">{a.awardingBody}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {(d.memberships.length > 0 || d.publications.length > 0) && (
                  <div className="cm-reveal rounded-[28px] bg-white p-6 shadow-lm ring-1 ring-lm-line sm:p-8" style={delay(100)}>
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-lm-iris">
                      <Users aria-hidden className="size-4" /> Memberships
                    </p>
                    <ul className="mt-5 divide-y divide-lm-line">
                      {d.memberships.map((m) => (
                        <li key={m.name} className="flex items-baseline justify-between gap-4 py-4 first:pt-0 last:pb-0">
                          <span className="font-semibold text-lm-ink">{m.name}</span>
                          {m.since && <span className="shrink-0 text-sm text-lm-muted">Since {m.since}</span>}
                        </li>
                      ))}
                      {d.publications.map((p) => (
                        <li key={p.title} className="py-4 first:pt-0 last:pb-0">
                          {p.url ? (
                            <a href={p.url} target="_blank" rel="noopener" className="font-semibold text-lm-ink underline-offset-4 hover:underline">
                              {p.title}
                            </a>
                          ) : (
                            <span className="font-semibold text-lm-ink">{p.title}</span>
                          )}
                          <span className="block text-sm text-lm-muted">{[p.journal, p.year].filter(Boolean).join(", ")}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </Section>
        )}

        {/* ── Clinics ── */}
        {d.clinics.length > 0 && (
          <Section id="clinics" className="bg-lm-lilac/60">
            <Heading
              id="clinics"
              eyebrow="Clinics"
              title="Where and when to"
              accent="visit"
              lead={mainClinics.length > 1 ? `${firstName} consults at ${mainClinics.length} clinics.` : "Clinic details and the week's timings, with today marked."}
            />
            <div className="mt-12">
              <ClinicCards clinics={mainClinics} />
            </div>
            <VisitingHospitals hospitals={visiting} />
          </Section>
        )}

        {/* ── Appointment ── */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-[1180px] overflow-hidden rounded-[36px] bg-white shadow-lm-lg ring-1 ring-lm-line lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="relative isolate overflow-hidden bg-lm-ink p-8 text-white sm:p-10">
              <div aria-hidden className="absolute -bottom-24 -right-24 -z-10 size-72 rounded-full border-[28px] border-lm-iris/40" />
              <div aria-hidden className="absolute -bottom-6 -right-6 -z-10 size-28 rounded-full bg-lm-peach/80" />
              <Heading id="appointment" eyebrow="Appointments" title="Book a" accent="visit" lead="Send a request and the clinic will call you back to confirm a time." light />
              <ul className="cm-reveal mt-8 space-y-2.5 text-sm">
                {phone && (
                  <li>
                    <a href={`tel:+${phone}`} className="flex items-center gap-3 rounded-full px-5 py-3 ring-1 ring-white/20 transition hover:bg-white/10">
                      <Phone aria-hidden className="size-4 text-lm-peach" /> <span className="font-semibold">{formatPhone(phone)}</span>
                    </a>
                  </li>
                )}
                {waHref && (
                  <li>
                    <a href={waHref} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full px-5 py-3 ring-1 ring-white/20 transition hover:bg-white/10">
                      <MessageCircle aria-hidden className="size-4 text-[#4ade80]" /> <span className="font-semibold">WhatsApp the clinic</span>
                    </a>
                  </li>
                )}
                {d.email && (
                  <li>
                    <a href={`mailto:${d.email}`} className="flex items-center gap-3 rounded-full px-5 py-3 ring-1 ring-white/20 transition hover:bg-white/10">
                      <Mail aria-hidden className="size-4 shrink-0 text-lm-peach" /> <span className="truncate font-semibold">{d.email}</span>
                    </a>
                  </li>
                )}
              </ul>
              {clinic && openDaysSummary(clinic.timings) && (
                <p className="cm-reveal mt-8 rounded-2xl bg-white/[0.06] p-4 text-sm leading-relaxed text-white/75 ring-1 ring-white/10">
                  <span className="block font-semibold text-white">{clinic.name}</span>
                  {openDaysSummary(clinic.timings).replace(/ \| /g, " · ")}
                </p>
              )}
            </div>
            <div className="p-6 sm:p-10">
              <h3 className="font-display text-3xl font-medium text-lm-ink">Request an appointment</h3>
              <p className="mb-7 mt-1 text-sm text-lm-muted">Fields marked * are needed. The clinic replies during clinic hours.</p>
              <AppointmentForm doctorId={d.id} doctorName={d.fullName} clinics={formClinics} />
            </div>
          </div>
        </section>

        {/* ── Beyond medicine ── */}
        {shown("beyond") && ((d.interests.length > 0 || d.interestsPhoto || story)) && (
          <Section id="beyond" className="bg-white">
            <div className={cn("grid gap-12", d.interestsPhoto && "lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16")}>
              {d.interestsPhoto && (
                <figure className="cm-reveal cm-left mx-auto w-full max-w-[440px] lg:sticky lg:top-28 lg:self-start">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[32px] shadow-lm-lg">
                    <Image src={d.interestsPhoto.url} alt={d.interestsPhoto.alt} fill sizes="(min-width: 1024px) 440px, 90vw" className="object-cover transition duration-[1.5s] hover:scale-105" />
                  </div>
                  {d.interestsPhoto.caption && <figcaption className="mt-4 text-center font-display text-lg italic text-lm-muted">{d.interestsPhoto.caption}</figcaption>}
                </figure>
              )}
              <div className="min-w-0">
                <Heading id="beyond" eyebrow="Beyond medicine" title={story?.title ?? "Away from the clinic"} long={(story?.title.length ?? 0) > 40} lead={`What keeps ${firstName} going outside clinic hours.`} />
                {d.interests.length > 0 && (
                  <ul className="cm-reveal mt-6 flex flex-wrap gap-2">
                    {d.interests.map((it) => (
                      <li key={it} className="rounded-full bg-lm-peach-soft px-4 py-2 text-sm font-semibold text-lm-ink">
                        {it}
                      </li>
                    ))}
                  </ul>
                )}
                {story && (
                  <article aria-label={story.title} className="cm-reveal mt-8">
                    <StoryBody
                      blocks={story.blocks}
                      className="text-[17px] leading-[1.85] text-lm-text/85 [&>*+*]:mt-5 [&>h4:first-child]:!mt-0"
                      first="first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-display first-letter:text-[60px] first-letter:font-medium first-letter:leading-[0.8] first-letter:text-lm-iris"
                      heading="text-lm-ink"
                      bold="font-bold text-lm-ink"
                      marker="marker:text-lm-peach"
                    />
                  </article>
                )}
              </div>
            </div>
          </Section>
        )}

        {/* ── Health tips ── */}
        {tips.length > 0 && (
          <Section id="health-tips">
            <Heading id="health-tips" eyebrow="Health tips" title="Good to" accent="know" lead="Short, general health information. Not a substitute for a consultation." />
            <HealthTipsSection tips={tips} />
          </Section>
        )}

        {/* ── Gallery ── */}
        {shown("gallery") && d.gallery.length > 0 && (
          <Section id="gallery" className="bg-white">
            <Heading id="gallery" eyebrow="Photos" title="Inside the" accent="clinic" />
            <div className="cm-reveal mt-10">
              <Gallery images={d.gallery} layout="mosaic" />
            </div>
          </Section>
        )}

        {/* ── FAQ ── */}
        {shown("faq") && faq.length > 0 && (
          <Section id="faq">
            <Heading id="faq" eyebrow="FAQ" title="Before your" accent="visit" center />
            <div className="mx-auto mt-10 max-w-3xl space-y-3">
              {faq.map((f, i) => (
                <details
                  key={f.q}
                  className="lm-reader cm-reveal group rounded-3xl bg-white px-6 shadow-lm ring-1 ring-lm-line [&_summary::-webkit-details-marker]:hidden"
                  open={i === 0}
                  style={delay((i % 3) * 60)}
                >
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-semibold text-lm-ink">
                    {f.q}
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lm-lilac text-lm-iris transition group-open:rotate-45 group-open:bg-lm-iris group-open:text-white">
                      <Plus aria-hidden className="size-4" strokeWidth={2.4} />
                    </span>
                  </summary>
                  <div className="pb-5 pr-10 leading-relaxed text-lm-muted">{f.a}</div>
                </details>
              ))}
            </div>
          </Section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative overflow-hidden bg-lm-ink px-4 text-white sm:px-6">
        <SkinLayers flip className="-mx-4 sm:-mx-6" />
        <div className="relative mx-auto max-w-[1180px] pt-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-2xl font-display text-[34px] font-medium leading-tight sm:text-[46px]">
              Ready for a closer look? <em className="italic text-lm-peach">Book a visit.</em>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-lm-peach px-6 font-semibold text-lm-ink transition hover:-translate-y-0.5">
                <CalendarCheck aria-hidden className="size-[18px]" /> Book
              </a>
              {phone && (
                <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/10">
                  <Phone aria-hidden className="size-[18px]" /> Call now
                </a>
              )}
            </div>
          </div>

          <div className="mt-12 grid gap-10 border-t border-white/10 py-14 md:grid-cols-2 lg:grid-cols-[1.15fr_0.65fr_1.45fr_1.05fr]">
            <div>
              <div className="flex items-center gap-3">
                <LensMark className="size-11 shrink-0 text-lm-iris" />
                <span>
                  <span className="block font-display text-xl">{d.fullName}</span>
                  {d.primarySpecialty && <span className="block text-sm text-lm-peach">{d.primarySpecialty.name}</span>}
                </span>
              </div>
              {d.degreesLine && <p className="mt-4 text-sm text-white/60">{d.degreesLine}</p>}
              {Object.keys(d.links).length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {Object.entries(d.links).map(([k, href]) => (
                    <li key={k}>
                      <a href={href} target="_blank" rel="noopener me" className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-white/80 ring-1 ring-white/20 hover:bg-white/10">
                        {LINK_LABELS[k] ?? k} <ArrowUpRight aria-hidden className="size-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <nav aria-label="Footer">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/45">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {nav.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/70 hover:text-white">
                      {l.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href={d.vcfUrl} download="" className="inline-flex items-center gap-1.5 text-white/70 hover:text-white">
                    <UserPlus aria-hidden className="size-3.5" /> Save contact
                  </a>
                </li>
              </ul>
            </nav>
            {clinic && (
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/45">Clinic hours</p>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {WEEK_ORDER.map((day) => {
                    const slots = slotsForDay(clinic.timings, day);
                    return (
                      <li key={day} className="flex justify-between gap-4">
                        <span className="text-white/55">{DAY_SHORT[day]}</span>
                        <span className={slots.length ? "whitespace-nowrap text-right text-white/85" : "text-white/40"}>{slots.length ? formatSlots(slots) : "Closed"}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/45">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {phone && (
                  <li className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-lm-peach" />
                    <a href={`tel:+${phone}`} className="hover:text-white">
                      {formatPhone(phone)}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-lm-peach" />
                    <a href={`mailto:${d.email}`} className="break-all hover:text-white">
                      {d.email}
                    </a>
                  </li>
                )}
                {clinic && (
                  <li className="flex gap-2.5">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-lm-peach" />
                    <span>
                      <span className="block font-semibold text-white">{clinic.name}</span>
                      {clinic.fullAddress}
                    </span>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="space-y-2 border-t border-white/10 py-7 text-sm text-white/50">
            <p>Information provided by the doctor. In a medical emergency, call 108 or go to the nearest hospital.</p>
            <p className="flex flex-wrap gap-x-5 gap-y-1">
              <span>
                © {new Date().getFullYear()} {d.fullName}
              </span>
              <span>
                Website by{" "}
                <a href={absUrl("/")} className="underline underline-offset-2 hover:text-white">
                  MediReach
                </a>
              </span>
              {/* Absolute: the login lives on the apex domain, not the doctor's subdomain. */}
              <a href={d.loginUrl ?? absUrl(`/doctor-login?d=${d.id}`)} rel="nofollow" className="underline underline-offset-2 hover:text-white">
                Doctor login
              </a>
            </p>
          </div>
        </div>
      </footer>

      {waHref && (
        <a
          href={waHref}
          target="_blank"
          rel="noopener"
          aria-label={`WhatsApp ${d.fullName}'s clinic`}
          className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lm-lg transition hover:scale-105 sm:flex"
        >
          <MessageCircle aria-hidden className="size-7" />
        </a>
      )}
    </div>
  );
}
