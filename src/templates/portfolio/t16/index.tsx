import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Baby,
  BadgeCheck,
  BookOpen,
  Brain,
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
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  Plus,
  ShieldAlert,
  Sparkles,
  SunMedium,
  Tablets,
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
  type HomoeoArea,
} from "@/templates/shared/homoeopathy";
import type { PortfolioTemplateProps, PublicDoctor } from "@/templates/types";
import { ClinicCards } from "./ClinicCards";
import { CareSwitch, CaseWheel, PotencySlider } from "./Interactive";
import { Eyebrow, Flower, initials, Key, Mortar } from "./Marks";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Doctor design "Iris" (slot t16), homoeopathic doctors' design 2. A quiet
 * practice in a garden of remedies: deep aubergine and iris violet on lilac
 * mist and cream, with calendula orange and a leaf green; serif headings
 * whose key word is an iris italic over a lavender swipe; a mortar-and-
 * pestle mark.
 *
 * cream nav → hero: on light petals of colour, the name and buttons at the
 * left with the practice at a glance under them; at the right the doctor's
 * portrait in a tall arch, with a reel of remedy photos gliding past it
 * (across, on phones) → about → the case history as a flower of eight
 * petals → recent illness or a long-standing problem (a switch, with the
 * visits on a line of weeks) and the course of follow-ups → the potency
 * slider and its bottle, and the forms medicines come in, on a shelf →
 * homoeopathy in India as a line of dates → the care on offer as an index
 * → what patients come for, by area → taking the medicine, beside a photo
 * of globules → alongside other care, and when it is urgent → credentials
 * as one line of years → clinics → appointment → beyond the clinic →
 * health tips → gallery → FAQ → footer.
 *
 * Photos: always the homoeopathy set (a category design keeps its category's
 * photos), with the doctor's own in place of any they replaced; without a
 * portrait the arch shows the initials. Every section hides itself when its
 * data is empty. Presentation only: H1, intro and JSON-LD come from the
 * shared wrapper. Shared widgets are re-coloured by `.ir-theme`.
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
const AREA_ICON: Record<HomoeoArea, typeof Pill> = { skin: Sparkles, breathing: Wind, digestion: Leaf, women: HeartPulse, children: Baby, joints: Hand, mind: Brain, other: Plus };

const delay = (ms: number) => ({ ["--cm-delay" as string]: `${ms}ms` });

function Section({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28", className)}>
      <div className="relative mx-auto max-w-[1200px]">{children}</div>
    </section>
  );
}

