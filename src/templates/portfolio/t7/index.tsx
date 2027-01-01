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
import { ClinicTabs } from "./ClinicTabs";
import { ConcernIndex } from "./ConcernIndex";
import { HeroSlides } from "./HeroSlides";
import { initials, Monogram, Seal, Sparkle, Stroke } from "./Marks";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Doctor design "Blush" (slot t7), dermatologists' design 2. Warm and
 * editorial, like a good skin-care journal: deep wine, rose for actions,
 * blush and cream, antique gold details, large serif headings with italic
 * accents underlined by a hand-drawn gold stroke.
 *
 * cream nav with the doctor's monogram → hero: the skin photos full width
 * behind (cross-fade and slow zoom, under a wine wash) and the doctor's own
 * portrait in front, in an arch (unveiled from below) with a turning "Skin ·
 * Hair · Nails" seal → wine ribbon of concerns → about (photo pair, journal-style
 * facts) → concern list (with a filter by skin, hair or
 * nails) → treatments (cards beside a tall photo) → your visit (three steps
 * on a gold thread, on wine with sparkles) → credentials (a framed certificate) → clinics
 * (a tab per clinic, the week as a table) → appointment → beyond medicine
 * (a pinned photo) → health tips → gallery → FAQ → footer.
 *
 * Photos: always the skin set (a category design keeps its category's
 * photos), with the doctor's own in place of any they replaced; without a
 * portrait the hero arch shows the doctor's initials. Every section hides
 * itself when its data is empty. Presentation only: H1, intro and JSON-LD
 * come from the shared wrapper. Shared widgets from design 2 are re-coloured
 * by `.bs-theme` (globals.css).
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

const delay = (ms: number) => ({ ["--cm-delay" as string]: `${ms}ms` });

function Section({ id, className, children, labelled = true }: { id: string; className?: string; children: React.ReactNode; labelled?: boolean }) {
  return (
    <section id={id} {...(labelled ? { "aria-labelledby": `${id}-title` } : {})} className={cn("relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28", className)}>
      <div className="relative mx-auto max-w-[1180px]">{children}</div>
    </section>
  );
}

/** Section heading: a gold sparkle and small italic eyebrow, a serif title whose `accent` words are italic rose with a gold stroke drawn under them. */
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
      <p className={cn("inline-flex items-center gap-2 font-display text-[17px] font-medium italic", light ? "text-bs-gold-soft" : "text-bs-rose")}>
        <Sparkle className="size-3.5 text-bs-gold" />
        {eyebrow}
      </p>
      <h2
        id={`${id}-title`}
        className={cn(
          "mt-3 break-words font-display font-medium tracking-tight",
          long ? "text-[28px]/[1.15] sm:text-[38px]/[1.12]" : "text-[38px]/[1.08] sm:text-[54px]/[1.04]",
          light ? "text-white" : "text-bs-wine",
        )}
      >
        {title}
        {accent && (
          <>
            {" "}
            <em className={cn("relative inline-block font-medium italic", light ? "text-bs-blush-2" : "text-bs-rose")}>
              {accent}
              <Stroke className="text-bs-gold" />
            </em>
          </>
        )}
      </h2>
      {lead && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/70" : "text-bs-muted")}>{lead}</p>}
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
              .map((x) => (x.name.includes(x.area.name) ? x.name : `${x.name}, ${x.area.name}`))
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
    a: "If you can, come without make-up on the area to be seen and without nail polish, so it can be examined clearly. For a scalp check, come with hair washed the day before, without oil or gel.",
  });
  if (c && typeof c.fee === "number")
    out.push({ q: "What is the consultation fee?", a: `The consultation fee at ${c.name} is ₹${c.fee.toLocaleString("en-IN")}. Procedures are charged separately.` });
  if (d.languages.length) out.push({ q: `Which languages does ${d.fullName} speak?`, a: `${d.languages.join(", ")}.` });
  return out;
}

