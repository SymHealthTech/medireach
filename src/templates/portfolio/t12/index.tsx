import Image from "next/image";
import { ArrowRight, ArrowUpRight, Award, BadgeCheck, CalendarCheck, Clock, FileCheck2, GraduationCap, IdCard, Mail, MapPin, MessageCircle, Phone, Pill, Plus, ShieldCheck, UserPlus, Users } from "lucide-react";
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
  AYURVEDA_GROUP_LABEL,
  AYURVEDA_GROUP_ORDER,
  ayurvedaFaqs,
  ayurvedaGroup,
  CONDITION_AREA_LABEL,
  CONDITION_AREA_ORDER,
  conditionArea,
  CONSULT_STEPS,
  MEDICINE_SAFETY,
  PANCHAKARMA,
  type SafetyKey,
} from "@/templates/shared/ayurveda";
import type { PortfolioTemplateProps, PublicDoctor } from "@/templates/types";
import { DayRhythm, Doshas, Eightfold, SeasonWheel } from "./Ayurveda";
import { CareTabs } from "./CareTabs";
import { ClinicWeek, OpenNow } from "./ClinicWeek";
import { HeroCarousel } from "./HeroCarousel";
import { Accent, Eyebrow, initials, LeafGlyph, Ornament } from "./Marks";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Doctor design "Neem" (slot t12), Ayurveda doctors' design 1. Calm and
 * refined: deep forest green, sage and antique gold on warm ivory; Fraunces
 * headings with the key word in italic; thin gold rules and a neem leaf.
 *
 * clear nav over the hero → hero: Ayurveda photos across the full width, one
 * after another under a forest-green wash, with the name, buttons and the
 * portrait in a gold-ringed arch in front → a strip of facts → about →
 * understanding Ayurveda (the three doshas) → the first consultation and the
 * eight-fold examination as a wheel → treatments by kind, and Panchakarma
 * (when the doctor offers it) → what patients come for, by area → the day
 * and the six seasons → taking medicines safely → a wide photo band →
 * credentials → clinics with their week → appointment → beyond the clinic →
 * health tips → gallery → FAQ → footer.
 *
 * Photos: always the Ayurveda set (a category design keeps its category's
 * photos), with the doctor's own in place of any they replaced; without a
 * portrait the arch shows the initials. Every section hides itself when its
 * data is empty. Presentation only: H1, intro and JSON-LD come from the
 * shared wrapper. Shared widgets from design 2 are re-coloured by `.nm-theme`.
 *
 * NMC / NCISM: no ratings, reviews, testimonials, before/after photos,
 * cures, "no side effects", "100% natural / safe", patient counts or
 * superlatives; conditions are listed as what patients come for.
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

const delay = (ms: number) => ({ ["--cm-delay" as string]: `${ms}ms` });

function Section({ id, className, children, wide }: { id: string; className?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28", className)}>
      <div className={cn("relative mx-auto", wide ? "max-w-[1240px]" : "max-w-[1180px]")}>{children}</div>
    </section>
  );
}

