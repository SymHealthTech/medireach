import Image from "next/image";
import { ArrowRight, ArrowUpRight, Award, BadgeCheck, CalendarCheck, Check, Clock, FileCheck2, GraduationCap, IdCard, Mail, MapPin, MessageCircle, Phone, Pill, Plus, ShieldCheck, UserPlus, Users } from "lucide-react";
import { Gallery } from "@/components/public/Gallery";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { absUrl } from "@/lib/site";
import { DAY_SHORT, formatSlots, openDaysSummary, slotsForDay, WEEK_ORDER } from "@/lib/timings";
import { describeService } from "@/content/service-descriptions";
import { AppointmentForm } from "@/templates/portfolio/t2/AppointmentForm";
import { HealthTipsSection } from "@/templates/portfolio/t2/HealthTipsSection";
import { CountUp, RevealObserver } from "@/templates/portfolio/t2/Motion";
import { PHOTO_SETS } from "@/templates/shared/specialty-photos";
import { StoryBody } from "@/templates/shared/StoryBody";
import { withDesignPhotos } from "@/templates/design-photos";
import { splitClinics } from "@/templates/shared/clinic-split";
import { VisitingHospitals } from "@/templates/shared/VisitingHospitals";
import {
  ASHTAVIDHA,
  AYURVEDA_GROUP_LABEL,
  AYURVEDA_GROUP_ORDER,
  ayurvedaFaqs,
  ayurvedaGroup,
  CONDITION_AREA_LABEL,
  CONDITION_AREA_ORDER,
  conditionArea,
  CONSULT_STEPS,
  DOSHAS,
  MEDICINE_SAFETY,
  PANCHAKARMA,
  PANCHAKARMA_PHASES,
  type SafetyKey,
} from "@/templates/shared/ayurveda";
import type { PortfolioTemplateProps, PublicDoctor } from "@/templates/types";
import { ClinicTabs } from "./ClinicTabs";
import { HeroPanel } from "./HeroPanel";
import { initials, Label, Mark, Sprig } from "./Marks";
import { Nav, type NavLink } from "./Nav";
import { PrakritiCheck } from "./Prakriti";
import { SeasonNow, SixTastes } from "./Rasa";
import { TreatmentIndex } from "./TreatmentIndex";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Doctor design "Chandan" (slot t13), Ayurveda doctors' design 2. Warm and
 * earthy: sandalwood cream, olive leaf green, turmeric and clay; Fraunces
 * headings with the key word on a turmeric stroke; section labels carry the
 * Devanagari word beside the English.
 *
 * a thin olive line with the hours and phone → cream header → split hero:
 * the words on cream, and a tall panel of Ayurveda photos wiping one into
 * the next, with the portrait in a circle ringed by turning words → a strip
 * of running words → about → a prakriti self-check beside the three doshas
 * → the first consultation and the eight-fold examination → treatments as
 * an index → Panchakarma in three phases (when the doctor offers it) → what
 * patients come for → the six tastes and this season → medicines taken
 * safely, beside a tall photo → credentials as a timeline → clinics as tabs
 * with their week → appointment → beyond the clinic → health tips → gallery
 * → FAQ → footer.
 *
 * Photos: always the Ayurveda set (a category design keeps its category's
 * photos), with the doctor's own in place of any they replaced; without a
 * portrait the circle shows the initials. Every section hides itself when its
 * data is empty. Presentation only: H1, intro and JSON-LD come from the
 * shared wrapper. Shared widgets from design 2 are re-coloured by `.cd-theme`.
 *
 * NMC / NCISM: no ratings, reviews, testimonials, before/after photos,
 * cures, "no side effects", "100% natural / safe", patient counts or
 * superlatives; conditions are listed as what patients come for, and the
 * prakriti check says plainly that it is not a diagnosis.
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

const SAFETY_ICON: Record<SafetyKey, typeof Pill> = { prescribed: Pill, licensed: FileCheck2, tell: Users, care: ShieldCheck };

const RUNNING: [string, string][] = [
  ["Prakriti", "प्रकृति"],
  ["Nadi pariksha", "नाडी परीक्षा"],
  ["Panchakarma", "पंचकर्म"],
  ["Dinacharya", "दिनचर्या"],
  ["Ritucharya", "ऋतुचर्या"],
  ["Ahara", "आहार"],
  ["Abhyanga", "अभ्यंग"],
  ["Shad rasa", "षड्रस"],
];

const RING_WORDS = "AYURVEDA · PRAKRITI · AHARA · VIHARA · AUSHADHA · ";

const delay = (ms: number) => ({ ["--cm-delay" as string]: `${ms}ms` });

function Section({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28", className)}>
      <div className="relative mx-auto max-w-[1200px]">{children}</div>
    </section>
  );
}

