import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Baby,
  BookOpen,
  CalendarCheck,
  Check,
  Clock,
  Droplet,
  Droplets,
  FlaskConical,
  GraduationCap,
  Hand,
  HeartPulse,
  IdCard,
  Languages,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  Plus,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  SunMedium,
  Tablets,
  Timer,
  UserPlus,
  Users,
  Wind,
} from "lucide-react";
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
  ALONGSIDE,
  CARE_KINDS,
  FOLLOW_UP_STEPS,
  HOMOEO_AREA_LABEL,
  HOMOEO_AREA_ORDER,
  HOMOEO_FACTS,
  homoeoArea,
  homoeoFaqs,
  MEDICINE_FORMS,
  TAKING_CARE,
  type CareKey,
  type FormKey,
} from "@/templates/shared/homoeopathy";
import type { PortfolioTemplateProps, PublicDoctor } from "@/templates/types";
import { ClinicCards } from "./ClinicCards";
import { HeroSlides } from "./HeroSlides";
import { CaseSheet, ConditionFilter, PotencyScale } from "./Interactive";
import { Bottle, Eyebrow, Globules, initials, Key } from "./Marks";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Doctor design "Cobalt" (slot t15), homoeopathic doctors' design 1. A
 * homoeopathic dispensary as a professional portfolio: cobalt and
 * apothecary-glass blue with deep navy, white globules on porcelain, arnica
 * yellow and a calm sage; bold sans headings whose key word is a serif
 * italic over a line of globules; a remedy-bottle mark.
 *
 * clear nav over the hero → hero: homoeopathy photos across the full width,
 * each spreading over the last from a drop with ripples, under a navy wash;
 * the name and buttons at the left and the doctor's prescription-label card
 * at the right; the photo's caption and a globule per photo along the foot
 * → the practice at a glance → about → how the case is taken (a case sheet
 * by tabs) → recent and long-standing problems, and the course of
 * follow-ups → how a medicine is made and labelled (the potency scale) and
 * the forms it comes in → homoeopathy in India → the care on offer as
 * remedy labels → what patients come for, filtered by area → taking the
 * medicines → alongside other care, over a full-width photo of globules →
 * credentials → clinics → appointment → beyond the clinic → health tips →
 * gallery → FAQ → footer.
 *
 * Photos: always the homoeopathy set (a category design keeps its category's
 * photos), with the doctor's own in place of any they replaced; without a
 * portrait the card shows the initials. Every section hides itself when its
 * data is empty. Presentation only: H1, intro and JSON-LD come from the
 * shared wrapper. Shared widgets are re-coloured by `.cb-theme`.
 *
 * NMC / NCH: no ratings, reviews, testimonials, before/after photos, cures,
 * "no side effects", "100% natural / safe", patient counts or superlatives;
 * homoeopathy is used alongside other care; conditions are listed as what
 * patients come for.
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

const FORM_ICON: Record<FormKey, typeof Pill> = { globules: Sparkles, dilution: Droplet, tincture: FlaskConical, tablets: Tablets, biochemic: Pill, external: Hand };
const CARE_ICON: Record<CareKey, typeof Pill> = { clean: Droplets, touch: Hand, store: SunMedium, dose: Clock, sugar: HeartPulse, children: Baby };

const delay = (ms: number) => ({ ["--cm-delay" as string]: `${ms}ms` });

function Section({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28", className)}>
      <div className="relative mx-auto max-w-[1200px]">{children}</div>
    </section>
  );
}