/** Section heading: a gold-ruled label, then a serif title whose `accent` word is in italic. */
function Heading({ id, tag, title, accent, after, lead, light, center, long, className }: { id: string; tag: string; title: string; accent?: string; after?: string; lead?: string; light?: boolean; center?: boolean; long?: boolean; className?: string }) {
  return (
    <div className={cn("cm-reveal max-w-2xl", center && "mx-auto text-center", className)}>
      <Eyebrow light={light} center={center}>
        {tag}
      </Eyebrow>
      <h2
        id={`${id}-title`}
        className={cn("mt-5 break-words font-display font-semibold tracking-[-0.02em]", long ? "text-[32px]/[1.12] sm:text-[42px]/[1.08]" : "text-[38px]/[1.06] sm:text-[54px]/[1.03]", light ? "text-white" : "text-nm-forest")}
      >
        {title}
        {accent && (
          <>
            {" "}
            <Accent light={light}>{accent}</Accent>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      <span aria-hidden className={cn("nm-rule mt-6 block h-px w-24", center && "mx-auto", light ? "bg-nm-gold" : "bg-nm-gold-ink/50")} />
      {lead && <p className={cn("mt-6 text-[17px] leading-relaxed", light ? "text-white/70" : "text-nm-muted")}>{lead}</p>}
    </div>
  );
}

/** The doctor's portrait, or their initials on sage. */
function Portrait({ d, sizes, priority, className, big }: { d: PublicDoctor; sizes: string; priority?: boolean; className?: string; big?: boolean }) {
  return d.photo ? (
    <Image src={d.photo.url} alt={d.photo.alt} fill priority={priority} sizes={sizes} className={cn("object-cover object-top", className)} />
  ) : (
    <span aria-hidden className={cn("flex h-full items-center justify-center bg-nm-sage-soft font-display font-semibold text-nm-forest/80", big ? "text-[110px]" : "text-[36px]")}>
      {initials(d.fullName)}
    </span>
  );
}

export default function NeemPortfolio({ doctor: d, seo }: PortfolioTemplateProps) {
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

  // Treatments grouped by kind, consultations first; conditions grouped by area.
  const groups = AYURVEDA_GROUP_ORDER.map((g) => ({
    key: g,
    label: AYURVEDA_GROUP_LABEL[g],
    items: d.services.filter((s) => ayurvedaGroup(s.name) === g).map((s) => ({ name: s.name, text: describeService(s.name, s.description).text })),
  })).filter((g) => g.items.length);
  const panchakarma = groups.some((g) => g.key === "panchakarma");
  const areas = CONDITION_AREA_ORDER.map((a) => ({ area: a, items: d.conditionsTreated.filter((c) => conditionArea(c) === a) })).filter((a) => a.items.length);
  const hasCredentials = d.qualifications.length > 0 || !!d.registration.council || d.memberships.length > 0 || d.awards.length > 0 || d.publications.length > 0;
  const facts = [
    ...(years && years > 0 ? [{ key: "years", value: <CountUp value={years} suffix="+" />, label: "Years in practice" }] : []),
    ...(d.practiceSinceYear ? [{ key: "since", value: String(d.practiceSinceYear), label: "In practice since" }] : []),
    ...(d.clinics.length ? [{ key: "clinics", value: d.clinics.map((c) => c.area.name).slice(0, 2).join(" · "), label: d.clinics.length > 1 ? "Clinics" : "Clinic" }] : []),
    ...(d.languages.length ? [{ key: "lang", value: d.languages.slice(0, 3).join(", "), label: "Speaks" }] : []),
  ];

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(d.hiddenSections);
  const nav: NavLink[] = visibleLinks(d.hiddenSections, [
    { label: "About", href: "#about" },
    { label: "Ayurveda", href: "#ayurveda" },
    { label: "Consultation", href: "#consultation" },
    ...(groups.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(d.clinics.length ? [{ label: "Clinics", href: "#clinics" }] : []),
    { label: "Visiting card", href: cardHref },
    { label: "Contact", href: "#appointment" },
  ]);

  return (
    <div id="nm-top" className="nm-theme overflow-x-clip bg-nm-ivory font-sans text-nm-text">
      <RevealObserver rootId="nm-top" />
      <Nav name={d.fullName} label={label} links={nav} phone={phone} />

      <main>
        {/* ── Hero: Ayurveda photos across the width, the doctor in front ── */}
        <section id="top" aria-label="Introduction" className="relative -mt-[78px]">
          <HeroCarousel slides={hero}>
            <div className="relative mx-auto grid max-w-[1240px] items-center gap-12 px-4 pb-12 pt-[118px] sm:px-6 lg:min-h-[min(88vh,820px)] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16 lg:pb-14 lg:pt-[120px]">
              <div className="text-white">
                <Eyebrow light className="cm-rise">
                  {[label, clinic?.area.name].filter(Boolean).join(" · ")}
                </Eyebrow>
                <div
                  className="cm-rise mt-6 [&_h1]:!font-display [&_h1]:!text-[44px] [&_h1]:!font-semibold [&_h1]:!leading-[1.02] [&_h1]:!tracking-[-0.025em] [&_h1]:!text-white sm:[&_h1]:!text-[62px] xl:[&_h1]:!text-[78px] [&_p:first-of-type]:!mt-4 [&_p:first-of-type]:!text-[18px] [&_p:first-of-type]:!font-semibold [&_p:first-of-type]:!text-nm-gold-2 [&_p]:!text-white/70 [&_svg]:!text-nm-gold-2"
                  style={delay(100)}
                >
                  {seo.heading}
                </div>
                {d.degreesLine && (
                  <p className="cm-rise mt-5 max-w-xl font-display text-[19px] italic text-nm-gold-2" style={delay(180)}>
                    {d.degreesLine}
                  </p>
                )}
                {d.shortBio && (
                  <p className="cm-rise mt-4 max-w-xl text-[17px] leading-relaxed text-white/75" style={delay(240)}>
                    {d.shortBio}
                  </p>
                )}
                <div className="cm-rise mt-9 flex flex-wrap gap-3" style={delay(320)}>
                  <a href="#appointment" className="group inline-flex min-h-[56px] items-center gap-2 rounded-full bg-nm-gold pl-6 pr-2 font-bold text-nm-forest shadow-nm-lg transition hover:bg-nm-gold-2">
                    <CalendarCheck aria-hidden className="size-5" /> Book a consultation
                    <span className="ml-2 flex size-10 items-center justify-center rounded-full bg-nm-forest text-nm-gold-2 transition group-hover:translate-x-0.5">
                      <ArrowRight aria-hidden className="size-4" />
                    </span>
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-white/10 px-6 font-semibold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20">
                      <Phone aria-hidden className="size-5 text-nm-gold-2" /> {formatPhone(phone)}
                    </a>
                  )}
                  {waHref && (
                    <a href={waHref} target="_blank" rel="noopener" aria-label="WhatsApp" className="inline-flex size-[56px] items-center justify-center rounded-full bg-[#25D366] text-white transition hover:-translate-y-0.5">
                      <MessageCircle aria-hidden className="size-6" />
                    </a>
                  )}
                </div>
              </div>

              {/* The portrait in a gold-ringed arch */}
              <div className="relative mx-auto w-[76%] max-w-[380px] lg:w-full">
                <span aria-hidden className="absolute -inset-4 rounded-b-[44px] rounded-t-[999px] border border-nm-gold/50 sm:-inset-5" />
                <LeafGlyph className="nm-sway absolute -right-8 -top-4 hidden size-16 text-nm-gold/70 sm:block" />
                <div className="nm-rise relative aspect-[4/5] overflow-hidden rounded-b-[32px] rounded-t-[999px] bg-nm-sage-soft shadow-nm-lg">
                  <Portrait d={d} sizes="(min-width: 1024px) 380px, 76vw" priority big />
                  <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-nm-forest/45 to-transparent" />
                </div>
                {clinic && clinic.timings.length > 0 && (
                  <div className="cm-rise nm-float absolute -left-6 top-[58%] rounded-[18px] bg-nm-forest/75 px-4 py-3 shadow-nm-lg ring-1 ring-white/15 backdrop-blur-xl sm:-left-12" style={delay(700)}>
                    <OpenNow clinic={clinic} />
                  </div>
                )}
                {d.registration.council && (
                  <div className="cm-rise absolute -bottom-6 -right-3 flex max-w-[72%] items-center gap-2.5 rounded-[18px] bg-nm-paper/95 p-2.5 pr-3.5 shadow-nm-lg backdrop-blur-xl sm:-right-10 sm:max-w-[250px]" style={delay(850)}>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-nm-forest text-nm-gold-2">
                      <BadgeCheck aria-hidden className="size-[18px]" />
                    </span>
                    <span className="min-w-0 leading-tight">
                      <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-nm-gold-ink">Registered with</span>
                      <span className="mt-0.5 block text-[12px] font-semibold text-nm-forest sm:text-[13px]">{d.registration.council}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </HeroCarousel>
        </section>

        {/* ── Facts ── */}
        {facts.length > 0 && (
          <div className="relative z-10 px-4 sm:px-6">
            <dl className={cn("cm-reveal mx-auto -mt-px grid max-w-[1180px] gap-px overflow-hidden rounded-b-[28px] bg-nm-line shadow-nm sm:grid-cols-2", facts.length > 3 && "lg:grid-cols-4", facts.length === 3 && "lg:grid-cols-3")}>
              {facts.map((f) => (
                <div key={f.key} className="bg-nm-paper px-6 py-6 sm:px-8">
                  <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-nm-gold-ink">{f.label}</dt>
                  <dd className="mt-1.5 font-display text-[26px] font-semibold leading-tight text-nm-forest">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* ── About ── */}
        {shown("about") && (
        <Section id="about">
          <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
            <div className="cm-reveal relative mx-auto w-full max-w-[440px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[36px] bg-nm-sage-soft shadow-nm-lg">
                <Image src={photos.feature.src} alt={photos.feature.alt} fill sizes="(min-width: 1024px) 440px, 90vw" className="object-cover" />
              </div>
              <div className="absolute -bottom-8 -right-2 size-36 overflow-hidden rounded-full bg-nm-sage-soft shadow-nm-lg ring-[6px] ring-nm-ivory sm:-right-8 sm:size-44">
                <Portrait d={d} sizes="176px" />
              </div>
            </div>
            <div className="min-w-0">
              <Heading id="about" tag="About" title="Meet" accent={drFirst} className="!max-w-none" />
              <div className="mt-7 font-display text-[22px] font-medium leading-snug text-nm-forest sm:text-[25px]">{seo.intro}</div>
              {d.fullBioHtml && (
                <div
                  className="prose-bio mt-5 text-[17px] leading-[1.85] text-nm-text/80 [&_li]:flex [&_li]:items-center [&_li]:gap-2.5 [&_li]:text-[15px] [&_li]:font-semibold [&_li]:text-nm-forest [&_li]:before:size-1.5 [&_li]:before:shrink-0 [&_li]:before:rotate-45 [&_li]:before:bg-nm-gold [&_li]:before:content-[''] [&_ul]:mt-6 [&_ul]:grid [&_ul]:!list-none [&_ul]:gap-2.5 [&_ul]:!pl-0 sm:[&_ul]:grid-cols-2"
                  dangerouslySetInnerHTML={{ __html: d.fullBioHtml }}
                />
              )}
              {(specialties.length > 0 || d.degreesLine) && (
                <dl className="mt-8 grid gap-5 border-y border-nm-line py-6 sm:grid-cols-2">
                  {specialties.length > 0 && (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-nm-gold-ink">Practice</dt>
                      <dd className="mt-1 font-semibold text-nm-forest">{[d.systemLabel, ...specialties].filter(Boolean).join(" · ")}</dd>
                    </div>
                  )}
                  {d.degreesLine && (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-nm-gold-ink">Qualifications</dt>
                      <dd className="mt-1 font-semibold text-nm-forest">{d.degreesLine}</dd>
                    </div>
                  )}
                </dl>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-nm-forest px-6 font-bold text-white transition hover:bg-nm-forest-2">
                  Book a consultation <ArrowRight aria-hidden className="size-4 text-nm-gold-2" />
                </a>
                <a href={cardHref} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-nm-paper px-6 font-semibold text-nm-forest ring-1 ring-nm-line transition hover:ring-nm-moss">
                  <IdCard aria-hidden className="size-5 text-nm-moss" /> Digital visiting card
                </a>
              </div>
            </div>
          </div>
        </Section>
        )}

        {/* ── Understanding Ayurveda: the three doshas ── */}
        {shown("ayurveda") && (
        <Section id="ayurveda" className="bg-nm-sage-soft">
          <LeafGlyph className="pointer-events-none absolute -right-10 -top-10 size-64 text-nm-moss/[0.07]" />
          <Heading
            id="ayurveda"
            tag="Understanding Ayurveda"
            title="Three doshas,"
            accent="one you"
            lead="Ayurveda describes the body through three doshas. Everyone has all three, in their own balance (prakriti); illness is read as that balance being disturbed. Your prakriti is assessed at the first consultation."
          />
          <div className="cm-reveal mt-12">
            <Doshas />
          </div>
        </Section>
        )}

        {/* ── The first consultation, and the eight-fold examination ── */}
        {shown("consultation") && (
        <section id="consultation" aria-labelledby="consultation-title" className="relative scroll-mt-20 overflow-hidden bg-nm-forest px-4 py-20 text-white sm:px-6 lg:py-28">
          <span aria-hidden className="pointer-events-none absolute -left-40 top-20 size-[520px] rounded-full bg-nm-moss/30 blur-[90px]" />
          <div className="relative mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <div className="min-w-0">
              <Heading id="consultation" tag="Your first consultation" title="Unhurried, and" accent="thorough" light lead="The first visit takes longer than a follow-up. This is how it usually goes." />
              <ol className="mt-10 space-y-6">
                {CONSULT_STEPS.map((s, i) => (
                  <li key={s.title} className="cm-reveal flex gap-5" style={delay(i * 90)}>
                    <span className="font-display text-[34px] font-medium italic leading-none text-nm-gold-2">{String(i + 1).padStart(2, "0")}</span>
                    <span className="border-l border-white/15 pl-5">
                      <span className="block font-display text-[21px] font-semibold">{s.title}</span>
                      <span className="mt-1 block leading-relaxed text-white/70">{s.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="cm-reveal min-w-0">
              <p className="mb-6 text-center text-[12px] font-bold uppercase tracking-[0.2em] text-nm-gold-2">Ashtavidha pariksha · the eight-fold examination</p>
              <Eightfold />
            </div>
          </div>
        </section>
        )}

        {/* ── Treatments by kind, and Panchakarma ── */}
        {shown("treatments") && groups.length > 0 && (
          <Section id="treatments">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="treatments" tag="Treatments" title="Care," accent="by kind" />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-nm-muted lg:pb-8">Consultations, Panchakarma and therapies offered at the clinic. Which of them suit you is decided at the consultation.</p>
            </div>
            <div className="cm-reveal mt-10">
              <CareTabs groups={groups} />
            </div>

            {panchakarma && (
              <div className="cm-reveal mt-16 overflow-hidden rounded-[32px] bg-nm-forest-2 p-7 text-white sm:p-10">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <div className="max-w-2xl">
                    <Eyebrow light>Panchakarma</Eyebrow>
                    <h3 className="mt-4 font-display text-[30px]/[1.12] font-semibold sm:text-[40px]/[1.06]">
                      The five <Accent light>actions</Accent>
                    </h3>
                  </div>
                  <p className="max-w-md text-[15px] leading-relaxed text-white/70">A course is planned only after an examination, with preparation before it and a graded diet after. Not every therapy suits everyone.</p>
                </div>
                <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {PANCHAKARMA.map((p, i) => (
                    <li key={p.name} className="rounded-[20px] bg-white/[0.05] p-5 ring-1 ring-white/10 sm:p-6">
                      <span aria-hidden className="text-[12px] font-bold tabular-nums text-white/40">{String(i + 1).padStart(2, "0")}</span>
                      <p lang="sa" aria-hidden className="mt-3 text-[28px] leading-none text-nm-gold-2">
                        {p.dev}
                      </p>
                      <p className="mt-3 font-display text-[20px] font-semibold">{p.name}</p>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-white/65">{p.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </Section>
        )}

        {/* ── What patients come for ── */}
        {shown("conditions") && areas.length > 0 && (
          <Section id="conditions" className="bg-nm-paper">
            <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)] lg:gap-14">
              <Heading id="conditions" tag="Conditions" title="What patients" accent="come for" lead="Seen at the clinic, often alongside the care of your other doctors. Bring their reports and prescriptions." />
              <div className="cm-reveal relative hidden h-60 overflow-hidden rounded-t-[999px] shadow-nm lg:block">
                <Image src={photos.side.src} alt={photos.side.alt} fill sizes="420px" className="object-cover" />
              </div>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {areas.map((a, i) => (
                <div key={a.area} className="cm-reveal rounded-[26px] bg-nm-ivory p-6 ring-1 ring-nm-line" style={delay((i % 3) * 70)}>
                  <h3 className="flex items-center justify-between gap-3 font-display text-[22px] font-semibold text-nm-forest">
                    {CONDITION_AREA_LABEL[a.area]}
                    <span className="flex size-8 items-center justify-center rounded-full bg-nm-sage-soft text-[13px] font-bold text-nm-moss">{a.items.length}</span>
                  </h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {a.items.map((c) => (
                      <li key={c} className="rounded-full bg-nm-paper px-3.5 py-1.5 text-sm font-medium text-nm-forest ring-1 ring-nm-line">
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* ── The day and the seasons ── */}
        {shown("rhythm") && (
        <Section id="rhythm">
          <Heading id="rhythm" tag="Dinacharya and Ritucharya" title="By the day," accent="by the season" long lead="Ayurveda's general advice for the shape of the day, and for food and routine through the six Indian seasons. Your own plan may differ." />
          <div className="mt-12 grid gap-6">
            <div className="cm-reveal rounded-[32px] bg-nm-sage-soft/60 p-6 ring-1 ring-nm-line sm:p-9">
              <h3 className="font-display text-[26px] font-semibold text-nm-forest">
                The day <span className="font-normal italic text-nm-moss">· Dinacharya</span>
              </h3>
              <div className="mt-6">
                <DayRhythm />
              </div>
            </div>
            <div className="cm-reveal rounded-[32px] bg-nm-sage-soft/60 p-6 ring-1 ring-nm-line sm:p-9">
              <h3 className="font-display text-[26px] font-semibold text-nm-forest">
                The seasons <span className="font-normal italic text-nm-moss">· Ritucharya</span>
              </h3>
              <div className="mt-6">
                <SeasonWheel />
              </div>
            </div>
          </div>
        </Section>
        )}

        {/* ── Taking medicines safely ── */}
        <Section id="safety" className="bg-nm-paper">
          <Heading id="safety" tag="Good to know" title="Taking Ayurvedic medicines" accent="safely" long center />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MEDICINE_SAFETY.map((s, i) => {
              const Icon = SAFETY_ICON[s.key];
              return (
                <div key={s.key} className="cm-reveal rounded-[26px] bg-nm-ivory p-6 ring-1 ring-nm-line" style={delay(i * 70)}>
                  <span className="flex size-12 items-center justify-center rounded-full bg-nm-forest text-nm-gold-2">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <h3 className="mt-5 font-display text-[21px] font-semibold text-nm-forest">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-nm-muted">{s.text}</p>
                </div>
              );
            })}
          </div>
        </Section>

        {/* ── A wide photo band ── */}
        <figure className="relative h-[340px] overflow-hidden sm:h-[460px]">
          <Image src={photos.band.src} alt={photos.band.alt} fill sizes="100vw" className="object-cover" />
          <div aria-hidden className="absolute inset-0 bg-nm-forest/80 sm:bg-transparent sm:bg-gradient-to-r sm:from-nm-forest/90 sm:via-nm-forest/60 sm:to-nm-forest/10" />
          <figcaption className="absolute inset-0 mx-auto flex max-w-[1180px] flex-col justify-center px-6">
            <Ornament light />
            <p className="cm-reveal mt-5 max-w-xl font-display text-[30px]/[1.15] font-medium text-white sm:text-[44px]/[1.1]">
              Medicines, food and routine, <Accent light>explained in plain words</Accent> before you leave.
            </p>
          </figcaption>
        </figure>

        {/* ── Credentials ── */}
        {shown("credentials") && hasCredentials && (
          <Section id="credentials">
            <Heading id="credentials" tag="Credentials" title="Training and" accent="registration" lead={`Where ${drFirst} studied, the council that registers the practice, and the societies ${drFirst} belongs to.`} />
            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {d.qualifications.map((q, i) => (
                <div key={`${q.degree}-${i}`} className="cm-reveal rounded-[26px] bg-nm-paper p-6 ring-1 ring-nm-line sm:p-7" style={delay(i * 70)}>
                  <GraduationCap aria-hidden className="size-7 text-nm-moss" />
                  <p className="mt-6 font-display text-[32px] font-semibold leading-none text-nm-forest">{q.degree}</p>
                  {q.specialization && !q.degree.includes(q.specialization) && <p className="mt-2 font-semibold italic text-nm-moss">{q.specialization}</p>}
                  {q.institute && <p className="mt-2 text-[15px] text-nm-muted">{q.institute}</p>}
                  {q.year && <p className="mt-5 inline-flex rounded-full bg-nm-gold-soft px-3 py-1 text-sm font-bold tabular-nums text-nm-gold-ink">{q.year}</p>}
                </div>
              ))}
              {d.registration.council && (
                <div className="cm-reveal rounded-[26px] bg-nm-forest p-6 text-white sm:p-7" style={delay(140)}>
                  <BadgeCheck aria-hidden className="size-7 text-nm-gold-2" />
                  <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-nm-gold-2">Registered with</p>
                  <p className="mt-1 font-display text-[23px] font-semibold leading-tight">{d.registration.council}</p>
                  {d.registration.number && <p className="mt-3 text-[15px] text-white/70">Registration no. {d.registration.number}</p>}
                  {d.registration.year && <p className="text-[15px] text-white/70">Since {d.registration.year}</p>}
                  {d.registration.nmrId && <p className="text-[15px] text-white/70">NMR ID {d.registration.nmrId}</p>}
                </div>
              )}
              {d.memberships.length > 0 && (
                <div className="cm-reveal rounded-[26px] bg-nm-paper p-6 ring-1 ring-nm-line sm:p-7" style={delay(200)}>
                  <Users aria-hidden className="size-7 text-nm-moss" />
                  <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-nm-gold-ink">Member of</p>
                  <ul className="mt-3 space-y-3">
                    {d.memberships.map((m) => (
                      <li key={m.name} className="flex items-baseline justify-between gap-3 border-b border-nm-line pb-3 last:border-0 last:pb-0">
                        <span className="font-semibold text-nm-forest">{m.name}</span>
                        {m.since && <span className="shrink-0 text-sm tabular-nums text-nm-muted">since {m.since}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {d.awards.length > 0 && (
                <div className="cm-reveal rounded-[26px] bg-nm-gold-soft p-6 sm:p-7" style={delay(260)}>
                  <Award aria-hidden className="size-7 text-nm-gold-ink" />
                  <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-nm-gold-ink">Awards</p>
                  <ul className="mt-3 space-y-3">
                    {d.awards.map((a) => (
                      <li key={a.title}>
                        <span className="block font-semibold text-nm-forest">{a.title}</span>
                        <span className="block text-sm text-nm-muted">{[a.awardingBody, a.year].filter(Boolean).join(", ")}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {d.publications.length > 0 && (
              <div className="cm-reveal mt-10">
                <h3 className="text-[12px] font-bold uppercase tracking-[0.18em] text-nm-gold-ink">Publications</h3>
                <ul className="mt-3 divide-y divide-nm-line border-y border-nm-line">
                  {d.publications.map((p) => (
                    <li key={p.title} className="py-4">
                      {p.url ? (
                        <a href={p.url} target="_blank" rel="noopener" className="font-semibold text-nm-forest underline-offset-4 hover:underline">
                          {p.title}
                        </a>
                      ) : (
                        <span className="font-semibold text-nm-forest">{p.title}</span>
                      )}
                      <span className="block text-sm text-nm-muted">{[p.journal, p.year].filter(Boolean).join(", ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Section>
        )}

        {/* ── Clinics ── */}
        {d.clinics.length > 0 && (
          <Section id="clinics" className="bg-nm-sage-soft/60">
            <Heading id="clinics" tag="Clinics" title="Where to" accent="find us" lead={mainClinics.length > 1 ? `${drFirst} sees patients at ${mainClinics.length} clinics, each with its own days.` : "The clinic's address and its week."} />
            <div className="cm-reveal mt-10">
              <ClinicWeek clinics={mainClinics} />
            </div>
            <VisitingHospitals hospitals={visiting} />
          </Section>
        )}

        {/* ── Appointment ── */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-[1180px] overflow-hidden rounded-[36px] bg-nm-paper shadow-nm-lg ring-1 ring-nm-line lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="cm-reveal relative overflow-hidden bg-nm-forest p-7 text-white sm:p-10">
              <LeafGlyph className="pointer-events-none absolute -bottom-10 -right-10 size-[260px] text-white/[0.05]" />
              <Eyebrow light>Appointments</Eyebrow>
              <h2 id="appointment-title" className="mt-5 font-display text-[40px]/[1.04] font-semibold sm:text-[52px]/[1.02]">
                Book a <Accent light>consultation</Accent>
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-white/70">Send a request and the clinic will call you back to confirm a time. Bring your reports and the medicines you take.</p>
              {clinic && (
                <div className="relative mt-8 rounded-[22px] bg-white/[0.07] p-5 ring-1 ring-white/10">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-nm-gold-2">{d.clinics.length > 1 ? "Main clinic" : "Clinic"}</p>
                  <p className="mt-1.5 font-display text-[21px] font-semibold">{clinic.name}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/70">{clinic.fullAddress}</p>
                  {openDaysSummary(clinic.timings) && (
                    <p className="mt-3 flex gap-2 text-sm leading-relaxed text-white/85">
                      <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-nm-gold-2" />
                      {openDaysSummary(clinic.timings).replace(/ \| /g, " · ")}
                    </p>
                  )}
                  <a href={clinic.directionsUrl} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-nm-gold-2 underline-offset-4 hover:underline">
                    Directions <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                </div>
              )}
              <ul className="relative mt-5 space-y-2 text-sm">
                {phone && (
                  <li>
                    <a href={`tel:+${phone}`} className="flex items-center gap-3 rounded-full bg-nm-gold px-5 py-3 text-nm-forest transition hover:bg-nm-gold-2">
                      <Phone aria-hidden className="size-4" /> <span className="font-bold">{formatPhone(phone)}</span>
                    </a>
                  </li>
                )}
                {waHref && (
                  <li>
                    <a href={waHref} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full bg-white/10 px-5 py-3 transition hover:bg-white/15">
                      <MessageCircle aria-hidden className="size-4 text-[#25D366]" /> <span className="font-semibold">WhatsApp the clinic</span>
                    </a>
                  </li>
                )}
                {d.email && (
                  <li>
                    <a href={`mailto:${d.email}`} className="flex items-center gap-3 rounded-full bg-white/10 px-5 py-3 transition hover:bg-white/15">
                      <Mail aria-hidden className="size-4 shrink-0 text-nm-gold-2" /> <span className="truncate font-semibold">{d.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal p-6 sm:p-10" style={delay(80)}>
              <h3 className="font-display text-[30px] font-semibold text-nm-forest">Request an appointment</h3>
              <p className="mb-7 mt-1 text-sm text-nm-muted">Fields marked * are needed. The clinic replies during clinic hours.</p>
              <AppointmentForm doctorId={d.id} doctorName={d.fullName} clinics={formClinics} />
            </div>
          </div>
        </section>

        {/* ── Beyond the clinic ── */}
        {shown("beyond") && ((d.interests.length > 0 || d.interestsPhoto || story)) && (
          <Section id="beyond" className="bg-nm-paper">
            <div className={cn("grid items-start gap-14", d.interestsPhoto && "lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20")}>
              {d.interestsPhoto && (
                <figure className="cm-reveal mx-auto w-full max-w-[380px] lg:sticky lg:top-28">
                  <div className="relative">
                    <span aria-hidden className="absolute -inset-3 rounded-b-[44px] rounded-t-[999px] border border-nm-gold-ink/30" />
                    <div className="relative aspect-[4/5] overflow-hidden rounded-b-[36px] rounded-t-[999px] bg-nm-sage-soft shadow-nm-lg">
                      <Image src={d.interestsPhoto.url} alt={d.interestsPhoto.alt} fill sizes="(min-width: 1024px) 380px, 90vw" className="object-cover" />
                    </div>
                  </div>
                  {d.interestsPhoto.caption && <figcaption className="mt-6 text-center font-display text-[17px] italic text-nm-moss">{d.interestsPhoto.caption}</figcaption>}
                </figure>
              )}
              <div className="min-w-0">
                <Heading id="beyond" tag="Beyond the clinic" title={story?.title ?? "Away from the clinic"} long={(story?.title.length ?? 0) > 26} lead={`What keeps ${drFirst} going outside clinic hours.`} />
                {d.interests.length > 0 && (
                  <ul className="cm-reveal mt-6 flex flex-wrap gap-2">
                    {d.interests.map((it, i) => (
                      <li key={it} className={cn("rounded-full px-4 py-2 text-sm font-semibold", i % 2 ? "bg-nm-sage-soft text-nm-forest" : "bg-nm-gold-soft text-nm-forest")}>
                        {it}
                      </li>
                    ))}
                  </ul>
                )}
                {story && (
                  <article aria-label={story.title} className="cm-reveal mt-8">
                    <StoryBody
                      blocks={story.blocks}
                      className="text-[17px] leading-[1.85] text-nm-text/80 [&>*+*]:mt-5 [&>h4:first-child]:!mt-0"
                      first="font-display text-[21px] leading-relaxed text-nm-forest"
                      heading="font-display font-semibold text-nm-forest"
                      bold="font-bold text-nm-forest"
                      marker="marker:text-nm-gold-ink"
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
            <Heading id="health-tips" tag="Health tips" title="Good to" accent="know" lead="Short, general health information. Not a substitute for a consultation." />
            <HealthTipsSection tips={tips} />
          </Section>
        )}

        {/* ── Gallery ── */}
        {shown("gallery") && d.gallery.length > 0 && (
          <Section id="gallery" className="bg-nm-paper">
            <Heading id="gallery" tag="Photos" title="At the" accent="clinic" />
            <div className="cm-reveal mt-10">
              <Gallery images={d.gallery} />
            </div>
          </Section>
        )}

        {/* ── FAQ ── */}
        {shown("faq") && faq.length > 0 && (
          <Section id="faq">
            <Heading id="faq" tag="Questions" title="Before" accent="you come" lead="Not answered here? Call or message the clinic." center />
            <div className="mx-auto mt-12 max-w-[860px] divide-y divide-nm-line border-y border-nm-line">
              {faq.map((f, i) => (
                <details key={f.q} className="nm-open cm-reveal group [&_summary::-webkit-details-marker]:hidden" open={i === 0}>
                  <summary className="flex min-h-[68px] cursor-pointer list-none items-center gap-4 py-4 font-display text-[20px] font-semibold text-nm-forest">
                    <span className="flex-1">{f.q}</span>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full ring-1 ring-nm-line transition group-open:rotate-45 group-open:bg-nm-forest group-open:text-nm-gold-2 group-open:ring-nm-forest">
                      <Plus aria-hidden className="size-4" />
                    </span>
                  </summary>
                  <div className="pb-6 pr-12 leading-relaxed text-nm-text/80">{f.a}</div>
                </details>
              ))}
            </div>
            {phone && (
              <div className="cm-reveal mt-10 text-center">
                <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-nm-forest px-6 font-bold text-white transition hover:bg-nm-forest-2">
                  <Phone aria-hidden className="size-4 text-nm-gold-2" /> {formatPhone(phone)}
                </a>
              </div>
            )}
          </Section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative overflow-hidden bg-nm-forest px-4 text-white sm:px-6">
        <LeafGlyph className="pointer-events-none absolute -right-16 -top-16 size-[340px] text-white/[0.04]" />
        <div className="relative mx-auto max-w-[1180px] pt-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-2xl font-display text-[36px]/[1.08] font-medium sm:text-[52px]/[1.04]">
              Begin with a <Accent light>consultation.</Accent>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-nm-gold px-6 font-bold text-nm-forest transition hover:bg-nm-gold-2">
                <CalendarCheck aria-hidden className="size-[18px]" /> Book
              </a>
              {phone && (
                <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/10">
                  <Phone aria-hidden className="size-[18px]" /> Call now
                </a>
              )}
            </div>
          </div>

          <div className="mt-12 grid gap-10 border-t border-white/10 py-14 md:grid-cols-2 lg:grid-cols-[1.15fr_0.65fr_1.45fr_1.05fr]">
            <div>
              <p className="flex items-center gap-2.5 font-display text-[21px] font-semibold">
                <span className="flex size-9 items-center justify-center rounded-full bg-white/10 text-nm-gold-2 ring-1 ring-nm-gold/50">
                  <LeafGlyph className="size-[18px]" />
                </span>
                {d.fullName}
              </p>
              <p className="mt-2 text-[12px] font-bold uppercase tracking-[0.18em] text-nm-gold-2">{label}</p>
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
                    <Phone aria-hidden className="size-4 text-nm-gold-2" />
                    <a href={`tel:+${phone}`} className="hover:text-white">
                      {formatPhone(phone)}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-nm-gold-2" />
                    <a href={`mailto:${d.email}`} className="break-words hover:text-white">
                      {d.email}
                    </a>
                  </li>
                )}
                {clinic && (
                  <li className="flex gap-2.5">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-nm-gold-2" />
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
          className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-nm-lg transition hover:scale-105 sm:flex"
        >
          <MessageCircle aria-hidden className="size-7" />
        </a>
      )}
    </div>
  );
}