export default function BlushPortfolio({ doctor: d, seo }: PortfolioTemplateProps) {
  const photos = withDesignPhotos(PHOTO_SETS.skin, d.designPhotos);
  const { main: mainClinics, visiting } = splitClinics(d.clinics);
  const clinic = d.clinics[0];
  const phone = d.phone ?? clinic?.phone;
  const cardHref = d.cardUrl ?? `${d.url}/card`;
  const firstName = d.fullName.replace(/^Dr\.?\s+/i, "").split(/\s+/)[0];
  const drFirst = firstName ? `Dr. ${firstName}` : d.fullName;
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
  // The ribbon under the hero: the doctor's concerns, else their treatments.
  const ribbon = (d.conditionsTreated.length ? d.conditionsTreated : services.map((s) => s.name)).slice(0, 14);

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
    reg ? { label: "Registration", value: reg, more: regMore } : null,
    specialties.length ? { label: "Specialties", value: specialties.join(", ") } : null,
    d.systemLabel ? { label: "System of medicine", value: d.systemLabel } : null,
    d.languages.length ? { label: "Languages", value: d.languages.join(", ") } : null,
  ].filter(Boolean) as { label: string; value: string; more?: string }[];

  const steps = [
    { t: "Your story first", s: "When it started, what makes it better or worse, and the creams and medicines you have already tried." },
    { t: "A careful examination", s: "Skin, scalp or nails are examined in good light, with a dermatoscope where it helps, and tests only when needed." },
    { t: "A routine on paper", s: "What to apply or take, in what order and for how long, written down, with a date to review how it is going." },
  ];

  return (
    <div id="bs-top" className="bs-theme overflow-x-clip bg-bs-cream font-sans text-bs-text">
      <RevealObserver rootId="bs-top" />
      <Nav name={d.fullName} tagline={d.primarySpecialty?.name} links={nav} />

      <main>
        {/* ── Hero: skin photos full width behind, the doctor's portrait in front ── */}
        <section id="top" aria-label="Introduction" className="relative isolate overflow-hidden px-4 pb-28 pt-12 text-white sm:px-6 lg:flex lg:min-h-[min(760px,calc(100svh-110px))] lg:items-center lg:pb-24 lg:pt-14 short:pb-16 short:pt-5">
          <HeroSlides slides={photos.hero} />
          {/* Wine wash, so the words read on any photo: even on phones, from the left on wide screens. */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-bs-wine/70 lg:hidden" />
          <div aria-hidden className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-bs-wine/95 via-bs-wine/75 to-bs-wine/30 lg:block" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-bs-wine/70 to-transparent" />
          <div className="mx-auto grid w-full max-w-[1180px] items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
            <div className="min-w-0">
              {/* What the design is for, then any specialties beyond the main one (the heading shows that). */}
              <p className="cm-rise flex flex-wrap items-center gap-x-3 gap-y-2 font-display text-lg font-medium italic text-bs-gold-soft">
                <Sparkle className="size-4 text-bs-gold-soft" />
                Skin, hair and nails
                {specialties.slice(1, 3).map((s) => (
                  <span key={s} className="rounded-full bg-white/10 px-3 py-0.5 font-sans text-sm font-semibold not-italic text-white ring-1 ring-white/20">
                    {s}
                  </span>
                ))}
              </p>
              <div
                className="cm-rise mt-5 short:mt-2.5 short:[&_h1]:!text-[54px] short:[&_p:first-of-type]:!mt-2 [&_h1]:!font-display [&_h1]:!text-[46px] [&_h1]:!font-medium [&_h1]:!leading-[1.02] [&_h1]:!tracking-tight [&_h1]:!text-white sm:[&_h1]:!text-[64px] lg:[&_h1]:!text-[78px] [&_p:first-of-type]:!mt-4 [&_p:first-of-type]:!font-display [&_p:first-of-type]:!text-[22px] [&_p:first-of-type]:!italic [&_p:first-of-type]:!text-bs-blush-2 [&_p]:!text-white/75 [&_svg]:!text-bs-gold-soft"
                style={delay(120)}
              >
                {seo.heading}
              </div>
              {d.degreesLine && (
                <p className="cm-rise mt-5 border-l-2 border-bs-gold-soft pl-4 text-lg font-semibold text-white short:mt-3 short:text-base" style={delay(200)}>
                  {d.degreesLine}
                </p>
              )}
              {d.shortBio && (
                <p className="cm-rise mt-4 max-w-xl text-[17px] leading-relaxed text-white/75 short:mt-2.5 short:text-base" style={delay(260)}>
                  {d.shortBio}
                </p>
              )}
              <div className="cm-rise mt-8 flex flex-wrap gap-3 short:mt-5" style={delay(340)}>
                <a
                  href="#appointment"
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-bs-rose px-7 font-semibold text-white shadow-[0_18px_36px_-16px_rgb(0_0_0/0.6)] transition hover:-translate-y-0.5 hover:bg-bs-rose-2"
                >
                  <CalendarCheck aria-hidden className="size-5" /> Book a visit
                </a>
                {phone && (
                  <a href={`tel:+${phone}`} className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-white/10 px-6 font-semibold text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/20">
                    <Phone aria-hidden className="size-5" /> {formatPhone(phone)}
                  </a>
                )}
                {waHref && (
                  <a href={waHref} target="_blank" rel="noopener" aria-label="WhatsApp" className="inline-flex size-[52px] items-center justify-center rounded-full bg-[#25D366] text-white transition hover:-translate-y-0.5">
                    <MessageCircle aria-hidden className="size-6" />
                  </a>
                )}
              </div>
              {(years || clinic) && (
                <dl className="cm-rise mt-10 grid max-w-xl grid-cols-[auto_minmax(0,1fr)] gap-x-10 gap-y-4 border-t border-white/15 pt-6 short:mt-5 short:pt-3.5" style={delay(420)}>
                  {years && years > 0 && (
                    <div>
                      <dt className="font-display text-sm italic text-white/60">In practice</dt>
                      <dd className="mt-0.5 font-display text-4xl font-medium text-white">
                        <CountUp value={years} suffix="+" /> <span className="font-sans text-base font-semibold text-white/60">years</span>
                      </dd>
                    </div>
                  )}
                  {clinic && (
                    <div className="min-w-0">
                      <dt className="font-display text-sm italic text-white/60">{d.clinics.length > 1 ? `Consults at ${d.clinics.length} places` : "Consults at"}</dt>
                      <dd className="mt-2 flex items-start gap-1.5 font-semibold text-white">
                        <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-bs-gold-soft" />
                        <span>
                          {clinic.name}, {clinic.area.name}
                        </span>
                      </dd>
                    </div>
                  )}
                </dl>
              )}
            </div>

            {/* The doctor's portrait in its arch (first on phones, so it shows on the first screen) */}
            <div className="cm-rise relative order-first mx-auto w-full max-w-[190px] pb-8 sm:max-w-[230px] lg:order-none lg:max-w-[270px] short:max-w-[230px]" style={delay(160)}>
              <div aria-hidden className="absolute inset-x-6 -top-4 bottom-12 translate-x-5 rounded-t-full border border-bs-gold-soft/70" />
              <div className="bs-unveil relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[28px] bg-bs-blush shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] ring-[6px] ring-white/15">
                {d.photo ? (
                  <Image src={d.photo.url} alt={d.photo.alt} fill priority sizes="270px" className="bs-settle object-cover object-top" />
                ) : (
                  <span aria-hidden className="flex h-full items-center justify-center font-display text-[120px] font-medium italic text-bs-rose/30">
                    {initials(d.fullName)}
                  </span>
                )}
              </div>
              <Seal id="bs-seal-hero" text="SKIN · HAIR · NAILS · CARE · " className="absolute -bottom-2 -left-12 size-24 sm:-left-14 sm:size-28" />
              {d.registration.council && (
                <div className="bs-float absolute -right-14 top-[72%] flex max-w-[190px] items-center gap-2 rounded-2xl bg-white/95 px-3 py-2 sm:-right-20 text-bs-text shadow-bs-lg ring-1 ring-bs-line backdrop-blur">
                  <BadgeCheck aria-hidden className="size-5 shrink-0 text-bs-rose" />
                  <span className="text-sm leading-tight">
                    <span className="block font-bold text-bs-wine">Registered doctor</span>
                    <span className="block text-xs text-bs-muted">{d.registration.council}</span>
                  </span>
                </div>
              )}
              <Sparkle className="absolute -top-2 left-4 size-6 text-bs-gold-soft" delay={600} />
              <Sparkle className="absolute -right-4 bottom-24 hidden size-4 text-bs-blush-2 sm:block" delay={1800} />
            </div>
          </div>
        </section>

        {/* ── Ribbon of concerns ── */}
        {ribbon.length > 0 && (
          <div aria-hidden className="bs-ribbon relative overflow-hidden bg-bs-wine py-5 text-white">
            <div className="bs-marquee flex w-max items-center">
              {[0, 1].map((k) => (
                <div key={k} className="flex shrink-0 items-center">
                  {ribbon.map((r) => (
                    <span key={`${k}-${r}`} className="flex items-center gap-6 pr-6 font-display text-[22px] font-medium italic sm:text-[26px]">
                      {r}
                      <Sparkle className="size-3.5 text-bs-gold-soft" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── About ── */}
        {shown("about") && (
        <Section id="about" className="bg-white">
          <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
            <div className="cm-reveal cm-left relative mx-auto w-full max-w-[460px] pb-16 pr-10 sm:pr-16 lg:sticky lg:top-24 short:max-w-[420px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] bg-bs-blush shadow-bs-lg">
                {d.photo ? (
                  <Image src={d.photo.url} alt={d.photo.alt} fill sizes="(min-width: 1024px) 400px, 80vw" className="object-cover object-top" />
                ) : (
                  <span aria-hidden className="flex h-full items-center justify-center font-display text-8xl font-medium italic text-bs-rose/25">
                    {initials(d.fullName)}
                  </span>
                )}
              </div>
              <div className="absolute bottom-0 right-0 aspect-square w-[52%] overflow-hidden rounded-full shadow-bs-lg ring-[8px] ring-white">
                <Image src={photos.feature.src} alt={photos.feature.alt} fill sizes="240px" className="object-cover" />
              </div>
              {/* On the bottom corner, clear of the face */}
              {years && years > 0 && (
                <div className="absolute bottom-5 left-0 rounded-2xl bg-bs-wine px-4 py-3 text-white shadow-bs-lg sm:-left-3 sm:px-5">
                  <p className="font-display text-3xl font-medium leading-none">{years}+</p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-bs-gold-soft">years in practice</p>
                </div>
              )}
            </div>
            <div className="min-w-0">
              <Heading id="about" eyebrow="About" title="Meet" accent={drFirst} />
              <div className="cm-reveal mt-7 border-l-2 border-bs-rose pl-5 font-display text-[22px] font-medium italic leading-snug text-bs-wine sm:text-[25px]">{seo.intro}</div>
              {d.fullBioHtml && (
                <div
                  className="cm-reveal prose-bio mt-6 text-[17px] leading-[1.8] text-bs-text/85 [&_li]:relative [&_li]:pl-6 [&_li]:font-semibold [&_li]:text-bs-wine [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.7em] [&_li]:before:h-px [&_li]:before:w-3.5 [&_li]:before:bg-bs-gold [&_li]:before:content-[''] [&_ul]:mt-5 [&_ul]:grid [&_ul]:!list-none [&_ul]:gap-x-6 [&_ul]:gap-y-2 [&_ul]:!pl-0 sm:[&_ul]:grid-cols-2"
                  dangerouslySetInnerHTML={{ __html: d.fullBioHtml }}
                />
              )}
              {facts.length > 0 && (
                <dl className="cm-reveal mt-8 grid gap-x-8 border-t border-bs-line sm:grid-cols-2">
                  {facts.map((f) => (
                    <div key={f.label} className="border-b border-bs-line py-4">
                      <dt className="font-display text-sm italic text-bs-rose">{f.label}</dt>
                      <dd className="mt-1 break-words font-semibold text-bs-wine">
                        {f.value}
                        {f.more && <span className="block text-sm font-normal text-bs-muted">{f.more}</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="cm-reveal mt-8 flex flex-wrap gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-bs-wine px-6 font-semibold text-white transition hover:bg-bs-rose">
                  Book a visit <ArrowRight aria-hidden className="size-4" />
                </a>
                <a href={cardHref} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-bs-wine ring-1 ring-bs-line transition hover:ring-bs-rose/50">
                  <IdCard aria-hidden className="size-5" /> Digital visiting card
                </a>
              </div>
            </div>
          </div>
        </Section>
        )}

        {/* ── Concerns (conditions), with a filter ── */}
        {shown("concerns") && d.conditionsTreated.length > 0 && (
          <Section id="concerns" className="bg-bs-blush/45">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)] lg:gap-16">
              <div>
                <Heading id="concerns" eyebrow="Concerns" title="Common" accent="concerns" lead="Conditions seen at the clinic. Pick skin, hair or nails to narrow the list, or ask the clinic if yours is not here." />
                <div className="cm-reveal relative mx-auto mt-10 hidden aspect-[3/4] max-w-[300px] overflow-hidden rounded-full shadow-bs-lg ring-[6px] ring-white lg:block">
                  <Image src={photos.side.src} alt={photos.side.alt} fill sizes="300px" className="object-cover" />
                </div>
              </div>
              <div className="cm-reveal self-start rounded-[32px] bg-white p-6 shadow-bs ring-1 ring-bs-line sm:p-9">
                <ConcernIndex conditions={d.conditionsTreated} />
              </div>
            </div>
          </Section>
        )}

        {/* ── Treatments ── */}
        {shown("treatments") && services.length > 0 && (
          <Section id="treatments">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="treatments" eyebrow="Treatments" title="Care for skin," accent="hair and nails" />
              <p className="cm-reveal max-w-sm text-[17px] leading-relaxed text-bs-muted">What each treatment involves. Your plan is decided with you at the visit, after an examination.</p>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <figure className="cm-reveal relative hidden min-h-[420px] overflow-hidden rounded-[28px] shadow-bs-lg lg:row-span-2 lg:block">
                <Image src={photos.band.src} alt={photos.band.alt} fill sizes="380px" className="object-cover" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-bs-wine/90 via-bs-wine/50 to-transparent p-6 pt-20 font-display text-xl font-medium italic leading-snug text-white">
                  Every routine is written down, so you know what to do at home.
                </figcaption>
              </figure>
              {services.map((s, i) => {
                const Icon = ICONS[s.icon] ?? Sparkles;
                return (
                  <article
                    key={s.name}
                    className="cm-reveal group relative overflow-hidden rounded-[28px] bg-white p-6 shadow-bs ring-1 ring-bs-line transition duration-500 hover:-translate-y-1 hover:bg-bs-wine hover:shadow-bs-lg"
                    style={delay((i % 3) * 80)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex size-11 items-center justify-center rounded-full bg-bs-blush text-bs-rose transition group-hover:bg-white/10 group-hover:text-bs-gold-soft">
                        <Icon aria-hidden className="size-5" />
                      </span>
                      <span className="font-display text-2xl font-medium italic tabular-nums text-bs-gold transition group-hover:text-bs-gold-soft">{String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <h3 className="mt-5 font-display text-[22px] font-medium leading-snug text-bs-wine transition group-hover:text-white">{s.name}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-bs-muted transition group-hover:text-white/75">{s.text}</p>
                  </article>
                );
              })}
            </div>
          </Section>
        )}

        {/* ── Your visit ── */}
        <section aria-labelledby="visit-title" className="relative isolate overflow-hidden bg-bs-wine px-4 py-20 text-white sm:px-6 lg:py-28">
          <div aria-hidden className="absolute -left-40 -top-40 -z-10 size-[520px] rounded-full bg-bs-wine-2 blur-3xl" />
          <div aria-hidden className="absolute -bottom-48 -right-32 -z-10 size-[460px] rounded-full bg-bs-rose/25 blur-3xl" />
          <Sparkle className="absolute left-[8%] top-16 size-6 text-bs-gold-soft/70" delay={400} />
          <Sparkle className="absolute right-[10%] top-28 size-4 text-bs-blush-2/70" delay={1600} />
          <Sparkle className="absolute bottom-14 right-[22%] size-5 text-bs-gold-soft/60" delay={2600} />
          <div className="mx-auto max-w-[1180px]">
            <Heading id="visit" eyebrow="Your visit" title="What to expect at" accent="the clinic" center light />
            <ol className="cm-reveal relative mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
              <span aria-hidden className="bs-thread absolute left-[16.7%] right-[16.7%] top-9 hidden border-t border-dashed border-bs-gold/70 md:block" />
              {steps.map((st, i) => (
                <li key={st.t} className="relative text-center">
                  <span className="relative mx-auto flex size-[72px] items-center justify-center rounded-full bg-bs-wine font-display text-[34px] font-medium italic text-bs-gold-soft ring-1 ring-bs-gold/70">
                    {i + 1}
                    <span aria-hidden className="absolute -inset-2 rounded-full ring-1 ring-white/10" />
                  </span>
                  <h3 className="mt-6 font-display text-2xl font-medium">{st.t}</h3>
                  <p className="mx-auto mt-2 max-w-xs leading-relaxed text-white/70">{st.s}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Credentials: a framed certificate ── */}
        {shown("credentials") && hasCredentials && (
          <Section id="credentials">
            <div className="cm-reveal relative rounded-[36px] bg-white p-3 shadow-bs-lg sm:p-4">
              <div className="rounded-[28px] border border-bs-gold/60 px-6 py-10 outline outline-1 outline-offset-[6px] outline-bs-gold/30 sm:px-12 sm:py-14">
                <Heading
                  id="credentials"
                  eyebrow="Credentials"
                  title="Training and"
                  accent="recognition"
                  center
                  lead={d.registration.council ? `Registered with the ${d.registration.council}${d.registration.year ? ` since ${d.registration.year}` : ""}.` : undefined}
                />
                {d.qualifications.length > 0 && (
                  <ol className="mx-auto mt-10 max-w-3xl divide-y divide-bs-line border-y border-bs-line">
                    {d.qualifications.map((q, i) => (
                      <li key={`${q.degree}-${i}`} className="grid gap-1 py-5 sm:grid-cols-[90px_minmax(0,1fr)] sm:gap-6">
                        <span className="font-display text-xl font-medium italic tabular-nums text-bs-gold">{q.year ?? ""}</span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-2 font-display text-2xl font-medium text-bs-wine">
                            <GraduationCap aria-hidden className="size-5 shrink-0 text-bs-rose" />
                            {q.degree}
                            {q.specialization && !q.degree.includes(q.specialization) && <span className="text-lg italic text-bs-rose">· {q.specialization}</span>}
                          </span>
                          <span className="mt-1 block text-sm text-bs-muted">{q.institute}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
                {(d.awards.length > 0 || d.memberships.length > 0 || d.publications.length > 0) && (
                  <div className="mx-auto mt-10 grid max-w-4xl gap-10 md:grid-cols-2">
                    {d.awards.length > 0 && (
                      <div>
                        <p className="flex items-center gap-2 font-display text-lg italic text-bs-rose">
                          <Award aria-hidden className="size-5 text-bs-gold" /> Awards
                        </p>
                        <ul className="mt-4 space-y-4">
                          {d.awards.map((a) => (
                            <li key={`${a.title}-${a.year}`} className="flex items-start gap-4">
                              {a.photo ? (
                                <a href={a.photo.url} target="_blank" rel="noopener" className="relative block size-16 shrink-0 overflow-hidden rounded-2xl ring-1 ring-bs-line">
                                  <Image src={a.photo.url} alt={a.photo.alt} fill sizes="64px" className="object-cover transition duration-500 hover:scale-110" />
                                </a>
                              ) : (
                                <span className="mt-0.5 rounded-full bg-bs-blush px-2.5 py-0.5 text-xs font-bold tabular-nums text-bs-wine">{a.year}</span>
                              )}
                              <span className="min-w-0">
                                {a.photo && <span className="mb-1 inline-block rounded-full bg-bs-blush px-2.5 py-0.5 text-xs font-bold tabular-nums text-bs-wine">{a.year}</span>}
                                <span className="block break-words font-semibold text-bs-wine">{a.title}</span>
                                <span className="block break-words text-sm text-bs-muted">{a.awardingBody}</span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {(d.memberships.length > 0 || d.publications.length > 0) && (
                      <div>
                        <p className="flex items-center gap-2 font-display text-lg italic text-bs-rose">
                          <Users aria-hidden className="size-5 text-bs-gold" /> Memberships
                        </p>
                        <ul className="mt-4 space-y-4">
                          {d.memberships.map((m) => (
                            <li key={m.name}>
                              <span className="block font-semibold text-bs-wine">{m.name}</span>
                              {m.since && <span className="block text-sm text-bs-muted">Member since {m.since}</span>}
                            </li>
                          ))}
                          {d.publications.map((p) => (
                            <li key={p.title}>
                              {p.url ? (
                                <a href={p.url} target="_blank" rel="noopener" className="font-semibold text-bs-wine underline-offset-4 hover:underline">
                                  {p.title}
                                </a>
                              ) : (
                                <span className="font-semibold text-bs-wine">{p.title}</span>
                              )}
                              <span className="block text-sm text-bs-muted">{[p.journal, p.year].filter(Boolean).join(", ")}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <Sparkle className="absolute -right-2 -top-2 size-7 text-bs-gold" delay={900} />
            </div>
          </Section>
        )}

        {/* ── Clinics ── */}
        {d.clinics.length > 0 && (
          <Section id="clinics" className="bg-bs-blush/45">
            <Heading
              id="clinics"
              eyebrow="Clinics"
              title="Where and when to"
              accent="visit"
              lead={mainClinics.length > 1 ? `${drFirst} consults at ${mainClinics.length} clinics. Pick one to see its address and week.` : "The clinic's address and the week's timings, with today marked."}
            />
            <div className="cm-reveal mt-10">
              <ClinicTabs clinics={mainClinics} />
            </div>
            <VisitingHospitals hospitals={visiting} />
          </Section>
        )}

        {/* ── Appointment ── */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
            <div className="min-w-0">
              <Heading id="appointment" eyebrow="Appointments" title="Book a" accent="visit" lead="Send a request and the clinic will call you back to confirm a time." />
              {clinic && (
                <div className="cm-reveal relative mt-8 overflow-hidden rounded-[28px] bg-bs-wine p-6 text-white shadow-bs">
                  <Sparkle className="absolute right-5 top-5 size-5 text-bs-gold-soft" />
                  <p className="font-display text-sm italic text-bs-gold-soft">{d.clinics.length > 1 ? "Main clinic" : "Clinic"}</p>
                  <p className="mt-1 pr-8 font-display text-2xl font-medium">{clinic.name}</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">{clinic.fullAddress}</p>
                  {openDaysSummary(clinic.timings) && <p className="mt-3 text-sm leading-relaxed text-white/85">{openDaysSummary(clinic.timings).replace(/ \| /g, " · ")}</p>}
                  <a href={clinic.directionsUrl} target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-bs-gold-soft hover:text-white">
                    Directions <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                </div>
              )}
              <ul className="cm-reveal mt-6 space-y-2.5 text-sm">
                {phone && (
                  <li>
                    <a href={`tel:+${phone}`} className="flex items-center gap-3 rounded-2xl bg-white px-5 py-3.5 ring-1 ring-bs-line transition hover:ring-bs-rose/50">
                      <Phone aria-hidden className="size-4 text-bs-rose" /> <span className="font-semibold text-bs-wine">{formatPhone(phone)}</span>
                    </a>
                  </li>
                )}
                {waHref && (
                  <li>
                    <a href={waHref} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-2xl bg-white px-5 py-3.5 ring-1 ring-bs-line transition hover:ring-bs-rose/50">
                      <MessageCircle aria-hidden className="size-4 text-[#16a34a]" /> <span className="font-semibold text-bs-wine">WhatsApp the clinic</span>
                    </a>
                  </li>
                )}
                {d.email && (
                  <li>
                    <a href={`mailto:${d.email}`} className="flex items-center gap-3 rounded-2xl bg-white px-5 py-3.5 ring-1 ring-bs-line transition hover:ring-bs-rose/50">
                      <Mail aria-hidden className="size-4 shrink-0 text-bs-rose" /> <span className="truncate font-semibold text-bs-wine">{d.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal relative rounded-[32px] bg-white p-6 shadow-bs-lg ring-1 ring-bs-line sm:p-10">
              <div aria-hidden className="absolute -right-3 -top-3 size-16 rounded-full bg-bs-blush" />
              <h3 className="relative font-display text-3xl font-medium text-bs-wine">Request an appointment</h3>
              <p className="relative mb-7 mt-1 text-sm text-bs-muted">Fields marked * are needed. The clinic replies during clinic hours.</p>
              <AppointmentForm doctorId={d.id} doctorName={d.fullName} clinics={formClinics} />
            </div>
          </div>
        </section>

        {/* ── Beyond medicine ── */}
        {shown("beyond") && ((d.interests.length > 0 || d.interestsPhoto || story)) && (
          <Section id="beyond" className="bg-white">
            <div className={cn("grid gap-14", d.interestsPhoto && "lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16")}>
              {d.interestsPhoto && (
                <figure className="cm-reveal cm-left relative mx-auto w-full max-w-[420px] lg:sticky lg:top-28 lg:self-start">
                  <div className="relative -rotate-2 rounded-[6px] bg-white p-3 pb-14 shadow-bs-lg ring-1 ring-bs-line transition duration-700 hover:rotate-0">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[3px]">
                      <Image src={d.interestsPhoto.url} alt={d.interestsPhoto.alt} fill sizes="(min-width: 1024px) 400px, 90vw" className="object-cover" />
                    </div>
                    {d.interestsPhoto.caption && <figcaption className="absolute inset-x-3 bottom-4 text-center font-display text-lg italic text-bs-muted">{d.interestsPhoto.caption}</figcaption>}
                  </div>
                  <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 rotate-2 bg-bs-blush-2/80" />
                </figure>
              )}
              <div className="min-w-0">
                <Heading id="beyond" eyebrow="Beyond medicine" title={story?.title ?? "Away from the clinic"} long={(story?.title.length ?? 0) > 40} lead={`What keeps ${drFirst} going outside clinic hours.`} />
                {d.interests.length > 0 && (
                  <ul className="cm-reveal mt-6 flex flex-wrap gap-2">
                    {d.interests.map((it) => (
                      <li key={it} className="inline-flex items-center gap-2 rounded-full bg-bs-blush px-4 py-2 text-sm font-semibold text-bs-wine">
                        <Sparkle className="size-3 text-bs-gold" /> {it}
                      </li>
                    ))}
                  </ul>
                )}
                {story && (
                  <article aria-label={story.title} className="cm-reveal mt-8">
                    <StoryBody
                      blocks={story.blocks}
                      className="text-[17px] leading-[1.85] text-bs-text/85 [&>*+*]:mt-5 [&>h4:first-child]:!mt-0"
                      first="first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-display first-letter:text-[64px] first-letter:font-medium first-letter:italic first-letter:leading-[0.8] first-letter:text-bs-rose"
                      heading="font-display text-bs-wine"
                      bold="font-bold text-bs-wine"
                      marker="marker:text-bs-gold"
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
            <Heading id="gallery" eyebrow="Photos" title="Gallery" />
            <div className="cm-reveal mt-10">
              <Gallery images={d.gallery} />
            </div>
          </Section>
        )}

        {/* ── FAQ ── */}
        {shown("faq") && faq.length > 0 && (
          <Section id="faq">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <Heading id="faq" eyebrow="Questions" title="Before your" accent="visit" lead="Not answered here? Call or message the clinic." />
                {phone && (
                  <a href={`tel:+${phone}`} className="cm-reveal mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-bs-wine px-6 font-semibold text-white transition hover:bg-bs-rose">
                    <Phone aria-hidden className="size-4" /> {formatPhone(phone)}
                  </a>
                )}
              </div>
              <div className="divide-y divide-bs-line border-y border-bs-line">
                {faq.map((f, i) => (
                  <details key={f.q} className="bs-reader cm-reveal group [&_summary::-webkit-details-marker]:hidden" open={i === 0} style={delay((i % 3) * 60)}>
                    <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-[20px] font-medium text-bs-wine">
                      {f.q}
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full ring-1 ring-bs-line transition group-open:rotate-45 group-open:bg-bs-rose group-open:text-white group-open:ring-0">
                        <Plus aria-hidden className="size-4" strokeWidth={2.2} />
                      </span>
                    </summary>
                    <div className="pb-6 pr-12 leading-relaxed text-bs-muted">{f.a}</div>
                  </details>
                ))}
              </div>
            </div>
          </Section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative overflow-hidden bg-bs-wine px-4 text-white sm:px-6">
        <div className="relative mx-auto max-w-[1180px] pt-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-2xl font-display text-[34px] font-medium leading-tight sm:text-[48px]">
              Skin, hair or nails on your mind? <em className="italic text-bs-blush-2">Book a visit.</em>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-bs-rose px-6 font-semibold text-white transition hover:-translate-y-0.5">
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
                <Monogram name={d.fullName} light className="size-12 text-[28px]" />
                <span>
                  <span className="block font-display text-xl">{d.fullName}</span>
                  {d.primarySpecialty && <span className="block text-sm italic text-bs-gold-soft">{d.primarySpecialty.name}</span>}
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
              <p className="font-display text-sm italic text-bs-gold-soft">Explore</p>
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
                <p className="font-display text-sm italic text-bs-gold-soft">Clinic hours · {clinic.name}</p>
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
              <p className="font-display text-sm italic text-bs-gold-soft">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {phone && (
                  <li className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-bs-gold-soft" />
                    <a href={`tel:+${phone}`} className="hover:text-white">
                      {formatPhone(phone)}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-bs-gold-soft" />
                    <a href={`mailto:${d.email}`} className="break-all hover:text-white">
                      {d.email}
                    </a>
                  </li>
                )}
                {clinic && (
                  <li className="flex gap-2.5">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-bs-gold-soft" />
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
        {/* The doctor's initials, large and faint, along the foot */}
        <p aria-hidden className="pointer-events-none absolute -bottom-10 right-4 select-none font-display text-[180px] font-medium italic leading-none text-white/[0.04] sm:text-[260px]">
          {initials(d.fullName)}
        </p>
      </footer>

      {waHref && (
        <a
          href={waHref}
          target="_blank"
          rel="noopener"
          aria-label={`WhatsApp ${d.fullName}'s clinic`}
          className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-bs-lg transition hover:scale-105 sm:flex"
        >
          <MessageCircle aria-hidden className="size-7" />
        </a>
      )}
    </div>
  );
}