/** Section heading: a calendula-stroke label, then a serif title whose `mark` word is an iris italic over a lavender swipe. */
function Heading({ id, tag, title, mark, after, lead, light, center, long, className }: { id: string; tag: string; title: string; mark?: string; after?: string; lead?: string; light?: boolean; center?: boolean; long?: boolean; className?: string }) {
  return (
    <div className={cn("cm-reveal max-w-2xl", center && "mx-auto text-center", className)}>
      <Eyebrow light={light} center={center}>
        {tag}
      </Eyebrow>
      <h2
        id={`${id}-title`}
        className={cn("mt-4 break-words font-display font-semibold tracking-[-0.02em]", long ? "text-[32px]/[1.12] sm:text-[44px]/[1.08]" : "text-[38px]/[1.06] sm:text-[54px]/[1.03]", light ? "text-white" : "text-ir-ink")}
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
      {lead && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/70" : "text-ir-muted")}>{lead}</p>}
    </div>
  );
}

/** The doctor's portrait, or their initials on lilac. */
function Portrait({ d, sizes, priority, className }: { d: PublicDoctor; sizes: string; priority?: boolean; className?: string }) {
  return d.photo ? (
    <Image src={d.photo.url} alt={d.photo.alt} fill priority={priority} sizes={sizes} className={cn("object-cover object-top", className)} />
  ) : (
    <span aria-hidden className="flex h-full items-center justify-center bg-ir-lilac font-display text-[80px] font-semibold text-ir-iris">
      {initials(d.fullName)}
    </span>
  );
}

/** Remedy photos gliding past the portrait: up on wide screens, across on phones. Two copies make the loop seamless; the second is hidden from screen readers. */
function Reel({ slides }: { slides: { src: string; alt: string; caption?: string }[] }) {
  const copy = (hidden: boolean) =>
    slides.map((s, i) => (
      <figure key={`${hidden ? "b" : "a"}-${i}`} aria-hidden={hidden || undefined} className="relative h-[150px] w-[200px] shrink-0 overflow-hidden rounded-[26px] bg-ir-lilac shadow-ir sm:h-[170px] sm:w-[230px] lg:h-[200px] lg:w-full">
        <Image src={s.src} alt={hidden ? "" : s.alt} fill sizes="(min-width: 1024px) 170px, 230px" priority={!hidden && i === 0} className="object-cover" />
        {s.caption && <figcaption className="absolute bottom-2.5 left-2.5 rounded-full bg-ir-cream/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ir-ink backdrop-blur">{s.caption}</figcaption>}
      </figure>
    ));
  return (
    <div className="ir-reel-box relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] lg:[mask-image:linear-gradient(180deg,transparent,#000_10%,#000_90%,transparent)]">
      <div className="ir-reel flex w-max gap-4 lg:absolute lg:inset-x-0 lg:top-0 lg:w-full lg:flex-col">
        {copy(false)}
        {copy(true)}
      </div>
    </div>
  );
}

export default function IrisPortfolio({ doctor: d, seo }: PortfolioTemplateProps) {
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
  const urgent = ALONGSIDE[ALONGSIDE.length - 1];
  const hours = clinic ? openDaysSummary(clinic.timings).replace(/ \| /g, " · ") : "";

  const services = d.services.map((s) => ({ name: s.name, text: describeService(s.name, s.description).text, consult: /consult|follow|case|online|video|tele/i.test(s.name) }));
  const serviceLists = [
    { key: "consult", title: "Consultations", items: services.filter((s) => s.consult) },
    { key: "care", title: "Care", items: services.filter((s) => !s.consult) },
  ].filter((l) => l.items.length);
  const areas = HOMOEO_AREA_ORDER.map((a) => ({ key: a, label: HOMOEO_AREA_LABEL[a], items: d.conditionsTreated.filter((c) => homoeoArea(c) === a) })).filter((a) => a.items.length);

  // Credentials as one line of years: studies, registration, memberships and awards together.
  const milestones = [
    ...d.qualifications.map((q) => ({ key: `q-${q.degree}-${q.year}`, kind: "study" as const, year: q.year, title: q.degree, sub: q.specialization && !q.degree.includes(q.specialization) ? q.specialization : undefined, detail: q.institute })),
    ...(d.registration.council ? [{ key: "reg", kind: "reg" as const, year: d.registration.year, title: `Registered with the ${d.registration.council}`, sub: undefined, detail: [d.registration.number && `Reg. no. ${d.registration.number}`, d.registration.nmrId && `NMR ID ${d.registration.nmrId}`].filter(Boolean).join(" · ") || undefined }] : []),
    ...d.memberships.map((m) => ({ key: `m-${m.name}`, kind: "member" as const, year: m.since, title: m.name, sub: undefined, detail: "Member" })),
    ...d.awards.map((a) => ({ key: `a-${a.title}`, kind: "award" as const, year: a.year, title: a.title, sub: undefined, detail: a.awardingBody })),
  ].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
  const hasCredentials = milestones.length > 0 || d.publications.length > 0;
  const MILESTONE_ICON = { study: GraduationCap, reg: BadgeCheck, member: Users, award: Award } as const;

  const facts = [
    ...(years && years > 0 ? [{ key: "years", label: "In practice", value: <CountUp value={years} suffix=" years" /> }] : []),
    ...(mainClinics.length ? [{ key: "clinics", label: mainClinics.length > 1 ? `${mainClinics.length} clinics` : "Clinic", value: mainClinics.map((c) => c.area.name).join(" · ") }] : []),
    ...(clinic && typeof clinic.fee === "number" ? [{ key: "fee", label: "Consultation", value: `₹${clinic.fee.toLocaleString("en-IN")}` }] : []),
    ...(d.languages.length ? [{ key: "lang", label: "Speaks", value: d.languages.slice(0, 3).join(", ") }] : []),
  ].slice(0, 3);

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
    <div id="ir-top" className="ir-theme overflow-x-clip bg-ir-cream font-sans text-ir-text">
      <RevealObserver rootId="ir-top" />
      <Nav name={d.fullName} label={label} links={nav} phone={phone} />

      <main>
        {/* ── Hero: the doctor's words at the left; the portrait arch and a reel of remedy photos at the right ── */}
        <section id="top" aria-label="Introduction" className="ir-petals relative overflow-hidden">
          <Flower className="ir-spin pointer-events-none absolute -left-16 top-24 hidden size-56 text-ir-lilac lg:block" />
          <div className="relative mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 pb-14 pt-10 sm:px-6 lg:min-h-[min(calc(100svh-76px),820px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 lg:pb-16 lg:pt-8">
            <div className="min-w-0">
              <p className="cm-rise inline-flex items-center gap-2.5 rounded-full bg-ir-paper py-1.5 pl-1.5 pr-4 text-[12px] font-bold uppercase tracking-[0.18em] text-ir-plum shadow-ir ring-1 ring-ir-line">
                <span className="flex size-7 items-center justify-center rounded-full bg-ir-calendula-soft text-ir-calendula-ink">
                  <Flower className="size-4" />
                </span>
                {[label, clinic?.area.name].filter(Boolean).join(" · ")}
              </p>
              <div
                className="cm-rise mt-7 [&_h1]:!font-display [&_h1]:!text-[46px] [&_h1]:!font-semibold [&_h1]:!leading-[1.02] [&_h1]:!tracking-[-0.025em] [&_h1]:!text-ir-ink sm:[&_h1]:!text-[64px] xl:[&_h1]:!text-[78px] short:[&_h1]:!text-[60px] [&_p:first-of-type]:!mt-4 [&_p:first-of-type]:!text-[18px] [&_p:first-of-type]:!font-semibold [&_p:first-of-type]:!text-ir-iris [&_p]:!text-ir-muted [&_svg]:!text-ir-calendula-ink"
                style={delay(100)}
              >
                {seo.heading}
              </div>
              {d.degreesLine && (
                <p className="cm-rise mt-5 inline-block rounded-xl bg-ir-lilac/70 px-3 py-1.5 font-display text-[19px] italic text-ir-plum" style={delay(180)}>
                  {d.degreesLine}
                </p>
              )}
              {d.shortBio && (
                <p className="cm-rise mt-5 max-w-xl text-[17px] leading-relaxed text-ir-text/80" style={delay(240)}>
                  {d.shortBio}
                </p>
              )}
              <div className="cm-rise mt-8 flex flex-wrap gap-3" style={delay(320)}>
                <a href="#appointment" className="group inline-flex min-h-[56px] items-center gap-2 rounded-full bg-ir-ink pl-6 pr-2 font-bold text-white shadow-ir-lg transition hover:bg-ir-plum">
                  Book a consultation
                  <span className="flex size-10 items-center justify-center rounded-full bg-ir-calendula text-ir-ink transition group-hover:translate-x-0.5">
                    <ArrowRight aria-hidden className="size-4" />
                  </span>
                </a>
                {phone && (
                  <a href={`tel:+${phone}`} className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-ir-paper px-6 font-semibold text-ir-ink ring-1 ring-ir-line transition hover:ring-ir-iris">
                    <Phone aria-hidden className="size-5 text-ir-iris" /> Call the clinic
                  </a>
                )}
                {waHref && (
                  <a href={waHref} target="_blank" rel="noopener" aria-label="WhatsApp" className="inline-flex size-[56px] items-center justify-center rounded-full bg-[#25D366] text-white transition hover:-translate-y-0.5">
                    <MessageCircle aria-hidden className="size-6" />
                  </a>
                )}
              </div>
              {facts.length > 0 && (
                <dl className="cm-rise mt-10 grid max-w-xl grid-cols-[repeat(auto-fit,minmax(100px,1fr))] gap-px overflow-hidden rounded-[22px] bg-ir-line ring-1 ring-ir-line" style={delay(400)}>
                  {facts.map((f) => (
                    <div key={f.key} className="bg-ir-paper/90 px-4 py-3.5">
                      <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-ir-muted">{f.label}</dt>
                      <dd className="mt-0.5 font-display text-[19px]/[1.25] font-semibold text-ir-ink">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            {/* The portrait arch, with the remedy reel beside it */}
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_160px]">
              <div className="relative mx-auto w-full max-w-[380px] lg:max-w-[440px] short:lg:max-w-[370px]">
                <div className="ir-arch relative aspect-[4/5] overflow-hidden rounded-b-[32px] rounded-t-full bg-ir-lilac shadow-ir-lg ring-[6px] ring-ir-paper">
                  <Portrait d={d} sizes="(min-width: 1024px) 420px, 90vw" priority />
                </div>
                {d.practiceSinceYear && (
                  <p className="absolute -left-3 bottom-8 rounded-[20px] bg-ir-paper px-4 py-3 shadow-ir-lg ring-1 ring-ir-line sm:-left-8">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-ir-calendula-ink">Practising since</span>
                    <span className="mt-0.5 block font-display text-[30px] font-semibold leading-none text-ir-ink">{d.practiceSinceYear}</span>
                  </p>
                )}
                {d.registration.council && (
                  <p className="absolute -right-2 top-[18%] flex max-w-[210px] items-start gap-2 rounded-[18px] bg-ir-ink px-3.5 py-3 text-white shadow-ir-lg sm:-right-6 lg:right-auto lg:-left-10 lg:top-[14%]">
                    <BadgeCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-ir-calendula-2" />
                    <span className="text-[12px] font-semibold leading-snug">{d.registration.council}</span>
                  </p>
                )}
              </div>
              <Reel slides={photos.hero.slice(0, 4)} />
            </div>
          </div>
        </section>

        {/* ── About ── */}
        {shown("about") && (
        <Section id="about" className="bg-ir-paper">
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-20">
            <div className="min-w-0">
              <Heading id="about" tag="About" title="Meet" mark={drFirst} className="!max-w-none" />
              <div className="cm-reveal mt-7 font-display text-[23px] leading-snug text-ir-ink sm:text-[27px]">{seo.intro}</div>
              {d.fullBioHtml && (
                <div
                  className="prose-bio mt-6 text-[17px] leading-[1.85] text-ir-text/80 [&_li]:rounded-full [&_li]:bg-ir-mist [&_li]:px-4 [&_li]:py-2 [&_li]:text-[15px] [&_li]:font-semibold [&_li]:text-ir-plum [&_ul]:mt-6 [&_ul]:flex [&_ul]:!list-none [&_ul]:flex-wrap [&_ul]:gap-2 [&_ul]:!pl-0"
                  dangerouslySetInnerHTML={{ __html: d.fullBioHtml }}
                />
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ir-iris px-6 font-bold text-white transition hover:bg-ir-plum">
                  Book a consultation <ArrowRight aria-hidden className="size-4 text-ir-calendula-2" />
                </a>
                <a href={cardHref} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ir-paper px-6 font-semibold text-ir-ink ring-1 ring-ir-line transition hover:ring-ir-iris">
                  <IdCard aria-hidden className="size-5 text-ir-iris" /> Digital visiting card
                </a>
              </div>
            </div>
            <div className="cm-reveal relative mx-auto w-full max-w-[420px] lg:sticky lg:top-28">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[200px_200px_32px_32px] bg-ir-lilac shadow-ir-lg">
                <Image src={photos.feature.src} alt={photos.feature.alt} fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover" />
              </div>
              {(specialties.length > 0 || d.degreesLine) && (
                <dl className="relative -mt-14 mx-4 space-y-3 rounded-[24px] bg-ir-paper p-5 shadow-ir-lg ring-1 ring-ir-line">
                  {specialties.length > 0 && (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-ir-iris">Practice</dt>
                      <dd className="mt-0.5 font-semibold text-ir-ink">{[d.systemLabel, ...specialties].filter(Boolean).join(" · ")}</dd>
                    </div>
                  )}
                  {d.degreesLine && (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-ir-iris">Qualifications</dt>
                      <dd className="mt-0.5 font-semibold text-ir-ink">{d.degreesLine}</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>
          </div>
        </Section>
        )}

        {/* ── The case history, as a flower ── */}
        {shown("case") && (
        <Section id="case" className="bg-ir-mist">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Heading id="case" tag="Your first consultation" title="Every part of you," mark="one petal" after="at a time" long lead="A homoeopathic case history goes well beyond the complaint. These are its eight parts; choose a petal to see what you may be asked." />
            <p className="cm-reveal flex max-w-xs items-center gap-3 text-[15px] font-semibold text-ir-ink lg:pb-2">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ir-paper text-ir-iris ring-1 ring-ir-line">
                <Clock aria-hidden className="size-5" />
              </span>
              The first visit takes 45 minutes to an hour.
            </p>
          </div>
          <div className="cm-reveal mt-12">
            <CaseWheel />
          </div>
        </Section>
        )}

        {/* ── Recent or long-standing; the course of follow-ups ── */}
        {shown("course") && (
        <Section id="course">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
            <div className="min-w-0">
              <Heading id="course" tag="The course of care" title="A recent illness, or a" mark="long-standing" after="one" long lead="The two are seen differently: how long the visit takes, and how soon you come back." />
              <div className="cm-reveal mt-10">
                <CareSwitch />
              </div>
            </div>
            <ol className="relative min-w-0 space-y-2 self-start lg:pt-6">
              <span aria-hidden className="absolute bottom-8 left-[27px] top-8 w-px bg-[linear-gradient(var(--color-ir-iris-2),var(--color-ir-calendula-2))] lg:top-14" />
              {FOLLOW_UP_STEPS.map((s, i) => (
                <li key={s.title} className="cm-reveal relative flex gap-5 rounded-[24px] p-3 transition hover:bg-ir-mist" style={delay(i * 90)}>
                  <span className="relative flex size-[30px] shrink-0 translate-x-[12px] items-center justify-center rounded-full bg-ir-paper font-display text-[15px] font-semibold text-ir-iris ring-2 ring-ir-iris-2">{i + 1}</span>
                  <span className="min-w-0 pl-3">
                    <span className="block text-[12px] font-bold uppercase tracking-[0.16em] text-ir-calendula-ink">{s.time}</span>
                    <span className="mt-1 block font-display text-[22px] font-semibold text-ir-ink">{s.title}</span>
                    <span className="mt-1 block text-[15px] leading-relaxed text-ir-muted">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Section>
        )}

        {/* ── The potency slider; the forms medicines come in ── */}
        {shown("medicines") && (
        <section id="medicines" aria-labelledby="medicines-title" className="relative scroll-mt-20 overflow-hidden bg-ir-ink px-4 py-20 text-white sm:px-6 lg:py-28">
          <Flower className="pointer-events-none absolute -right-24 -top-24 size-[420px] text-white/[0.03]" />
          <div className="relative mx-auto max-w-[1200px]">
            <Heading id="medicines" tag="Your medicine" title="Reading the" mark="label" light long lead="A homoeopathic medicine is labelled with its name and its potency: how many times it was diluted and shaken. Slide along to read what each number means." />
            <div className="cm-reveal mt-12">
              <PotencySlider />
            </div>
            <p className="cm-reveal mt-4 max-w-3xl text-[14px] leading-relaxed text-white/55">The doctor chooses the medicine and its potency for you. Medicines are made in licensed pharmacies to the standards of the Homoeopathic Pharmacopoeia of India.</p>

            <div className="mt-16 flex items-end justify-between gap-4">
              <h3 className="cm-reveal font-display text-[28px] font-semibold sm:text-[34px]">
                The forms it <Key light>comes in</Key>
              </h3>
              <p className="cm-reveal hidden text-[13px] font-semibold text-white/50 sm:block">Scroll the shelf →</p>
            </div>
            <ul className="ir-scroll -mx-4 mt-6 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6" tabIndex={0} aria-label="Forms of homoeopathic medicine">
              {MEDICINE_FORMS.map((f, i) => {
                const Icon = FORM_ICON[f.key];
                return (
                  <li key={f.key} className="cm-reveal flex w-[270px] shrink-0 snap-start flex-col rounded-[28px] bg-ir-plum p-6 ring-1 ring-white/10 sm:w-[300px]" style={delay((i % 4) * 70)}>
                    <span className="flex items-center justify-between">
                      <span className="flex size-12 items-center justify-center rounded-2xl bg-ir-calendula text-ir-ink">
                        <Icon aria-hidden className="size-5" />
                      </span>
                      <span className="font-display text-[15px] italic text-white/40">No. {i + 1}</span>
                    </span>
                    <span className="mt-6 block font-display text-[24px] font-semibold">{f.name}</span>
                    <span className="mt-2 block text-[15px] leading-relaxed text-white/70">{f.text}</span>
                    <span className="mt-auto block pt-5 text-[13px] font-bold uppercase tracking-[0.12em] text-ir-iris-2">{f.how}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
        )}

        {/* ── Homoeopathy in India, as a line of dates ── */}
        <section aria-labelledby="india-title" className="bg-ir-calendula-soft px-4 py-16 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-[1200px]">
            <div className="cm-reveal max-w-2xl">
              <Eyebrow>Homoeopathy in India</Eyebrow>
              <h2 id="india-title" className="mt-3 font-display text-[30px]/[1.12] font-semibold tracking-[-0.02em] text-ir-ink sm:text-[38px]/[1.1]">
                A recognised system, with its own <Key>standards</Key>
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ir-text/75">One of the AYUSH systems under the Ministry of Ayush, practised by registered homoeopathic doctors.</p>
            </div>
            <dl className="relative mt-10 grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              <span aria-hidden className="absolute left-0 right-0 top-[9px] hidden h-[2px] bg-ir-calendula/40 lg:block" />
              {HOMOEO_FACTS.map((f, i) => (
                <div key={f.big} className="cm-reveal relative" style={delay(i * 80)}>
                  <span aria-hidden className="relative block size-5 rounded-full bg-ir-calendula ring-4 ring-ir-calendula-soft" />
                  <dt className="mt-4 font-display text-[34px] font-semibold leading-none text-ir-iris">{f.big}</dt>
                  <dd className="mt-3 text-[15px] leading-relaxed text-ir-text/80">{f.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── The care on offer, as an index ── */}
        {shown("care") && services.length > 0 && (
          <Section id="care" className="bg-ir-paper">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="care" tag="Care" title="What the clinic" mark="offers" />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-ir-muted lg:pb-2">Every course begins with a consultation. Open an entry to read what it involves.</p>
            </div>
            <div className={cn("mt-12 grid grid-cols-[minmax(0,1fr)] gap-10", serviceLists.length > 1 && "lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-14")}>
              {serviceLists.map((list, li) => (
                <div key={list.key} className="cm-reveal min-w-0" style={delay(li * 90)}>
                  <h3 className="flex items-center gap-3 border-b-2 border-ir-ink pb-3 font-display text-[24px] font-semibold text-ir-ink">
                    {list.title}
                    <span className="rounded-full bg-ir-lilac px-2.5 py-0.5 font-sans text-[12px] font-bold text-ir-iris">{list.items.length}</span>
                  </h3>
                  <ul>
                    {list.items.map((s, i) => (
                      <li key={s.name} className="border-b border-ir-line">
                        <details className="ir-open group [&_summary::-webkit-details-marker]:hidden">
                          <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-4 py-3">
                            <span className="w-7 shrink-0 font-display text-[15px] italic text-ir-calendula-ink">{String(i + 1).padStart(2, "0")}</span>
                            <span className="min-w-0 flex-1 text-[17px] font-semibold text-ir-ink">{s.name}</span>
                            <span aria-hidden className="ir-leader hidden h-3 w-16 shrink-0 text-ir-line sm:block" />
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ir-mist text-ir-iris transition group-open:rotate-45 group-open:bg-ir-iris group-open:text-white">
                              <Plus aria-hidden className="size-4" />
                            </span>
                          </summary>
                          <div className="pb-5 pl-11 pr-12 text-[15px] leading-relaxed text-ir-muted">{s.text}</div>
                        </details>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* ── What patients come for, by area ── */}
        {shown("conditions") && areas.length > 0 && (
          <Section id="conditions" className="bg-ir-mist">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:items-end lg:gap-16">
              <Heading id="conditions" tag="Conditions" title="What patients" mark="come for" lead="Seen at the clinic, often alongside the care of your other doctors. Bring their reports and prescriptions." />
              <div className="cm-reveal relative hidden aspect-[16/10] overflow-hidden rounded-[120px_120px_28px_28px] shadow-ir lg:block">
                <Image src={photos.side.src} alt={photos.side.alt} fill sizes="360px" className="object-cover" />
              </div>
            </div>
            <ul className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {areas.map((a, i) => {
                const Icon = AREA_ICON[a.key];
                return (
                  <li key={a.key} className={cn("cm-reveal flex min-w-0 flex-col rounded-[28px] p-6", i % 5 === 1 ? "bg-ir-ink text-white" : "bg-ir-paper ring-1 ring-ir-line")} style={delay((i % 4) * 70)}>
                    <span className="flex items-center justify-between">
                      <span className={cn("flex size-11 items-center justify-center rounded-full", i % 5 === 1 ? "bg-white/10 text-ir-calendula-2" : "bg-ir-lilac text-ir-iris")}>
                        <Icon aria-hidden className="size-5" />
                      </span>
                      <span className={cn("font-display text-[28px] font-semibold leading-none", i % 5 === 1 ? "text-white/30" : "text-ir-lilac")}>{a.items.length}</span>
                    </span>
                    <h3 className={cn("mt-5 font-display text-[22px] font-semibold", i % 5 === 1 ? "text-white" : "text-ir-ink")}>{a.label}</h3>
                    <ul className="mt-3 space-y-1.5">
                      {a.items.map((c) => (
                        <li key={c} className={cn("flex gap-2.5 text-[15px] leading-snug", i % 5 === 1 ? "text-white/80" : "text-ir-text/80")}>
                          <span aria-hidden className="mt-[0.5em] size-1.5 shrink-0 rounded-full bg-ir-calendula" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </Section>
        )}

        {/* ── Taking the medicine, beside a photo of globules ── */}
        {shown("taking") && (
        <Section id="taking">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-16">
            <div className="min-w-0">
              <Heading id="taking" tag="Good to know" title="Taking your" mark="medicine" lead="The usual advice for homoeopathic medicines. Your own instructions are written on your prescription." />
              <div className="cm-reveal relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-[32px] shadow-ir lg:block">
                <Image src={photos.band.src} alt={photos.band.alt} fill sizes="460px" className="object-cover" />
              </div>
            </div>
            <ol className="min-w-0 divide-y divide-ir-line">
              {TAKING_CARE.map((t, i) => {
                const Icon = CARE_ICON[t.key];
                return (
                  <li key={t.key} className="cm-reveal flex gap-5 py-5 first:pt-0" style={delay((i % 3) * 60)}>
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ir-leaf-soft text-ir-leaf">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-baseline gap-3">
                        <span className="font-display text-[15px] italic text-ir-calendula-ink">{String(i + 1).padStart(2, "0")}</span>
                        <span className="font-display text-[21px] font-semibold text-ir-ink">{t.title}</span>
                      </span>
                      <span className="mt-1.5 block text-[15px] leading-relaxed text-ir-muted">{t.text}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </Section>
        )}

        {/* ── Alongside other care, and when it is urgent ── */}
        <Section id="alongside" className="bg-ir-lilac/60">
          <Heading id="alongside" tag="Your safety" title="Alongside your other care," mark="never instead" long className="!max-w-4xl" />
          <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
            {ALONGSIDE.slice(0, -1).map((s, i) => (
              <li key={s.title} className="cm-reveal rounded-[28px] bg-ir-paper p-6 ring-1 ring-ir-line" style={delay(i * 70)}>
                <span className="flex size-10 items-center justify-center rounded-full bg-ir-iris text-white">
                  <Check aria-hidden className="size-5" />
                </span>
                <p className="mt-5 font-display text-[22px] font-semibold text-ir-ink">{s.title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-ir-muted">{s.text}</p>
              </li>
            ))}
          </ul>
          {urgent && (
            <div className="cm-reveal mt-4 flex flex-col gap-5 rounded-[28px] bg-ir-ink p-6 text-white sm:flex-row sm:items-center sm:p-8">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-ir-calendula text-ir-ink">
                <ShieldAlert aria-hidden className="size-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[24px] font-semibold">{urgent.title}</p>
                <p className="mt-1 text-[15px] leading-relaxed text-white/75">{urgent.text}</p>
              </div>
              <a href="tel:108" className="inline-flex min-h-[56px] shrink-0 items-center justify-center gap-2 rounded-full bg-ir-calendula px-7 font-display text-[24px] font-semibold text-ir-ink transition hover:bg-ir-calendula-2">
                <Phone aria-hidden className="size-5" /> 108
              </a>
            </div>
          )}
        </Section>

        {/* ── Credentials, as one line of years ── */}
        {shown("credentials") && hasCredentials && (
          <Section id="credentials" className="bg-ir-paper">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] lg:gap-16">
              <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
                <Heading id="credentials" tag="Credentials" title="Training and" mark="registration" lead={`Where ${drFirst} studied, the council that registers the practice, and the societies ${drFirst} belongs to, year by year.`} />
              </div>
              <div className="min-w-0">
                {milestones.length > 0 && (
                  <ol className="relative">
                    <span aria-hidden className="absolute bottom-2 left-[19.5px] top-2 w-px bg-ir-line sm:left-[107.5px]" />
                    {milestones.map((m, i) => {
                      const Icon = MILESTONE_ICON[m.kind];
                      return (
                        <li key={m.key} className="cm-reveal relative grid grid-cols-[40px_minmax(0,1fr)] gap-4 pb-8 last:pb-0 sm:grid-cols-[72px_40px_minmax(0,1fr)]" style={delay((i % 4) * 60)}>
                          <span className="hidden pt-2 text-right font-display text-[20px] font-semibold tabular-nums text-ir-iris sm:block">{m.year ?? ""}</span>
                          <span className={cn("relative flex size-10 items-center justify-center rounded-full ring-4 ring-ir-paper", m.kind === "reg" ? "bg-ir-iris text-white" : m.kind === "award" ? "bg-ir-calendula text-ir-ink" : m.kind === "member" ? "bg-ir-leaf-soft text-ir-leaf" : "bg-ir-lilac text-ir-iris")}>
                            <Icon aria-hidden className="size-[18px]" />
                          </span>
                          <span className="min-w-0 pt-1">
                            {m.year && <span className="block text-[13px] font-bold tabular-nums text-ir-calendula-ink sm:hidden">{m.year}</span>}
                            <span className="block text-[18px]/[1.3] font-bold text-ir-ink">{m.title}</span>
                            {m.sub && <span className="mt-0.5 block font-display text-[16px] italic text-ir-iris">{m.sub}</span>}
                            {m.detail && <span className="mt-0.5 block text-[15px] text-ir-muted">{m.detail}</span>}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                )}
                {d.publications.length > 0 && (
                  <div className="cm-reveal mt-12">
                    <h3 className="flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.18em] text-ir-iris">
                      <BookOpen aria-hidden className="size-5" /> Publications
                    </h3>
                    <ul className="mt-3 divide-y divide-ir-line border-y border-ir-line">
                      {d.publications.map((p) => (
                        <li key={p.title} className="py-4">
                          {p.url ? (
                            <a href={p.url} target="_blank" rel="noopener" className="font-semibold text-ir-ink underline-offset-4 hover:underline">
                              {p.title}
                            </a>
                          ) : (
                            <span className="font-semibold text-ir-ink">{p.title}</span>
                          )}
                          <span className="block text-sm text-ir-muted">{[p.journal, p.year].filter(Boolean).join(", ")}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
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
        <section id="appointment" aria-labelledby="appointment-title" className="ir-petals relative scroll-mt-20 bg-ir-mist px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="cm-reveal rounded-[34px] bg-ir-paper p-6 shadow-ir-lg ring-1 ring-ir-line sm:p-10">
              <Eyebrow>Appointments</Eyebrow>
              <h2 id="appointment-title" className="mt-4 font-display text-[38px]/[1.06] font-semibold tracking-[-0.02em] text-ir-ink sm:text-[48px]/[1.04]">
                Book a <Key>consultation</Key>
              </h2>
              <p className="mb-7 mt-3 text-[16px] text-ir-muted">Send a request and the clinic will call you back to confirm a time. Fields marked * are needed.</p>
              <AppointmentForm doctorId={d.id} doctorName={d.fullName} clinics={formClinics} />
            </div>
            <aside className="cm-reveal flex flex-col gap-4" style={delay(80)}>
              <div className="rounded-[30px] bg-ir-ink p-6 text-white sm:p-8">
                <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-ir-calendula-2">Bring with you</p>
                <ul className="mt-4 space-y-3 text-[15px] text-white/85">
                  {["Recent reports and prescriptions", "Every medicine you take, homoeopathic and home remedies too", "A note of when the complaint began and what changes it", "For a child: the vaccination card"].map((t) => (
                    <li key={t} className="flex gap-3">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-ir-calendula-2" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              {clinic && (
                <div className="rounded-[30px] bg-ir-paper p-6 ring-1 ring-ir-line sm:p-8">
                  <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-ir-iris">{d.clinics.length > 1 ? "Main clinic" : "Clinic"}</p>
                  <p className="mt-1.5 font-display text-[23px] font-semibold text-ir-ink">{clinic.name}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ir-text/80">{clinic.fullAddress}</p>
                  {hours && (
                    <p className="mt-3 flex gap-2 text-sm leading-relaxed text-ir-ink">
                      <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-ir-iris" />
                      {hours}
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {phone && (
                      <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ir-iris px-5 text-sm font-bold text-white transition hover:bg-ir-plum">
                        <Phone aria-hidden className="size-4 text-ir-calendula-2" /> {formatPhone(phone)}
                      </a>
                    )}
                    {waHref && (
                      <a href={waHref} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ir-mist px-5 text-sm font-semibold text-ir-ink ring-1 ring-ir-line transition hover:ring-ir-iris">
                        <MessageCircle aria-hidden className="size-4 text-[#1a9e4b]" /> WhatsApp
                      </a>
                    )}
                  </div>
                  {d.email && (
                    <a href={`mailto:${d.email}`} className="mt-4 flex items-center gap-2 break-all text-sm font-semibold text-ir-ink hover:underline">
                      <Mail aria-hidden className="size-4 shrink-0 text-ir-iris" /> {d.email}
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
            <div className={cn("grid grid-cols-[minmax(0,1fr)] items-start gap-14", d.interestsPhoto && "lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-20")}>
              <div className="min-w-0">
                <Heading id="beyond" tag="Beyond the clinic" title={story?.title ?? "Away from the clinic"} long={(story?.title.length ?? 0) > 26} lead={`What keeps ${drFirst} going outside clinic hours.`} />
                {d.interests.length > 0 && (
                  <ul className="cm-reveal mt-6 flex flex-wrap gap-2">
                    {d.interests.map((it, i) => (
                      <li key={it} className={cn("rounded-full px-4 py-2 text-sm font-semibold text-ir-ink", i % 3 === 0 ? "bg-ir-lilac" : i % 3 === 1 ? "bg-ir-calendula-soft" : "bg-ir-leaf-soft")}>
                        {it}
                      </li>
                    ))}
                  </ul>
                )}
                {story && (
                  <article aria-label={story.title} className="cm-reveal mt-8">
                    <StoryBody
                      blocks={story.blocks}
                      className="text-[17px] leading-[1.85] text-ir-text/80 [&>*+*]:mt-5 [&>h4:first-child]:!mt-0"
                      first="font-display text-[22px] leading-relaxed text-ir-ink"
                      heading="font-display text-[20px] font-semibold text-ir-ink"
                      bold="font-bold text-ir-ink"
                      marker="marker:text-ir-iris"
                    />
                  </article>
                )}
              </div>
              {d.interestsPhoto && (
                <figure className="cm-reveal mx-auto w-full max-w-[380px] lg:sticky lg:top-28">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[200px_200px_32px_32px] bg-ir-lilac shadow-ir-lg">
                    <Image src={d.interestsPhoto.url} alt={d.interestsPhoto.alt} fill sizes="(min-width: 1024px) 360px, 90vw" className="object-cover" />
                  </div>
                  {d.interestsPhoto.caption && <figcaption className="mt-5 text-center font-display text-[17px] italic text-ir-iris">{d.interestsPhoto.caption}</figcaption>}
                </figure>
              )}
            </div>
          </Section>
        )}

        {/* ── Health tips ── */}
        {tips.length > 0 && (
          <Section id="health-tips" className="bg-ir-paper">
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
          <Section id="faq" className="bg-ir-paper">
            <Heading id="faq" tag="Questions" title="Before" mark="you come" center lead="Not answered here? Call or message the clinic." />
            <div className="mx-auto mt-10 max-w-3xl divide-y divide-ir-line border-y border-ir-line">
              {faq.map((f, i) => (
                <details key={f.q} className="ir-open cm-reveal group [&_summary::-webkit-details-marker]:hidden" open={i === 0}>
                  <summary className="flex min-h-[64px] cursor-pointer list-none items-center gap-4 py-4 font-display text-[20px] font-semibold text-ir-ink">
                    <span className="flex-1">{f.q}</span>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ir-mist text-ir-iris transition group-open:rotate-45 group-open:bg-ir-ink group-open:text-white">
                      <Plus aria-hidden className="size-4" />
                    </span>
                  </summary>
                  <div className="pb-6 pr-14 leading-relaxed text-ir-text/80">{f.a}</div>
                </details>
              ))}
            </div>
            {phone && (
              <p className="cm-reveal mt-8 text-center">
                <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ir-ink px-6 font-bold text-white transition hover:bg-ir-plum">
                  <Phone aria-hidden className="size-4 text-ir-calendula-2" /> {formatPhone(phone)}
                </a>
              </p>
            )}
          </Section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative overflow-hidden bg-ir-ink px-4 text-white sm:px-6">
        <Flower className="pointer-events-none absolute -right-20 top-6 size-[380px] text-white/[0.03]" />
        <div className="relative mx-auto max-w-[1200px] pt-16">
          <div className="flex flex-col gap-6 border-b border-white/10 pb-12 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-2xl font-display text-[34px]/[1.08] font-semibold tracking-[-0.02em] sm:text-[50px]/[1.04]">
              Tell us the whole <Key light>story.</Key>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ir-calendula px-6 font-bold text-ir-ink transition hover:bg-ir-calendula-2">
                <CalendarCheck aria-hidden className="size-[18px]" /> Book
              </a>
              {phone && (
                <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white/10 px-6 font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20">
                  <Phone aria-hidden className="size-[18px] text-ir-calendula-2" /> Call now
                </a>
              )}
            </div>
          </div>

          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.15fr_0.65fr_1.45fr_1.05fr]">
            <div>
              <p className="flex items-center gap-2.5 font-display text-[21px] font-semibold">
                <span className="flex size-9 items-center justify-center rounded-full bg-white/10 text-ir-calendula-2">
                  <Mortar className="size-[18px]" />
                </span>
                {d.fullName}
              </p>
              <p className="mt-2 text-[13px] font-semibold text-ir-iris-2">{label}</p>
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
                    <Phone aria-hidden className="size-4 text-ir-calendula-2" />
                    <a href={`tel:+${phone}`} className="hover:text-white">
                      {formatPhone(phone)}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-ir-calendula-2" />
                    <a href={`mailto:${d.email}`} className="break-words hover:text-white">
                      {d.email}
                    </a>
                  </li>
                )}
                {clinic && (
                  <li className="flex gap-2.5">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-ir-calendula-2" />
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
          className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-ir-lg transition hover:scale-105 sm:flex"
        >
          <MessageCircle aria-hidden className="size-7" />
        </a>
      )}
    </div>
  );
}