/** Section heading: the Devanagari and English label, then a serif title whose `mark` word sits on a turmeric stroke. */
function Heading({ id, dev, tag, title, mark, after, lead, light, center, long, className }: { id: string; dev?: string; tag: string; title: string; mark?: string; after?: string; lead?: string; light?: boolean; center?: boolean; long?: boolean; className?: string }) {
  return (
    <div className={cn("cm-reveal max-w-2xl", center && "mx-auto text-center", className)}>
      <Label dev={dev} light={light} center={center}>
        {tag}
      </Label>
      <h2
        id={`${id}-title`}
        className={cn("mt-4 break-words font-display font-semibold tracking-[-0.02em]", long ? "text-[32px]/[1.12] sm:text-[42px]/[1.08]" : "text-[38px]/[1.06] sm:text-[52px]/[1.04]", light ? "text-white" : "text-cd-deep")}
      >
        {title}
        {mark && (
          <>
            {" "}
            <Mark light={light}>{mark}</Mark>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {lead && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/70" : "text-cd-muted")}>{lead}</p>}
    </div>
  );
}

/** The doctor's portrait, or their initials on leaf green. */
function Portrait({ d, sizes, priority, className, big }: { d: PublicDoctor; sizes: string; priority?: boolean; className?: string; big?: boolean }) {
  return d.photo ? (
    <Image src={d.photo.url} alt={d.photo.alt} fill priority={priority} sizes={sizes} className={cn("object-cover object-top", className)} />
  ) : (
    <span aria-hidden className={cn("flex h-full items-center justify-center bg-cd-leaf-soft font-display font-semibold text-cd-olive", big ? "text-[64px]" : "text-[32px]")}>
      {initials(d.fullName)}
    </span>
  );
}

/** One entry of the credentials timeline. */
interface Milestone {
  key: string;
  year?: number;
  kind: "study" | "register" | "member" | "award";
  title: string;
  sub?: string;
  detail?: string;
}
const MILESTONE_ICON = { study: GraduationCap, register: BadgeCheck, member: Users, award: Award } as const;
const MILESTONE_LABEL = { study: "Qualification", register: "Registration", member: "Member", award: "Award" } as const;

export default function ChandanPortfolio({ doctor: d, seo }: PortfolioTemplateProps) {
  const photos = withDesignPhotos(PHOTO_SETS.ayurveda, d.designPhotos);
  const { main: mainClinics, visiting } = splitClinics(d.clinics);
  const clinic = d.clinics[0];
  const phone = d.phone ?? clinic?.phone;
  const cardHref = d.cardUrl ?? `${d.url}/card`;
  const firstName = d.fullName.replace(/^Dr\.?\s+/i, "").split(/\s+/)[0];
  const drFirst = firstName ? `Dr. ${firstName}` : d.fullName;
  const years = d.practiceSinceYear ? new Date().getFullYear() - d.practiceSinceYear : undefined;
  const tips = d.healthTips ?? [];
  const story = d.interestsStory;
  const waHref = d.whatsapp ? `https://wa.me/${d.whatsapp}?text=${encodeURIComponent(`Hello ${d.fullName}, I would like to book a consultation.`)}` : undefined;
  const faq = ayurvedaFaqs(d);
  const formClinics = d.clinics.map((c) => ({ id: c.id, name: c.name, area: c.area.name }));
  const specialties = [d.primarySpecialty, ...d.secondarySpecialties].filter(Boolean).map((s) => s!.name);
  const label = d.primarySpecialty?.name ?? "Ayurveda physician";
  const hero = photos.hero.slice(0, 4);
  const hours = clinic ? openDaysSummary(clinic.timings).replace(/ \| /g, " · ") : "";

  // Treatments grouped by kind, consultations first; conditions grouped by area.
  const groups = AYURVEDA_GROUP_ORDER.map((g) => ({
    key: g,
    label: AYURVEDA_GROUP_LABEL[g],
    items: d.services.filter((s) => ayurvedaGroup(s.name) === g).map((s) => ({ name: s.name, text: describeService(s.name, s.description).text })),
  })).filter((g) => g.items.length);
  const panchakarma = groups.some((g) => g.key === "panchakarma");
  const areas = CONDITION_AREA_ORDER.map((a) => ({ area: a, items: d.conditionsTreated.filter((c) => conditionArea(c) === a) })).filter((a) => a.items.length);

  const milestones: Milestone[] = [
    ...d.qualifications.map((q, i) => ({
      key: `q${i}`,
      year: q.year,
      kind: "study" as const,
      title: q.degree,
      sub: q.specialization && !q.degree.includes(q.specialization) ? q.specialization : undefined,
      detail: q.institute,
    })),
    ...(d.registration.council
      ? [
          {
            key: "reg",
            year: d.registration.year,
            kind: "register" as const,
            title: d.registration.council,
            detail: [d.registration.number && `Registration no. ${d.registration.number}`, d.registration.nmrId && `NMR ID ${d.registration.nmrId}`].filter(Boolean).join(" · ") || undefined,
          },
        ]
      : []),
    ...d.memberships.map((m, i) => ({ key: `m${i}`, year: m.since, kind: "member" as const, title: m.name })),
    ...d.awards.map((a, i) => ({ key: `a${i}`, year: a.year, kind: "award" as const, title: a.title, detail: a.awardingBody })),
  ].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
  const hasCredentials = milestones.length > 0 || d.publications.length > 0;

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(d.hiddenSections);
  const nav: NavLink[] = visibleLinks(d.hiddenSections, [
    { label: "About", href: "#about" },
    { label: "Prakriti", href: "#prakriti" },
    ...(groups.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    { label: "Food", href: "#food" },
    ...(d.clinics.length ? [{ label: "Clinics", href: "#clinics" }] : []),
    { label: "Visiting card", href: cardHref },
    { label: "Contact", href: "#appointment" },
  ]);

  return (
    <div id="cd-top" className="cd-theme overflow-x-clip bg-cd-sand font-sans text-cd-text">
      <RevealObserver rootId="cd-top" />
      <Nav name={d.fullName} label={label} links={nav} phone={phone} note={clinic ? [clinic.name, hours].filter(Boolean).join(" · ") : undefined} />

      <main>
        {/* ── Hero: the words on cream, a tall panel of Ayurveda photos, the portrait in a ringed circle ── */}
        <section id="top" aria-label="Introduction" className="relative overflow-hidden px-4 pb-16 pt-10 sm:px-6 lg:pb-24 lg:pt-14">
          <Sprig className="cd-sway pointer-events-none absolute -left-16 top-24 size-56 text-cd-leaf/[0.12]" />
          <div className="relative mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
            <div className="min-w-0">
              <Label dev="आयुर्वेद" className="cm-rise">
                {[label, clinic?.area.name].filter(Boolean).join(" · ")}
              </Label>
              <div
                className="cm-rise mt-5 [&_h1]:!font-display [&_h1]:!text-[44px] [&_h1]:!font-semibold [&_h1]:!leading-[1.02] [&_h1]:!tracking-[-0.025em] [&_h1]:!text-cd-deep sm:[&_h1]:!text-[60px] xl:[&_h1]:!text-[72px] [&_p:first-of-type]:!mt-4 [&_p:first-of-type]:!text-[18px] [&_p:first-of-type]:!font-semibold [&_p:first-of-type]:!text-cd-clay [&_p]:!text-cd-muted [&_svg]:!text-cd-clay"
                style={delay(100)}
              >
                {seo.heading}
              </div>
              {d.degreesLine && (
                <p className="cm-rise mt-5 inline-flex rounded-full bg-cd-leaf-soft px-4 py-1.5 text-[15px] font-bold text-cd-olive" style={delay(180)}>
                  {d.degreesLine}
                </p>
              )}
              {d.shortBio && (
                <p className="cm-rise mt-5 max-w-xl text-[17px] leading-relaxed text-cd-text/80" style={delay(240)}>
                  {d.shortBio}
                </p>
              )}
              <div className="cm-rise mt-8 flex flex-wrap gap-3" style={delay(320)}>
                <a href="#appointment" className="group inline-flex min-h-[56px] items-center gap-2 rounded-full bg-cd-deep pl-6 pr-2 font-bold text-white shadow-cd-lg transition hover:bg-cd-olive">
                  <CalendarCheck aria-hidden className="size-5 text-cd-turmeric-2" /> Book a consultation
                  <span className="ml-2 flex size-10 items-center justify-center rounded-full bg-cd-turmeric text-cd-deep transition group-hover:translate-x-0.5">
                    <ArrowRight aria-hidden className="size-4" />
                  </span>
                </a>
                {phone && (
                  <a href={`tel:+${phone}`} className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-cd-paper px-6 font-semibold text-cd-deep ring-1 ring-cd-line transition hover:ring-cd-olive">
                    <Phone aria-hidden className="size-5 text-cd-clay" /> {formatPhone(phone)}
                  </a>
                )}
                {waHref && (
                  <a href={waHref} target="_blank" rel="noopener" aria-label="WhatsApp" className="inline-flex size-[56px] items-center justify-center rounded-full bg-[#25D366] text-white transition hover:-translate-y-0.5">
                    <MessageCircle aria-hidden className="size-6" />
                  </a>
                )}
              </div>
              {(years || d.languages.length > 0 || d.registration.council) && (
                <dl className="cm-rise mt-10 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 border-t border-cd-line pt-6 sm:grid-cols-3" style={delay(420)}>
                  {years && years > 0 ? (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-cd-muted">In practice</dt>
                      <dd className="mt-1 font-display text-[26px] font-semibold leading-none text-cd-deep">
                        <CountUp value={years} suffix="+" /> <span className="text-[15px] font-medium text-cd-muted">years</span>
                      </dd>
                    </div>
                  ) : null}
                  {d.languages.length > 0 && (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-cd-muted">Speaks</dt>
                      <dd className="mt-1 text-[15px] font-semibold leading-snug text-cd-deep">{d.languages.slice(0, 3).join(", ")}</dd>
                    </div>
                  )}
                  {d.registration.council && (
                    <div className="col-span-2 sm:col-span-1">
                      <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-cd-muted">
                        <BadgeCheck aria-hidden className="size-3.5 text-cd-olive" /> Registered with
                      </dt>
                      <dd className="mt-1 text-[15px] font-semibold leading-snug text-cd-deep">{d.registration.council}</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>

            {/* The photo panel, with the portrait circle over its corner */}
            <div className="relative min-w-0 lg:pl-10">
              <HeroPanel slides={hero} className="h-[440px] sm:h-[560px] lg:h-[620px]" />
              <div className="absolute -bottom-8 left-3 size-[168px] sm:left-6 sm:size-[208px] lg:-left-6 lg:bottom-10 lg:size-[232px]">
                <svg viewBox="0 0 200 200" aria-hidden className="cd-spin absolute inset-0 size-full text-cd-olive">
                  <defs>
                    <path id="cd-ring" d="M100 100 m-88 0 a88 88 0 1 1 176 0 a88 88 0 1 1 -176 0" />
                  </defs>
                  <circle cx="100" cy="100" r="99" fill="#fffaf2" />
                  <text className="text-[12px] font-bold" fill="currentColor">
                    <textPath href="#cd-ring" textLength={548} lengthAdjust="spacing">
                      {RING_WORDS}
                    </textPath>
                  </text>
                </svg>
                <div className="cd-open absolute inset-[15%] overflow-hidden rounded-full bg-cd-leaf-soft ring-4 ring-cd-turmeric">
                  <Portrait d={d} sizes="(min-width: 1024px) 160px, 140px" priority big />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Running words ── */}
        <div aria-hidden className="cd-marquee-wrap overflow-hidden bg-cd-deep py-5 text-white">
          <div className="cd-marquee flex w-max">
            {[0, 1].map((k) => (
              <ul key={k} className="flex shrink-0 items-center">
                {RUNNING.map(([en, dev]) => (
                  <li key={en} className="flex items-center gap-4 px-6">
                    <span className="font-display text-[24px] font-medium">{en}</span>
                    <span lang="hi" className="text-[20px] text-cd-turmeric-2">
                      {dev}
                    </span>
                    <Sprig className="ml-6 size-5 text-cd-leaf" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* ── About ── */}
        {shown("about") && (
        <Section id="about" className="bg-cd-paper">
          <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-20">
            <div className="min-w-0">
              <Heading id="about" dev="परिचय" tag="About" title="Meet" mark={drFirst} className="!max-w-none" />
              <div className="mt-7 border-l-4 border-cd-turmeric pl-6 font-display text-[22px] font-medium leading-snug text-cd-deep sm:text-[25px]">{seo.intro}</div>
              {d.fullBioHtml && (
                <div
                  className="prose-bio mt-6 text-[17px] leading-[1.85] text-cd-text/80 [&_li]:flex [&_li]:items-center [&_li]:gap-2.5 [&_li]:rounded-full [&_li]:bg-cd-leaf-soft [&_li]:px-4 [&_li]:py-2 [&_li]:text-[15px] [&_li]:font-semibold [&_li]:text-cd-deep [&_li]:before:size-1.5 [&_li]:before:shrink-0 [&_li]:before:rounded-full [&_li]:before:bg-cd-clay [&_li]:before:content-[''] [&_ul]:mt-6 [&_ul]:flex [&_ul]:!list-none [&_ul]:flex-wrap [&_ul]:gap-2 [&_ul]:!pl-0"
                  dangerouslySetInnerHTML={{ __html: d.fullBioHtml }}
                />
              )}
              {(specialties.length > 0 || d.degreesLine) && (
                <dl className="mt-8 grid gap-5 rounded-[24px] bg-cd-sand p-6 sm:grid-cols-2">
                  {specialties.length > 0 && (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-cd-turmeric-ink">Practice</dt>
                      <dd className="mt-1 font-semibold text-cd-deep">{[d.systemLabel, ...specialties].filter(Boolean).join(" · ")}</dd>
                    </div>
                  )}
                  {d.degreesLine && (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-cd-turmeric-ink">Qualifications</dt>
                      <dd className="mt-1 font-semibold text-cd-deep">{d.degreesLine}</dd>
                    </div>
                  )}
                </dl>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cd-olive px-6 font-bold text-white transition hover:bg-cd-deep">
                  Book a consultation <ArrowRight aria-hidden className="size-4 text-cd-turmeric-2" />
                </a>
                <a href={cardHref} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-cd-deep ring-1 ring-cd-line transition hover:ring-cd-olive">
                  <IdCard aria-hidden className="size-5 text-cd-clay" /> Digital visiting card
                </a>
              </div>
            </div>
            <div className="cm-reveal relative mx-auto w-full max-w-[440px]">
              <span aria-hidden className="absolute -right-4 -top-4 h-full w-full rounded-[40px] bg-cd-turmeric-soft" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-[40px] bg-cd-leaf-soft shadow-cd-lg">
                <Image src={photos.feature.src} alt={photos.feature.alt} fill sizes="(min-width: 1024px) 440px, 90vw" className="object-cover" />
              </div>
              {d.practiceSinceYear && (
                <div className="absolute -bottom-6 -left-3 flex size-32 flex-col items-center justify-center rounded-full bg-cd-clay text-center text-white shadow-cd-lg sm:-left-8 sm:size-36">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/75">Since</span>
                  <span className="font-display text-[34px] font-semibold leading-none">{d.practiceSinceYear}</span>
                </div>
              )}
            </div>
          </div>
        </Section>
        )}

        {/* ── Prakriti: the three doshas and a self-check ── */}
        {shown("prakriti") && (
        <Section id="prakriti">
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
            <div className="min-w-0">
              <Heading
                id="prakriti"
                dev="प्रकृति"
                tag="Your constitution"
                title="What is your"
                mark="prakriti?"
                lead="Ayurveda reads each person through three doshas, present in everyone in their own balance. Try the short check for a rough idea of yours; it is assessed properly at the consultation."
              />
              <ul className="mt-8 space-y-3">
                {DOSHAS.map((x, i) => (
                  <li key={x.key} className="cm-reveal flex items-start gap-4 rounded-[22px] bg-cd-paper p-4 ring-1 ring-cd-line" style={delay(i * 80)}>
                    <span lang="sa" aria-hidden className={cn("flex size-14 shrink-0 items-center justify-center rounded-2xl text-[22px]", i === 0 ? "bg-cd-leaf-soft text-cd-olive" : i === 1 ? "bg-cd-clay-soft text-cd-clay" : "bg-cd-olive text-white")}>
                      {x.dev}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-[21px] font-semibold text-cd-deep">
                        {x.name} <span className="text-[14px] font-normal text-cd-muted">· {x.elements}</span>
                      </span>
                      <span className="mt-0.5 block text-[15px] leading-relaxed text-cd-muted">{x.governs}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="cm-reveal min-w-0 lg:sticky lg:top-28">
              <PrakritiCheck />
            </div>
          </div>
        </Section>
        )}

        {/* ── The first consultation and the eight-fold examination ── */}
        {shown("consultation") && (
        <Section id="consultation" className="bg-cd-paper">
          <Heading id="consultation" dev="परामर्श" tag="Your first consultation" title="Unhurried, and" mark="written down" long lead="The first visit takes longer than a follow-up, and you leave with the plan on paper." />
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CONSULT_STEPS.map((s, i) => (
              <li key={s.title} className="cm-reveal relative rounded-[26px] bg-cd-sand p-6" style={delay(i * 80)}>
                <span className="flex size-11 items-center justify-center rounded-full bg-cd-deep font-display text-[18px] font-semibold text-cd-turmeric-2">{i + 1}</span>
                <p className="mt-5 font-display text-[22px] font-semibold text-cd-deep">{s.title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-cd-muted">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="cm-reveal mt-14 rounded-[32px] bg-cd-deep p-6 text-white sm:p-10">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <Label dev="अष्टविध परीक्षा" light>
                  The eight-fold examination
                </Label>
                <p className="mt-3 font-display text-[28px]/[1.15] font-semibold sm:text-[34px]">Eight things the physician looks at</p>
              </div>
              <p className="max-w-sm text-[15px] leading-relaxed text-white/65">Alongside blood pressure, weight and any modern tests that are needed.</p>
            </div>
            <ol className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-white/10 sm:grid-cols-4">
              {ASHTAVIDHA.map((x, i) => (
                <li key={x.name} className="bg-cd-deep p-5">
                  <span aria-hidden className="text-[12px] font-bold tabular-nums text-white/35">{String(i + 1).padStart(2, "0")}</span>
                  <p lang="sa" aria-hidden className="mt-2 text-[24px] leading-none text-cd-turmeric-2">
                    {x.dev}
                  </p>
                  <p className="mt-2 font-bold">
                    {x.english} <span className="font-normal text-white/50">· {x.name}</span>
                  </p>
                  <p className="mt-1 text-[14px] leading-relaxed text-white/60">{x.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Section>
        )}

        {/* ── Treatments ── */}
        {shown("treatments") && groups.length > 0 && (
          <Section id="treatments">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="treatments" dev="चिकित्सा" tag="Treatments" title="The care" mark="on offer" />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-cd-muted lg:pb-2">Consultations, Panchakarma and therapies at the clinic. Pick one to read what it involves.</p>
            </div>
            <div className="cm-reveal mt-12">
              <TreatmentIndex groups={groups} />
            </div>
          </Section>
        )}

        {/* ── Panchakarma in three phases ── */}
        {shown("panchakarma") && panchakarma && (
          <section id="panchakarma" aria-labelledby="panchakarma-title" className="relative scroll-mt-20 overflow-hidden bg-cd-deep px-4 py-20 text-white sm:px-6 lg:py-28">
            <Sprig className="pointer-events-none absolute -right-20 -top-16 size-[420px] text-white/[0.04]" />
            <div className="relative mx-auto max-w-[1200px]">
              <Heading id="panchakarma" dev="पंचकर्म" tag="Panchakarma" title="A course in" mark="three phases" light lead="Planned only after an examination, and only if it suits you. How many days each phase takes is decided for you." />
              <ol className="mt-12 grid gap-4 lg:grid-cols-3">
                {PANCHAKARMA_PHASES.map((p, i) => (
                  <li key={p.name} className="cm-reveal relative rounded-[28px] bg-white/[0.05] p-6 ring-1 ring-white/10 sm:p-8" style={delay(i * 100)}>
                    <div className="flex items-center gap-4">
                      <span className="flex size-12 items-center justify-center rounded-full bg-cd-turmeric font-display text-[20px] font-semibold text-cd-deep">{i + 1}</span>
                      <span>
                        <span className="block text-[12px] font-bold uppercase tracking-[0.16em] text-cd-turmeric-2">{p.english}</span>
                        <span className="block font-display text-[24px] font-semibold">{p.name}</span>
                      </span>
                    </div>
                    <p className="mt-4 text-[15px] leading-relaxed text-white/70">{p.text}</p>
                    <ul className="mt-5 space-y-2 border-t border-white/10 pt-5">
                      {p.steps.map((s) => (
                        <li key={s} className="flex gap-2.5 text-[15px] text-white/85">
                          <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-cd-leaf" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
              <div className="cm-reveal mt-10">
                <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-white/50">The five actions</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {PANCHAKARMA.map((p) => (
                    <li key={p.name} className="rounded-full bg-white/[0.06] px-4 py-2 text-[14px] ring-1 ring-white/10" title={p.text}>
                      <span lang="sa" aria-hidden className="mr-2 text-cd-turmeric-2">
                        {p.dev}
                      </span>
                      <span className="font-semibold">{p.name}</span>
                      <span className="text-white/55"> · {p.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* ── What patients come for ── */}
        {shown("conditions") && areas.length > 0 && (
          <Section id="conditions" className="bg-cd-paper">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-16">
              <div className="min-w-0">
                <Heading id="conditions" dev="रोग" tag="Conditions" title="What patients" mark="come for" lead="Seen at the clinic, often alongside the care of your other doctors. Bring their reports and prescriptions." />
                <div className="cm-reveal relative mt-10 hidden aspect-[4/5] overflow-hidden rounded-[999px_999px_36px_36px] shadow-cd lg:block">
                  <Image src={photos.side.src} alt={photos.side.alt} fill sizes="400px" className="object-cover" />
                </div>
              </div>
              <ul className="min-w-0 divide-y divide-cd-line border-y border-cd-line">
                {areas.map((a, i) => (
                  <li key={a.area} className="cm-reveal grid items-start gap-3 py-6 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-6" style={delay((i % 4) * 60)}>
                    <h3 className="font-display text-[22px]/[1.25] font-semibold text-cd-deep">
                      {CONDITION_AREA_LABEL[a.area]}
                      <sup className="ml-1 text-[13px] font-bold tabular-nums text-cd-clay">{a.items.length}</sup>
                    </h3>
                    <ul className="flex flex-wrap items-start gap-2 sm:pt-1">
                      {a.items.map((c) => (
                        <li key={c} className="rounded-full bg-cd-sand px-3.5 py-1.5 text-sm font-semibold text-cd-deep">
                          {c}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
          </Section>
        )}

        {/* ── Food: the six tastes, and this season ── */}
        {shown("food") && (
        <Section id="food">
          <Heading id="food" dev="आहार" tag="Food and the seasons" title="Six tastes," mark="every meal" long lead="Ayurveda suggests all six tastes at each main meal, in a balance that suits you and the season. General information; your own plan may differ." />
          <div className="cm-reveal mt-12">
            <SixTastes />
          </div>
          <div className="cm-reveal mt-12 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <SeasonNow />
            <div className="rounded-[28px] bg-cd-leaf-soft p-6 sm:p-8">
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-cd-olive">Good habits, every season</p>
              <ul className="mt-4 space-y-3 text-[16px] text-cd-text/85">
                {["Eat at regular times, and the main meal at midday", "Freshly cooked, warm food more often than not", "Sip warm water through the day", "A light, early dinner and a regular bedtime"].map((t) => (
                  <li key={t} className="flex gap-3">
                    <Check aria-hidden className="mt-1 size-4 shrink-0 text-cd-olive" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>
        )}

        {/* ── Taking medicines safely, beside a tall photo ── */}
        <Section id="safety" className="bg-cd-paper">
          <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
            <figure className="cm-reveal relative h-[320px] overflow-hidden rounded-[36px] sm:h-[440px] lg:h-[560px]">
              <Image src={photos.band.src} alt={photos.band.alt} fill sizes="(min-width: 1024px) 540px, 100vw" className="object-cover" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-cd-deep/85 via-cd-deep/20 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <Sprig className="size-7 text-cd-turmeric-2" />
                <p className="mt-3 max-w-md font-display text-[26px]/[1.15] font-medium text-white sm:text-[32px]/[1.12]">Medicines, food and routine, explained before you leave.</p>
              </figcaption>
            </figure>
            <div className="min-w-0">
              <Heading id="safety" dev="औषध" tag="Good to know" title="Taking Ayurvedic medicines" mark="safely" long />
              <ol className="mt-8 space-y-3">
                {MEDICINE_SAFETY.map((s, i) => {
                  const Icon = SAFETY_ICON[s.key];
                  return (
                    <li key={s.key} className="cm-reveal flex gap-4 rounded-[22px] bg-cd-sand p-5" style={delay(i * 70)}>
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-cd-olive text-white">
                        <Icon aria-hidden className="size-5" />
                      </span>
                      <span>
                        <span className="block font-display text-[20px] font-semibold text-cd-deep">{s.title}</span>
                        <span className="mt-1 block text-[15px] leading-relaxed text-cd-muted">{s.text}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </Section>

        {/* ── Credentials, as a timeline ── */}
        {shown("credentials") && hasCredentials && (
          <Section id="credentials">
            <Heading id="credentials" dev="शिक्षा" tag="Credentials" title="Training and" mark="registration" lead={`Where ${drFirst} studied, the council that registers the practice, and the societies ${drFirst} belongs to.`} />
            {milestones.length > 0 && (
              <ol className="relative mt-12 max-w-[900px] space-y-4 before:absolute before:bottom-4 before:left-[27px] before:top-4 before:w-px before:bg-cd-line sm:before:left-[35px]">
                {milestones.map((m, i) => {
                  const Icon = MILESTONE_ICON[m.kind];
                  return (
                    <li key={m.key} className="cm-reveal relative flex gap-4 sm:gap-6" style={delay((i % 5) * 60)}>
                      <span className={cn("relative z-[1] flex size-14 shrink-0 items-center justify-center rounded-full ring-4 ring-cd-sand sm:size-[72px]", m.kind === "register" ? "bg-cd-deep text-cd-turmeric-2" : m.kind === "award" ? "bg-cd-turmeric text-cd-deep" : "bg-cd-paper text-cd-olive ring-cd-sand")}>
                        <Icon aria-hidden className="size-6" />
                      </span>
                      <div className={cn("min-w-0 flex-1 rounded-[24px] p-5 sm:p-6", m.kind === "register" ? "bg-cd-deep text-white" : "bg-cd-paper ring-1 ring-cd-line")}>
                        <p className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-bold uppercase tracking-[0.16em]", m.kind === "register" ? "text-cd-turmeric-2" : "text-cd-turmeric-ink")}>
                          {m.year && <span className={cn("rounded-full px-2.5 py-0.5 tabular-nums", m.kind === "register" ? "bg-white/10" : "bg-cd-turmeric-soft")}>{m.kind === "member" ? `Since ${m.year}` : m.year}</span>}
                          {MILESTONE_LABEL[m.kind]}
                        </p>
                        <p className={cn("mt-2 font-display text-[22px]/[1.2] font-semibold sm:text-[25px]", m.kind === "register" ? "text-white" : "text-cd-deep")}>
                          {m.title}
                          {m.sub && <span className="font-normal italic text-cd-olive"> · {m.sub}</span>}
                        </p>
                        {m.detail && <p className={cn("mt-1 text-[15px]", m.kind === "register" ? "text-white/65" : "text-cd-muted")}>{m.detail}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
            {d.publications.length > 0 && (
              <div className="cm-reveal mt-10">
                <h3 className="text-[12px] font-bold uppercase tracking-[0.18em] text-cd-turmeric-ink">Publications</h3>
                <ul className="mt-3 divide-y divide-cd-line border-y border-cd-line">
                  {d.publications.map((p) => (
                    <li key={p.title} className="py-4">
                      {p.url ? (
                        <a href={p.url} target="_blank" rel="noopener" className="font-semibold text-cd-deep underline-offset-4 hover:underline">
                          {p.title}
                        </a>
                      ) : (
                        <span className="font-semibold text-cd-deep">{p.title}</span>
                      )}
                      <span className="block text-sm text-cd-muted">{[p.journal, p.year].filter(Boolean).join(", ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Section>
        )}

        {/* ── Clinics ── */}
        {d.clinics.length > 0 && (
          <Section id="clinics" className="bg-cd-leaf-soft/60">
            <Heading id="clinics" dev="चिकित्सालय" tag="Clinics" title="Where to" mark="find us" lead={mainClinics.length > 1 ? `${drFirst} sees patients at ${mainClinics.length} clinics, each with its own days.` : "The clinic's address and its week."} />
            <div className="cm-reveal mt-10">
              <ClinicTabs clinics={mainClinics} />
            </div>
            <VisitingHospitals hospitals={visiting} />
          </Section>
        )}

        {/* ── Appointment ── */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="cm-reveal rounded-[36px] bg-cd-paper p-6 shadow-cd-lg ring-1 ring-cd-line sm:p-10">
              <Label dev="भेंट">Appointments</Label>
              <h2 id="appointment-title" className="mt-4 font-display text-[38px]/[1.05] font-semibold text-cd-deep sm:text-[48px]/[1.04]">
                Book a <Mark>consultation</Mark>
              </h2>
              <p className="mb-7 mt-3 text-[16px] text-cd-muted">Send a request and the clinic will call you back to confirm a time. Fields marked * are needed.</p>
              <AppointmentForm doctorId={d.id} doctorName={d.fullName} clinics={formClinics} />
            </div>
            <aside className="cm-reveal flex flex-col gap-4" style={delay(80)}>
              <div className="rounded-[32px] bg-cd-deep p-6 text-white sm:p-8">
                <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-cd-turmeric-2">Bring with you</p>
                <ul className="mt-4 space-y-3 text-[15px] text-white/85">
                  {["Recent reports and prescriptions", "The medicines and supplements you take, home remedies too", "A note of what you eat on a usual day", "Come for the first visit without a heavy meal just before"].map((t) => (
                    <li key={t} className="flex gap-3">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-cd-turmeric-2" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              {clinic && (
                <div className="rounded-[32px] bg-cd-turmeric-soft p-6 sm:p-8">
                  <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-cd-turmeric-ink">{d.clinics.length > 1 ? "Main clinic" : "Clinic"}</p>
                  <p className="mt-1.5 font-display text-[22px] font-semibold text-cd-deep">{clinic.name}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-cd-text/80">{clinic.fullAddress}</p>
                  {hours && (
                    <p className="mt-3 flex gap-2 text-sm leading-relaxed text-cd-deep">
                      <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-cd-clay" />
                      {hours}
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {phone && (
                      <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cd-deep px-5 text-sm font-bold text-white transition hover:bg-cd-olive">
                        <Phone aria-hidden className="size-4 text-cd-turmeric-2" /> {formatPhone(phone)}
                      </a>
                    )}
                    {waHref && (
                      <a href={waHref} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-cd-deep transition hover:bg-cd-paper">
                        <MessageCircle aria-hidden className="size-4 text-[#1a9e4b]" /> WhatsApp
                      </a>
                    )}
                  </div>
                  {d.email && (
                    <a href={`mailto:${d.email}`} className="mt-4 flex items-center gap-2 break-all text-sm font-semibold text-cd-deep hover:underline">
                      <Mail aria-hidden className="size-4 shrink-0 text-cd-clay" /> {d.email}
                    </a>
                  )}
                </div>
              )}
            </aside>
          </div>
        </section>

        {/* ── Beyond the clinic ── */}
        {shown("beyond") && ((d.interests.length > 0 || d.interestsPhoto || story)) && (
          <Section id="beyond" className="bg-cd-paper">
            <div className={cn("grid grid-cols-[minmax(0,1fr)] items-start gap-14", d.interestsPhoto && "lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-20")}>
              <div className="min-w-0">
                <Heading id="beyond" dev="रुचि" tag="Beyond the clinic" title={story?.title ?? "Away from the clinic"} long={(story?.title.length ?? 0) > 26} lead={`What keeps ${drFirst} going outside clinic hours.`} />
                {d.interests.length > 0 && (
                  <ul className="cm-reveal mt-6 flex flex-wrap gap-2">
                    {d.interests.map((it, i) => (
                      <li key={it} className={cn("rounded-full px-4 py-2 text-sm font-semibold text-cd-deep", i % 3 === 0 ? "bg-cd-turmeric-soft" : i % 3 === 1 ? "bg-cd-leaf-soft" : "bg-cd-clay-soft")}>
                        {it}
                      </li>
                    ))}
                  </ul>
                )}
                {story && (
                  <article aria-label={story.title} className="cm-reveal mt-8">
                    <StoryBody
                      blocks={story.blocks}
                      className="text-[17px] leading-[1.85] text-cd-text/80 [&>*+*]:mt-5 [&>h4:first-child]:!mt-0"
                      first="font-display text-[21px] leading-relaxed text-cd-deep"
                      heading="font-display font-semibold text-cd-deep"
                      bold="font-bold text-cd-deep"
                      marker="marker:text-cd-clay"
                    />
                  </article>
                )}
              </div>
              {d.interestsPhoto && (
                <figure className="cm-reveal mx-auto w-full max-w-[380px] lg:sticky lg:top-28">
                  <div className="relative">
                    <span aria-hidden className="absolute -bottom-4 -left-4 h-full w-full rounded-[40px] bg-cd-leaf-soft" />
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[40px] bg-cd-leaf-soft shadow-cd-lg">
                      <Image src={d.interestsPhoto.url} alt={d.interestsPhoto.alt} fill sizes="(min-width: 1024px) 380px, 90vw" className="object-cover" />
                    </div>
                  </div>
                  {d.interestsPhoto.caption && <figcaption className="mt-7 text-center font-display text-[17px] italic text-cd-olive">{d.interestsPhoto.caption}</figcaption>}
                </figure>
              )}
            </div>
          </Section>
        )}

        {/* ── Health tips ── */}
        {tips.length > 0 && (
          <Section id="health-tips">
            <Heading id="health-tips" dev="आरोग्य" tag="Health tips" title="Good to" mark="know" lead="Short, general health information. Not a substitute for a consultation." />
            <HealthTipsSection tips={tips} />
          </Section>
        )}

        {/* ── Gallery ── */}
        {shown("gallery") && d.gallery.length > 0 && (
          <Section id="gallery" className="bg-cd-paper">
            <Heading id="gallery" dev="चित्र" tag="Photos" title="At the" mark="clinic" />
            <div className="cm-reveal mt-10">
              <Gallery images={d.gallery} />
            </div>
          </Section>
        )}

        {/* ── FAQ ── */}
        {shown("faq") && faq.length > 0 && (
          <Section id="faq">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
              <div className="min-w-0">
                <Heading id="faq" dev="प्रश्न" tag="Questions" title="Before" mark="you come" lead="Not answered here? Call or message the clinic." />
                {phone && (
                  <a href={`tel:+${phone}`} className="cm-reveal mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-cd-deep px-6 font-bold text-white transition hover:bg-cd-olive">
                    <Phone aria-hidden className="size-4 text-cd-turmeric-2" /> {formatPhone(phone)}
                  </a>
                )}
              </div>
              <div className="min-w-0 space-y-3">
                {faq.map((f, i) => (
                  <details key={f.q} className="cd-open-d cm-reveal group rounded-[22px] bg-cd-paper ring-1 ring-cd-line open:shadow-cd [&_summary::-webkit-details-marker]:hidden" open={i === 0}>
                    <summary className="flex min-h-[64px] cursor-pointer list-none items-center gap-4 px-5 py-4 text-[17px] font-bold text-cd-deep sm:px-6">
                      <span className="flex-1">{f.q}</span>
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cd-sand text-cd-olive transition group-open:rotate-45 group-open:bg-cd-turmeric group-open:text-cd-deep">
                        <Plus aria-hidden className="size-4" />
                      </span>
                    </summary>
                    <div className="px-5 pb-6 pr-14 leading-relaxed text-cd-text/80 sm:px-6">{f.a}</div>
                  </details>
                ))}
              </div>
            </div>
          </Section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative overflow-hidden bg-cd-deep px-4 text-white sm:px-6">
        <Sprig className="pointer-events-none absolute -right-16 -top-10 size-[340px] text-white/[0.04]" />
        <div className="relative mx-auto max-w-[1200px] pt-16">
          <div className="flex flex-col gap-6 rounded-[32px] bg-cd-turmeric p-7 text-cd-deep sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <p className="max-w-2xl font-display text-[32px]/[1.08] font-semibold sm:text-[44px]/[1.04]">Begin with a consultation.</p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cd-deep px-6 font-bold text-white transition hover:bg-cd-olive">
                <CalendarCheck aria-hidden className="size-[18px] text-cd-turmeric-2" /> Book
              </a>
              {phone && (
                <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cd-paper px-6 font-semibold text-cd-deep transition hover:bg-white">
                  <Phone aria-hidden className="size-[18px]" /> Call now
                </a>
              )}
            </div>
          </div>

          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.15fr_0.65fr_1.45fr_1.05fr]">
            <div>
              <p className="flex items-center gap-2.5 font-display text-[21px] font-semibold">
                <span className="flex size-9 items-center justify-center rounded-full bg-white/10 text-cd-turmeric-2">
                  <Sprig className="size-[18px]" />
                </span>
                {d.fullName}
              </p>
              <p className="mt-2 text-[13px] font-semibold text-cd-turmeric-2">{label}</p>
              {d.degreesLine && <p className="mt-4 text-sm text-white/55">{d.degreesLine}</p>}
              {Object.keys(d.links).length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {Object.entries(d.links).map(([k, href]) => (
                    <li key={k}>
                      <a href={href} target="_blank" rel="noopener me" className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-white/75 ring-1 ring-white/15 hover:bg-white/10">
                        {LINK_LABELS[k] ?? k} <ArrowUpRight aria-hidden className="size-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <nav aria-label="Footer">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">Explore</p>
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
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">Clinic hours · {clinic.name}</p>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {WEEK_ORDER.map((day) => {
                    const slots = slotsForDay(clinic.timings, day);
                    return (
                      <li key={day} className="flex justify-between gap-4">
                        <span className="text-white/50">{DAY_SHORT[day]}</span>
                        <span className={slots.length ? "whitespace-nowrap text-right text-white/85" : "text-white/35"}>{slots.length ? formatSlots(slots) : "Closed"}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {phone && (
                  <li className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-cd-turmeric-2" />
                    <a href={`tel:+${phone}`} className="hover:text-white">
                      {formatPhone(phone)}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-cd-turmeric-2" />
                    <a href={`mailto:${d.email}`} className="break-words hover:text-white">
                      {d.email}
                    </a>
                  </li>
                )}
                {clinic && (
                  <li className="flex gap-2.5">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-cd-turmeric-2" />
                    <span>
                      <span className="block font-semibold text-white">{clinic.name}</span>
                      {clinic.fullAddress}
                    </span>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="space-y-2 border-t border-white/10 py-7 text-sm text-white/45">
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
          className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-cd-lg transition hover:scale-105 sm:flex"
        >
          <MessageCircle aria-hidden className="size-7" />
        </a>
      )}
    </div>
  );
}