/** Section heading: a globule label, then a bold sans title whose `mark` word is a serif italic over globules. */
function Heading({ id, tag, title, mark, after, lead, light, center, long, className }: { id: string; tag: string; title: string; mark?: string; after?: string; lead?: string; light?: boolean; center?: boolean; long?: boolean; className?: string }) {
  return (
    <div className={cn("cm-reveal max-w-2xl", center && "mx-auto text-center", className)}>
      <Eyebrow light={light} center={center}>
        {tag}
      </Eyebrow>
      <h2
        id={`${id}-title`}
        className={cn("mt-4 break-words font-extrabold tracking-[-0.03em]", long ? "text-[31px]/[1.14] sm:text-[42px]/[1.1]" : "text-[36px]/[1.08] sm:text-[50px]/[1.05]", light ? "text-white" : "text-cb-ink")}
      >
        {title}
        {mark && (
          <>
            {" "}
            <Key light={light}>{mark}</Key>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {lead && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/70" : "text-cb-muted")}>{lead}</p>}
    </div>
  );
}

/** The doctor's portrait, or their initials on light blue. */
function Portrait({ d, sizes, priority, className, big }: { d: PublicDoctor; sizes: string; priority?: boolean; className?: string; big?: boolean }) {
  return d.photo ? (
    <Image src={d.photo.url} alt={d.photo.alt} fill priority={priority} sizes={sizes} className={cn("object-cover object-top", className)} />
  ) : (
    <span aria-hidden className={cn("flex h-full items-center justify-center bg-cb-sky font-extrabold tracking-[-0.03em] text-cb-cobalt", big ? "text-[72px]" : "text-[32px]")}>
      {initials(d.fullName)}
    </span>
  );
}

export default function CobaltPortfolio({ doctor: d, seo }: PortfolioTemplateProps) {
  const photos = withDesignPhotos(PHOTO_SETS.homeo, d.designPhotos);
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
  const faq = homoeoFaqs(d);
  const formClinics = d.clinics.map((c) => ({ id: c.id, name: c.name, area: c.area.name }));
  const specialties = [d.primarySpecialty, ...d.secondarySpecialties].filter(Boolean).map((s) => s!.name);
  const label = d.primarySpecialty?.name ?? "Homoeopathic physician";
  const system = d.systemLabel ?? "Homoeopathy";
  const hero = photos.hero.slice(0, 4);
  const hours = clinic ? openDaysSummary(clinic.timings).replace(/ \| /g, " · ") : "";

  const services = d.services.map((s) => ({ name: s.name, text: describeService(s.name, s.description).text, consult: /consult|follow|case|online|video|tele/i.test(s.name) }));
  const areas = HOMOEO_AREA_ORDER.map((a) => ({ key: a, label: HOMOEO_AREA_LABEL[a], items: d.conditionsTreated.filter((c) => homoeoArea(c) === a) })).filter((a) => a.items.length);

  const study = [...d.qualifications].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
  const honours = [...d.memberships.map((m) => ({ key: `m-${m.name}`, kind: "member" as const, title: m.name, year: m.since, detail: undefined as string | undefined })), ...d.awards.map((a) => ({ key: `a-${a.title}`, kind: "award" as const, title: a.title, year: a.year, detail: a.awardingBody }))].sort(
    (a, b) => (a.year ?? 9999) - (b.year ?? 9999),
  );
  const hasCredentials = study.length > 0 || !!d.registration.council || honours.length > 0 || d.publications.length > 0;

  const facts = [
    ...(years && years > 0 ? [{ key: "years", icon: Timer, label: "In practice", value: <CountUp value={years} suffix="+ years" /> }] : []),
    ...(mainClinics.length ? [{ key: "clinics", icon: MapPin, label: mainClinics.length > 1 ? `${mainClinics.length} clinics` : "Clinic", value: mainClinics.map((c) => c.area.name).join(" · ") }] : []),
    ...(d.languages.length ? [{ key: "lang", icon: Languages, label: "Speaks", value: d.languages.slice(0, 3).join(", ") }] : []),
    ...(clinic && typeof clinic.fee === "number" ? [{ key: "fee", icon: CalendarCheck, label: "Consultation", value: `₹${clinic.fee.toLocaleString("en-IN")}` }] : []),
  ];

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(d.hiddenSections);
  const nav: NavLink[] = visibleLinks(d.hiddenSections, [
    { label: "About", href: "#about" },
    { label: "Consultation", href: "#case" },
    { label: "Medicines", href: "#medicines" },
    ...(services.length ? [{ label: "Care", href: "#care" }] : []),
    ...(hasCredentials ? [{ label: "Credentials", href: "#credentials" }] : []),
    ...(d.clinics.length ? [{ label: "Clinics", href: "#clinics" }] : []),
    { label: "Visiting card", href: cardHref },
    { label: "Contact", href: "#appointment" },
  ]);

  return (
    <div id="cb-top" className="cb-theme overflow-x-clip bg-cb-porcelain font-sans text-cb-text">
      <RevealObserver rootId="cb-top" />
      <Nav name={d.fullName} label={label} links={nav} phone={phone} />

      <main>
        {/* ── Hero: homoeopathy photos across the width; the doctor's words and prescription card in front ── */}
        <section id="top" aria-label="Introduction" className="relative -mt-[78px]">
          <HeroSlides slides={hero}>
            <div className="relative mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 pb-10 pt-[124px] sm:px-6 lg:min-h-[min(86svh,820px)] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-16 lg:pb-12 lg:pt-[128px] short:pt-[108px]">
              <div className="min-w-0 text-white">
                <p className="cm-rise inline-flex items-center gap-2.5 rounded-full bg-white/10 py-1.5 pl-2 pr-4 text-[12px] font-bold uppercase tracking-[0.18em] text-white/90 ring-1 ring-white/15 backdrop-blur">
                  <span className="flex size-6 items-center justify-center rounded-full bg-cb-arnica text-cb-ink">
                    <Bottle className="size-3.5" />
                  </span>
                  {[label, clinic?.area.name].filter(Boolean).join(" · ")}
                </p>
                <div
                  className="cm-rise mt-6 [&_h1]:!font-sans [&_h1]:!text-[44px] [&_h1]:!font-extrabold [&_h1]:!leading-[1.02] [&_h1]:!tracking-[-0.035em] [&_h1]:!text-white sm:[&_h1]:!text-[60px] xl:[&_h1]:!text-[74px] short:[&_h1]:!text-[58px] [&_p:first-of-type]:!mt-4 [&_p:first-of-type]:!text-[18px] [&_p:first-of-type]:!font-semibold [&_p:first-of-type]:!text-cb-arnica-2 [&_p]:!text-white/70 [&_svg]:!text-cb-arnica-2"
                  style={delay(100)}
                >
                  {seo.heading}
                </div>
                {d.degreesLine && (
                  <p className="cm-rise mt-5 font-display text-[20px] font-semibold italic text-cb-cobalt-2" style={delay(180)}>
                    {d.degreesLine}
                  </p>
                )}
                {d.shortBio && (
                  <p className="cm-rise mt-4 max-w-xl text-[17px] leading-relaxed text-white/80" style={delay(240)}>
                    {d.shortBio}
                  </p>
                )}
                <div className="cm-rise mt-9 flex flex-wrap gap-3" style={delay(320)}>
                  <a href="#appointment" className="group inline-flex min-h-[56px] items-center gap-2 rounded-2xl bg-cb-arnica px-6 font-bold text-cb-ink shadow-cb-lg transition hover:bg-cb-arnica-2">
                    <CalendarCheck aria-hidden className="size-5" /> Book a consultation
                    <ArrowRight aria-hidden className="size-4 transition group-hover:translate-x-0.5" />
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl bg-white/10 px-6 font-semibold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20">
                      <Phone aria-hidden className="size-5 text-cb-arnica-2" /> Call the clinic
                    </a>
                  )}
                  {waHref && (
                    <a href={waHref} target="_blank" rel="noopener" aria-label="WhatsApp" className="inline-flex size-[56px] items-center justify-center rounded-2xl bg-[#25D366] text-white transition hover:-translate-y-0.5">
                      <MessageCircle aria-hidden className="size-6" />
                    </a>
                  )}
                </div>
              </div>

              {/* The prescription card: ℞, the portrait, and the doctor's details as on a dispensary label */}
              <div className="cb-card relative mx-auto w-[80%] max-w-[340px] lg:mx-0 lg:ml-auto lg:w-full">
                <Globules className="cb-float absolute -bottom-8 -left-10 hidden lg:block" />
                <div className="relative rounded-[30px] bg-cb-paper p-3 shadow-cb-lg ring-1 ring-white/40">
                  <div className="flex items-center justify-between px-2 pb-2.5 pt-0.5">
                    <span aria-hidden className="font-display text-[26px] font-semibold italic leading-none text-cb-cobalt">
                      ℞
                    </span>
                    <span className="rounded-full bg-cb-sky px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-cb-cobalt">{system}</span>
                  </div>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-cb-sky short:aspect-square">
                    <Portrait d={d} sizes="(min-width: 1024px) 320px, 80vw" priority big />
                  </div>
                  <div className="px-2 pb-1.5 pt-3.5">
                    <div aria-hidden className="cb-dots h-2 text-cb-cobalt/30" />
                    {d.registration.council ? (
                      <p className="mt-3 flex items-start gap-2.5">
                        <BadgeCheck aria-hidden className="mt-0.5 size-[18px] shrink-0 text-cb-sage" />
                        <span className="min-w-0 leading-tight">
                          <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-cb-cobalt">Registered with</span>
                          <span className="mt-0.5 block text-[13px] font-semibold text-cb-ink">{d.registration.council}</span>
                        </span>
                      </p>
                    ) : (
                      <p className="mt-3 text-[13px] font-semibold text-cb-ink">{label}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </HeroSlides>
        </section>

        {/* ── The practice at a glance ── */}
        {facts.length > 0 && (
          <div className="border-b border-cb-line bg-cb-paper px-4 sm:px-6">
            <dl className={cn("mx-auto grid max-w-[1200px] grid-cols-2 divide-cb-line", facts.length > 3 ? "lg:grid-cols-4 lg:divide-x" : facts.length === 3 ? "lg:grid-cols-3 lg:divide-x" : "lg:divide-x")}>
              {facts.map((f, i) => (
                <div key={f.key} className={cn("cm-reveal flex items-center gap-4 py-6 lg:px-8 lg:first:pl-0", i % 2 === 1 && "pl-4 lg:pl-8")} style={delay(i * 70)}>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-cb-sky text-cb-cobalt">
                    <f.icon aria-hidden className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-cb-muted">{f.label}</dt>
                    <dd className="mt-0.5 text-[16px]/[1.3] font-extrabold tracking-[-0.01em] text-cb-ink sm:text-[18px]/[1.3]">{f.value}</dd>
                  </span>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* ── About ── */}
        {shown("about") && (
        <Section id="about">
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
            <div className="cm-reveal relative mx-auto w-full max-w-[420px] lg:sticky lg:top-28">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[36px] bg-cb-sky shadow-cb-lg">
                <Image src={photos.feature.src} alt={photos.feature.alt} fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover" />
              </div>
              {d.practiceSinceYear && (
                <div className="absolute -bottom-6 -right-2 w-44 rounded-[20px] bg-cb-paper p-4 shadow-cb-lg ring-1 ring-cb-line sm:-right-6">
                  <p className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-cb-cobalt">
                    Practising since <Bottle className="size-4" />
                  </p>
                  <div aria-hidden className="cb-dots my-2 h-2 text-cb-line" />
                  <p className="text-[34px] font-extrabold leading-none tracking-[-0.03em] text-cb-ink">{d.practiceSinceYear}</p>
                </div>
              )}
            </div>
            <div className="min-w-0">
              <Heading id="about" tag="About" title="Meet" mark={drFirst} className="!max-w-none" />
              <div className="cm-reveal mt-7 text-[22px] font-semibold leading-snug tracking-[-0.01em] text-cb-ink sm:text-[25px]">{seo.intro}</div>
              {d.fullBioHtml && (
                <div
                  className="prose-bio mt-6 text-[17px] leading-[1.85] text-cb-text/80 [&_li]:flex [&_li]:items-center [&_li]:gap-2.5 [&_li]:rounded-full [&_li]:bg-cb-paper [&_li]:px-4 [&_li]:py-2 [&_li]:text-[15px] [&_li]:font-semibold [&_li]:text-cb-ink [&_li]:ring-1 [&_li]:ring-cb-line [&_li]:before:size-2 [&_li]:before:shrink-0 [&_li]:before:rounded-full [&_li]:before:bg-cb-arnica [&_li]:before:content-[''] [&_ul]:mt-6 [&_ul]:flex [&_ul]:!list-none [&_ul]:flex-wrap [&_ul]:gap-2 [&_ul]:!pl-0"
                  dangerouslySetInnerHTML={{ __html: d.fullBioHtml }}
                />
              )}
              {(specialties.length > 0 || d.degreesLine) && (
                <dl className="mt-8 grid gap-px overflow-hidden rounded-[24px] bg-cb-line ring-1 ring-cb-line sm:grid-cols-2">
                  {specialties.length > 0 && (
                    <div className="bg-cb-paper p-5">
                      <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-cb-cobalt">Practice</dt>
                      <dd className="mt-1 font-semibold text-cb-ink">{[d.systemLabel, ...specialties].filter(Boolean).join(" · ")}</dd>
                    </div>
                  )}
                  {d.degreesLine && (
                    <div className="bg-cb-paper p-5">
                      <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-cb-cobalt">Qualifications</dt>
                      <dd className="mt-1 font-semibold text-cb-ink">{d.degreesLine}</dd>
                    </div>
                  )}
                </dl>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-cb-cobalt px-6 font-bold text-white transition hover:bg-cb-navy">
                  Book a consultation <ArrowRight aria-hidden className="size-4 text-cb-arnica-2" />
                </a>
                <a href={cardHref} className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-white px-6 font-semibold text-cb-ink ring-1 ring-cb-line transition hover:ring-cb-cobalt">
                  <IdCard aria-hidden className="size-5 text-cb-cobalt" /> Digital visiting card
                </a>
              </div>
            </div>
          </div>
        </Section>
        )}

        {/* ── How the case is taken ── */}
        {shown("case") && (
        <Section id="case" className="bg-cb-ice">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Heading id="case" tag="Your first consultation" title="Your whole story," mark="written down" long lead="A homoeopathic case history goes well beyond the complaint. These are the parts of it; choose one to see what you may be asked." />
            <p className="cm-reveal flex max-w-xs items-center gap-3 text-[15px] font-semibold text-cb-ink lg:pb-2">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-cb-paper text-cb-cobalt ring-1 ring-cb-line">
                <Clock aria-hidden className="size-5" />
              </span>
              The first visit takes 45 minutes to an hour.
            </p>
          </div>
          <div className="cm-reveal mt-12">
            <CaseSheet />
          </div>
        </Section>
        )}

        {/* ── Recent and long-standing problems; the course of follow-ups ── */}
        {shown("course") && (
        <Section id="course">
          <Heading id="course" tag="The course of care" title="Recent illness, or a" mark="long-standing" after="problem" long lead="The two are seen differently: how long the visit takes, and how soon you come back." />
          <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
            {CARE_KINDS.map((k, i) => (
              <div key={k.key} className={cn("cm-reveal flex flex-col rounded-[30px] p-6 sm:p-8", i === 0 ? "bg-cb-arnica-soft" : "bg-cb-ink text-white")} style={delay(i * 90)}>
                <span className={cn("flex size-12 items-center justify-center rounded-2xl", i === 0 ? "bg-cb-paper text-cb-arnica-ink" : "bg-white/10 text-cb-arnica-2")}>
                  {i === 0 ? <Wind aria-hidden className="size-6" /> : <Stethoscope aria-hidden className="size-6" />}
                </span>
                <h3 className={cn("mt-5 text-[26px] font-extrabold tracking-[-0.02em]", i === 0 ? "text-cb-ink" : "text-white")}>{k.name}</h3>
                <p className={cn("mt-1 font-display text-[17px] italic", i === 0 ? "text-cb-arnica-ink" : "text-cb-cobalt-2")}>{k.examples}</p>
                <p className={cn("mt-4 text-[16px] leading-relaxed", i === 0 ? "text-cb-text/80" : "text-white/75")}>{k.text}</p>
                <p className={cn("mt-auto flex items-center gap-2 pt-6 text-[14px] font-bold", i === 0 ? "text-cb-ink" : "text-cb-arnica-2")}>
                  <CalendarCheck aria-hidden className="size-4" /> {k.visits}
                </p>
              </div>
            ))}
          </div>
          <ol className="relative mt-14 grid grid-cols-[minmax(0,1fr)] gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            <span aria-hidden className="cb-dots absolute left-6 right-6 top-6 hidden h-2 text-cb-cobalt/35 lg:block" />
            {FOLLOW_UP_STEPS.map((s, i) => (
              <li key={s.title} className="cm-reveal relative" style={delay(i * 90)}>
                <span className="relative flex size-12 items-center justify-center rounded-full bg-cb-cobalt text-[17px] font-extrabold text-white ring-[6px] ring-cb-porcelain">{i + 1}</span>
                <p className="mt-4 text-[12px] font-bold uppercase tracking-[0.16em] text-cb-arnica-ink">{s.time}</p>
                <p className="mt-1 text-[19px] font-extrabold tracking-[-0.01em] text-cb-ink">{s.title}</p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-cb-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </Section>
        )}

        {/* ── How a medicine is made and labelled; the forms it comes in ── */}
        {shown("medicines") && (
        <section id="medicines" aria-labelledby="medicines-title" className="relative scroll-mt-20 overflow-hidden bg-cb-ink px-4 py-20 text-white sm:px-6 lg:py-28">
          <Bottle className="pointer-events-none absolute -right-20 -top-6 size-[420px] text-white/[0.03]" />
          <div className="relative mx-auto max-w-[1200px]">
            <Heading id="medicines" tag="Your medicine" title="What the number on the" mark="label" after="means" light long lead="A homoeopathic medicine is labelled with its name and its potency: how many times it was diluted and shaken. Choose a potency to read what it means." />
            <div className="cm-reveal mt-12">
              <PotencyScale />
            </div>
            <p className="cm-reveal mt-4 max-w-3xl text-[14px] leading-relaxed text-white/55">The doctor chooses the medicine and its potency for you. Medicines are made in licensed pharmacies to the standards of the Homoeopathic Pharmacopoeia of India.</p>

            <h3 className="cm-reveal mt-16 text-[13px] font-bold uppercase tracking-[0.2em] text-cb-arnica-2">The forms it comes in</h3>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {MEDICINE_FORMS.map((f, i) => {
                const Icon = FORM_ICON[f.key];
                return (
                  <li key={f.key} className="cm-reveal flex gap-4 rounded-[24px] bg-white/[0.05] p-5 ring-1 ring-white/10" style={delay((i % 3) * 70)}>
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-cb-cobalt text-white">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[18px] font-extrabold">{f.name}</span>
                      <span className="mt-1 block text-[15px] leading-relaxed text-white/70">{f.text}</span>
                      <span className="mt-2 block text-[13px] font-semibold text-cb-cobalt-2">{f.how}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
        )}

        {/* ── Homoeopathy in India ── */}
        <section aria-labelledby="india-title" className="bg-cb-arnica-soft px-4 py-16 sm:px-6 lg:py-20">
          <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,0.35fr)_minmax(0,0.65fr)] lg:items-center">
            <div className="cm-reveal">
              <Eyebrow>Homoeopathy in India</Eyebrow>
              <h2 id="india-title" className="mt-3 text-[28px]/[1.15] font-extrabold tracking-[-0.025em] text-cb-ink sm:text-[34px]/[1.12]">
                A recognised system, with its own <Key>standards</Key>
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-cb-text/75">One of the AYUSH systems under the Ministry of Ayush, practised by registered homoeopathic doctors.</p>
            </div>
            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {HOMOEO_FACTS.map((f, i) => (
                <div key={f.big} className="cm-reveal rounded-[22px] bg-cb-paper p-5 shadow-cb" style={delay(i * 70)}>
                  <dt className="text-[30px] font-extrabold leading-none tracking-[-0.03em] text-cb-cobalt">{f.big}</dt>
                  <dd className="mt-3 text-[14px] leading-relaxed text-cb-text/80">{f.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── The care on offer, as remedy labels ── */}
        {shown("care") && services.length > 0 && (
          <Section id="care">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="care" tag="Care" title="What the clinic" mark="offers" />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-cb-muted lg:pb-2">Every course begins with a consultation. Open a card to read what it involves.</p>
            </div>
            <ul className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s, i) => (
                <li key={s.name} className="cm-reveal min-w-0" style={delay((i % 3) * 60)}>
                  <details className="cb-open group h-full overflow-hidden rounded-[24px] bg-cb-paper ring-1 ring-cb-line transition open:shadow-cb hover:ring-cb-cobalt/40 [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex cursor-pointer list-none flex-col p-5">
                      <span className="flex items-center justify-between gap-3">
                        <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em]", s.consult ? "bg-cb-cobalt text-white" : "bg-cb-sage-soft text-cb-sage")}>{s.consult ? "Consultation" : "Care"}</span>
                        <span className="text-[12px] font-bold tabular-nums text-cb-muted">No. {String(i + 1).padStart(2, "0")}</span>
                      </span>
                      <span className="mt-4 flex items-start justify-between gap-3">
                        <span className="min-w-0 text-[19px]/[1.25] font-extrabold tracking-[-0.01em] text-cb-ink">{s.name}</span>
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-cb-ice text-cb-cobalt transition group-open:rotate-45 group-open:bg-cb-cobalt group-open:text-white">
                          <Plus aria-hidden className="size-4" />
                        </span>
                      </span>
                      <span aria-hidden className="cb-dots mt-4 block h-2 text-cb-line" />
                    </summary>
                    <div className="-mt-1 px-5 pb-5 text-[15px] leading-relaxed text-cb-muted">{s.text}</div>
                  </details>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* ── What patients come for ── */}
        {shown("conditions") && areas.length > 0 && (
          <Section id="conditions" className="bg-cb-ice">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:items-end lg:gap-16">
              <Heading id="conditions" tag="Conditions" title="What patients" mark="come for" lead="Seen at the clinic, often alongside the care of your other doctors. Bring their reports and prescriptions. Choose an area to narrow the list." />
              <div className="cm-reveal relative hidden aspect-[16/10] overflow-hidden rounded-[28px] shadow-cb lg:block">
                <Image src={photos.side.src} alt={photos.side.alt} fill sizes="380px" className="object-cover" />
              </div>
            </div>
            <div className="cm-reveal mt-10">
              <ConditionFilter groups={areas} />
            </div>
          </Section>
        )}

        {/* ── Taking the medicines ── */}
        {shown("taking") && (
        <Section id="taking">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] lg:gap-16">
            <div className="min-w-0">
              <Heading id="taking" tag="Good to know" title="Taking your" mark="medicine" lead="The usual advice for homoeopathic medicines. Your own instructions are written on your prescription." />
              <Globules className="cm-reveal cb-float mt-10 hidden lg:block" n={6} />
            </div>
            <ul className="grid min-w-0 gap-3 sm:grid-cols-2">
              {TAKING_CARE.map((t, i) => {
                const Icon = CARE_ICON[t.key];
                return (
                  <li key={t.key} className="cm-reveal rounded-[24px] bg-cb-paper p-5 ring-1 ring-cb-line" style={delay((i % 2) * 70)}>
                    <span className="flex items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-cb-sage-soft text-cb-sage">
                        <Icon aria-hidden className="size-5" />
                      </span>
                      <span className="text-[17px] font-extrabold text-cb-ink">{t.title}</span>
                    </span>
                    <p className="mt-3 text-[15px] leading-relaxed text-cb-muted">{t.text}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </Section>
        )}

        {/* ── Alongside other care, over a full-width photo of globules ── */}
        <section id="alongside" aria-labelledby="alongside-title" className="relative isolate scroll-mt-20 overflow-hidden px-4 py-20 text-white sm:px-6 lg:py-28">
          <Image src={photos.band.src} alt={photos.band.alt} fill sizes="100vw" className="-z-20 object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-cb-ink/[0.86]" />
          <div className="relative mx-auto max-w-[1200px]">
            <Heading id="alongside" tag="Your safety" title="Alongside your other care," mark="never instead" light long className="!max-w-4xl" />
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ALONGSIDE.map((s, i) => (
                <li key={s.title} className={cn("cm-reveal rounded-[24px] p-6 ring-1 backdrop-blur", i === ALONGSIDE.length - 1 ? "bg-cb-arnica text-cb-ink ring-cb-arnica" : "bg-white/[0.08] ring-white/15")} style={delay(i * 70)}>
                  <span className={cn("flex size-11 items-center justify-center rounded-2xl", i === ALONGSIDE.length - 1 ? "bg-cb-ink text-cb-arnica-2" : "bg-cb-cobalt text-white")}>
                    {i === ALONGSIDE.length - 1 ? <ShieldAlert aria-hidden className="size-5" /> : <Check aria-hidden className="size-5" />}
                  </span>
                  <p className="mt-5 text-[19px] font-extrabold">{s.title}</p>
                  <p className={cn("mt-2 text-[15px] leading-relaxed", i === ALONGSIDE.length - 1 ? "text-cb-ink/80" : "text-white/75")}>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Credentials ── */}
        {shown("credentials") && hasCredentials && (
          <Section id="credentials" className="bg-cb-paper">
            <Heading id="credentials" tag="Credentials" title="Training and" mark="registration" lead={`Where ${drFirst} studied, the council that registers the practice, and the societies ${drFirst} belongs to.`} />
            <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-3">
              {study.length > 0 && (
                <div className="cm-reveal min-w-0 rounded-[28px] bg-cb-porcelain p-6 ring-1 ring-cb-line sm:p-7">
                  <p className="flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.18em] text-cb-cobalt">
                    <GraduationCap aria-hidden className="size-5" /> Education
                  </p>
                  <ol className="mt-5 space-y-5">
                    {study.map((q) => (
                      <li key={`${q.degree}-${q.year}`} className="relative pl-6">
                        <span aria-hidden className="cb-globule absolute left-0 top-1.5 size-3" />
                        {q.year && <p className="text-[13px] font-bold tabular-nums text-cb-arnica-ink">{q.year}</p>}
                        <p className="text-[19px]/[1.25] font-extrabold tracking-[-0.01em] text-cb-ink">{q.degree}</p>
                        {q.specialization && !q.degree.includes(q.specialization) && <p className="mt-0.5 font-display text-[15px] italic text-cb-cobalt">{q.specialization}</p>}
                        <p className="mt-1 text-[15px] text-cb-muted">{q.institute}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {d.registration.council && (
                <div className="cm-reveal flex min-w-0 flex-col rounded-[28px] bg-cb-cobalt p-6 text-white sm:p-7" style={delay(80)}>
                  <p className="flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.18em] text-cb-arnica-2">
                    <BadgeCheck aria-hidden className="size-5" /> Registration
                  </p>
                  <p className="mt-5 text-[22px]/[1.25] font-extrabold tracking-[-0.01em]">{d.registration.council}</p>
                  <dl className="mt-5 space-y-3 text-[15px]">
                    {d.registration.number && (
                      <div>
                        <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">Registration no.</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums">{d.registration.number}</dd>
                      </div>
                    )}
                    {d.registration.nmrId && (
                      <div>
                        <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">NMR ID</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums">{d.registration.nmrId}</dd>
                      </div>
                    )}
                    {d.registration.year && (
                      <div>
                        <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">Registered in</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums">{d.registration.year}</dd>
                      </div>
                    )}
                  </dl>
                  <div aria-hidden className="cb-dots mt-auto h-2 pt-6 text-white/30" />
                </div>
              )}
              {honours.length > 0 && (
                <div className="cm-reveal min-w-0 rounded-[28px] bg-cb-porcelain p-6 ring-1 ring-cb-line sm:p-7" style={delay(160)}>
                  <p className="flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.18em] text-cb-cobalt">
                    <Award aria-hidden className="size-5" /> Memberships and awards
                  </p>
                  <ul className="mt-5 space-y-4">
                    {honours.map((h) => (
                      <li key={h.key} className="flex gap-3">
                        <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full", h.kind === "award" ? "bg-cb-arnica text-cb-ink" : "bg-cb-sage-soft text-cb-sage")}>
                          {h.kind === "award" ? <Award aria-hidden className="size-4" /> : <Users aria-hidden className="size-4" />}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-semibold leading-snug text-cb-ink">{h.title}</span>
                          <span className="block text-[14px] text-cb-muted">{[h.detail, h.year && (h.kind === "member" ? `Since ${h.year}` : h.year)].filter(Boolean).join(" · ")}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {d.publications.length > 0 && (
              <div className="cm-reveal mt-10">
                <h3 className="flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.18em] text-cb-cobalt">
                  <BookOpen aria-hidden className="size-5" /> Publications
                </h3>
                <ul className="mt-3 divide-y divide-cb-line border-y border-cb-line">
                  {d.publications.map((p) => (
                    <li key={p.title} className="py-4">
                      {p.url ? (
                        <a href={p.url} target="_blank" rel="noopener" className="font-semibold text-cb-ink underline-offset-4 hover:underline">
                          {p.title}
                        </a>
                      ) : (
                        <span className="font-semibold text-cb-ink">{p.title}</span>
                      )}
                      <span className="block text-sm text-cb-muted">{[p.journal, p.year].filter(Boolean).join(", ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Section>
        )}

        {/* ── Clinics ── */}
        {d.clinics.length > 0 && (
          <Section id="clinics">
            <Heading id="clinics" tag="Clinics" title="Where to" mark="find us" lead={mainClinics.length > 1 ? `${drFirst} sees patients at ${mainClinics.length} clinics, each with its own days.` : "The clinic's address and its week."} />
            <div className="cm-reveal mt-10">
              <ClinicCards clinics={mainClinics} />
            </div>
            <VisitingHospitals hospitals={visiting} />
          </Section>
        )}

        {/* ── Appointment ── */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative scroll-mt-20 bg-cb-sky/70 px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="cm-reveal rounded-[34px] bg-cb-paper p-6 shadow-cb-lg ring-1 ring-cb-line sm:p-10">
              <Eyebrow>Appointments</Eyebrow>
              <h2 id="appointment-title" className="mt-4 text-[36px]/[1.08] font-extrabold tracking-[-0.03em] text-cb-ink sm:text-[46px]/[1.05]">
                Book a <Key>consultation</Key>
              </h2>
              <p className="mb-7 mt-3 text-[16px] text-cb-muted">Send a request and the clinic will call you back to confirm a time. Fields marked * are needed.</p>
              <AppointmentForm doctorId={d.id} doctorName={d.fullName} clinics={formClinics} />
            </div>
            <aside className="cm-reveal flex flex-col gap-4" style={delay(80)}>
              <div className="rounded-[30px] bg-cb-ink p-6 text-white sm:p-8">
                <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-cb-arnica-2">Bring with you</p>
                <ul className="mt-4 space-y-3 text-[15px] text-white/85">
                  {["Recent reports and prescriptions", "Every medicine you take, homoeopathic and home remedies too", "A note of when the complaint began and what changes it", "For a child: the vaccination card"].map((t) => (
                    <li key={t} className="flex gap-3">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-cb-arnica-2" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              {clinic && (
                <div className="rounded-[30px] bg-cb-paper p-6 ring-1 ring-cb-line sm:p-8">
                  <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-cb-cobalt">{d.clinics.length > 1 ? "Main clinic" : "Clinic"}</p>
                  <p className="mt-1.5 text-[21px] font-extrabold tracking-[-0.01em] text-cb-ink">{clinic.name}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-cb-text/80">{clinic.fullAddress}</p>
                  {hours && (
                    <p className="mt-3 flex gap-2 text-sm leading-relaxed text-cb-ink">
                      <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-cb-cobalt" />
                      {hours}
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {phone && (
                      <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-cb-cobalt px-5 text-sm font-bold text-white transition hover:bg-cb-navy">
                        <Phone aria-hidden className="size-4 text-cb-arnica-2" /> {formatPhone(phone)}
                      </a>
                    )}
                    {waHref && (
                      <a href={waHref} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-cb-porcelain px-5 text-sm font-semibold text-cb-ink ring-1 ring-cb-line transition hover:ring-cb-cobalt">
                        <MessageCircle aria-hidden className="size-4 text-[#1a9e4b]" /> WhatsApp
                      </a>
                    )}
                  </div>
                  {d.email && (
                    <a href={`mailto:${d.email}`} className="mt-4 flex items-center gap-2 break-all text-sm font-semibold text-cb-ink hover:underline">
                      <Mail aria-hidden className="size-4 shrink-0 text-cb-cobalt" /> {d.email}
                    </a>
                  )}
                </div>
              )}
            </aside>
          </div>
        </section>

        {/* ── Beyond the clinic ── */}
        {shown("beyond") && ((d.interests.length > 0 || d.interestsPhoto || story)) && (
          <Section id="beyond">
            <div className={cn("grid grid-cols-[minmax(0,1fr)] items-start gap-14", d.interestsPhoto && "lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20")}>
              {d.interestsPhoto && (
                <figure className="cm-reveal mx-auto w-full max-w-[380px] lg:sticky lg:top-28">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[36px] bg-cb-sky shadow-cb-lg">
                    <Image src={d.interestsPhoto.url} alt={d.interestsPhoto.alt} fill sizes="(min-width: 1024px) 360px, 90vw" className="object-cover" />
                  </div>
                  {d.interestsPhoto.caption && <figcaption className="mt-5 text-center font-display text-[17px] italic text-cb-cobalt">{d.interestsPhoto.caption}</figcaption>}
                </figure>
              )}
              <div className="min-w-0">
                <Heading id="beyond" tag="Beyond the clinic" title={story?.title ?? "Away from the clinic"} long={(story?.title.length ?? 0) > 26} lead={`What keeps ${drFirst} going outside clinic hours.`} />
                {d.interests.length > 0 && (
                  <ul className="cm-reveal mt-6 flex flex-wrap gap-2">
                    {d.interests.map((it, i) => (
                      <li key={it} className={cn("rounded-full px-4 py-2 text-sm font-semibold text-cb-ink", i % 3 === 0 ? "bg-cb-sky" : i % 3 === 1 ? "bg-cb-arnica-soft" : "bg-cb-sage-soft")}>
                        {it}
                      </li>
                    ))}
                  </ul>
                )}
                {story && (
                  <article aria-label={story.title} className="cm-reveal mt-8">
                    <StoryBody
                      blocks={story.blocks}
                      className="text-[17px] leading-[1.85] text-cb-text/80 [&>*+*]:mt-5 [&>h4:first-child]:!mt-0"
                      first="font-display text-[21px] leading-relaxed text-cb-ink"
                      heading="font-extrabold text-cb-ink"
                      bold="font-bold text-cb-ink"
                      marker="marker:text-cb-cobalt"
                    />
                  </article>
                )}
              </div>
            </div>
          </Section>
        )}

        {/* ── Health tips ── */}
        {tips.length > 0 && (
          <Section id="health-tips" className="bg-cb-paper">
            <Heading id="health-tips" tag="Health tips" title="Good to" mark="know" lead="Short, general health information. Not a substitute for a consultation." />
            <HealthTipsSection tips={tips} />
          </Section>
        )}

        {/* ── Gallery ── */}
        {shown("gallery") && d.gallery.length > 0 && (
          <Section id="gallery">
            <Heading id="gallery" tag="Photos" title="At the" mark="clinic" />
            <div className="cm-reveal mt-10">
              <Gallery images={d.gallery} />
            </div>
          </Section>
        )}

        {/* ── FAQ ── */}
        {shown("faq") && faq.length > 0 && (
          <Section id="faq" className="bg-cb-paper">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
              <div className="min-w-0">
                <Heading id="faq" tag="Questions" title="Before" mark="you come" lead="Not answered here? Call or message the clinic." />
                {phone && (
                  <a href={`tel:+${phone}`} className="cm-reveal mt-8 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-cb-cobalt px-6 font-bold text-white transition hover:bg-cb-navy">
                    <Phone aria-hidden className="size-4 text-cb-arnica-2" /> {formatPhone(phone)}
                  </a>
                )}
              </div>
              <div className="min-w-0 space-y-3">
                {faq.map((f, i) => (
                  <details key={f.q} className="cb-open cm-reveal group rounded-[22px] bg-cb-porcelain ring-1 ring-cb-line open:bg-cb-ice [&_summary::-webkit-details-marker]:hidden" open={i === 0}>
                    <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-4 px-5 py-4 text-[17px] font-bold text-cb-ink">
                      <span aria-hidden className="cb-globule size-3 shrink-0" />
                      <span className="flex-1">{f.q}</span>
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cb-paper text-cb-cobalt ring-1 ring-cb-line transition group-open:rotate-45 group-open:bg-cb-cobalt group-open:text-white group-open:ring-cb-cobalt">
                        <Plus aria-hidden className="size-4" />
                      </span>
                    </summary>
                    <div className="px-5 pb-6 pl-12 pr-14 leading-relaxed text-cb-text/80">{f.a}</div>
                  </details>
                ))}
              </div>
            </div>
          </Section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative overflow-hidden bg-cb-ink px-4 text-white sm:px-6">
        <Bottle className="pointer-events-none absolute -right-16 top-10 size-[360px] text-white/[0.03]" />
        <div className="relative mx-auto max-w-[1200px] pt-16">
          <div className="relative flex flex-col gap-6 overflow-hidden rounded-[32px] bg-cb-cobalt p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <Globules className="pointer-events-none absolute -right-2 -top-3 opacity-40" />
            <p className="relative max-w-2xl text-[30px]/[1.1] font-extrabold tracking-[-0.03em] sm:text-[42px]/[1.06]">
              Begin with your <Key light>story.</Key>
            </p>
            <div className="relative flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-cb-arnica px-6 font-bold text-cb-ink transition hover:bg-cb-arnica-2">
                <CalendarCheck aria-hidden className="size-[18px]" /> Book
              </a>
              {phone && (
                <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-white/10 px-6 font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20">
                  <Phone aria-hidden className="size-[18px] text-cb-arnica-2" /> Call now
                </a>
              )}
            </div>
          </div>

          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.15fr_0.65fr_1.45fr_1.05fr]">
            <div>
              <p className="flex items-center gap-2.5 text-[19px] font-extrabold">
                <span className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-cb-arnica-2">
                  <Bottle className="size-[18px]" />
                </span>
                {d.fullName}
              </p>
              <p className="mt-2 text-[13px] font-semibold text-cb-cobalt-2">{label}</p>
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
                    <Phone aria-hidden className="size-4 text-cb-arnica-2" />
                    <a href={`tel:+${phone}`} className="hover:text-white">
                      {formatPhone(phone)}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-cb-arnica-2" />
                    <a href={`mailto:${d.email}`} className="break-words hover:text-white">
                      {d.email}
                    </a>
                  </li>
                )}
                {clinic && (
                  <li className="flex gap-2.5">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-cb-arnica-2" />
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
            <p>Information provided by the doctor. Homoeopathy is used alongside, not instead of, other medical care. In a medical emergency, call 108 or go to the nearest hospital.</p>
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
          className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-cb-lg transition hover:scale-105 sm:flex"
        >
          <MessageCircle aria-hidden className="size-7" />
        </a>
      )}
    </div>
  );
}
