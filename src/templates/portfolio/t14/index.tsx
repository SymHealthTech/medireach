import Image from "next/image";
import { ArrowRight, ArrowUpRight, Award, BadgeCheck, BookOpen, CalendarCheck, Check, Clock, FileCheck2, GraduationCap, IdCard, Languages, Mail, MapPin, MessageCircle, Phone, Pill, Plus, ShieldCheck, Timer, UserPlus, Users } from "lucide-react";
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
  AGNI_STATES,
  AYURVEDA_GROUP_LABEL,
  AYURVEDA_GROUP_ORDER,
  ayurvedaFaqs,
  ayurvedaGroup,
  CARE_PILLARS,
  CONDITION_AREA_LABEL,
  CONDITION_AREA_ORDER,
  conditionArea,
  CONSULT_STEPS,
  KERALA_THERAPIES,
  MEDICINE_SAFETY,
  PANCHAKARMA_PHASES,
  type AyurvedaGroup,
  type SafetyKey,
} from "@/templates/shared/ayurveda";
import type { PortfolioTemplateProps, PublicDoctor } from "@/templates/types";
import { ClinicCards } from "./ClinicCards";
import { HeroSlides } from "./HeroSlides";
import { DhatuLadder, DoshaBalance, Eightfold, PanchakarmaStar, RituCalendar } from "./Interactive";
import { initials, Kasavu, Key, Label, Lamp } from "./Marks";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Doctor design "Tamra" (slot t14), Ayurveda doctors' design 3. Kerala
 * Ayurveda as a professional portfolio: deep madder maroon, copper,
 * kasavu-zari gold and banana-leaf green on unbleached-cotton cream;
 * Fraunces headings whose key word is copper italic over a double kasavu
 * line; numbered sections; a brass-lamp mark.
 *
 * clear nav over the hero → hero: Ayurveda photos across the full width,
 * opening one over the next in slats under a maroon wash, the name and
 * buttons at the left and the doctor's profile card at the right, numbered
 * photo tabs along the foot → a kasavu border and the practice at a glance →
 * about → the four parts of a plan → the doshas, in and out of balance → the
 * body as Ayurveda reads it: the seven dhatus and the four states of agni →
 * the first consultation and the eight-fold examination → treatments as a
 * menu, with the Kerala therapies the doctor offers → Panchakarma (when the
 * doctor offers it) → what patients come for → the six seasons on the
 * calendar → medicines taken safely over a full-width photo → credentials as
 * a CV → clinics → appointment → beyond the clinic → health tips → gallery →
 * FAQ → footer.
 *
 * Photos: always the Ayurveda set (a category design keeps its category's
 * photos), with the doctor's own in place of any they replaced; without a
 * portrait the card shows the initials. Every section hides itself when its
 * data is empty, and the section numbers close up. Presentation only: H1,
 * intro and JSON-LD come from the shared wrapper. Shared widgets from design
 * 2 are re-coloured by `.tm-theme`.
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
const GROUP_DEV: Record<AyurvedaGroup, string> = { consult: "परामर्श", panchakarma: "पंचकर्म", therapy: "उपचार", other: "अन्य" };

const delay = (ms: number) => ({ ["--cm-delay" as string]: `${ms}ms` });

function Section({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28", className)}>
      <div className="relative mx-auto max-w-[1200px]">{children}</div>
    </section>
  );
}

/** Section heading: number, English and Devanagari label, then a serif title whose `mark` word is copper italic over a kasavu line. */
function Heading({ id, n, dev, tag, title, mark, after, lead, light, center, long, className }: { id: string; n?: number; dev?: string; tag: string; title: string; mark?: string; after?: string; lead?: string; light?: boolean; center?: boolean; long?: boolean; className?: string }) {
  return (
    <div className={cn("cm-reveal max-w-2xl", center && "mx-auto text-center", className)}>
      <Label n={n} dev={dev} light={light} center={center}>
        {tag}
      </Label>
      <h2
        id={`${id}-title`}
        className={cn("mt-4 break-words font-display font-semibold tracking-[-0.02em]", long ? "text-[32px]/[1.12] sm:text-[42px]/[1.08]" : "text-[38px]/[1.06] sm:text-[52px]/[1.04]", light ? "text-white" : "text-tm-deep")}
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
      {lead && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/70" : "text-tm-muted")}>{lead}</p>}
    </div>
  );
}

/** The doctor's portrait, or their initials on gold. */
function Portrait({ d, sizes, priority, className, big }: { d: PublicDoctor; sizes: string; priority?: boolean; className?: string; big?: boolean }) {
  return d.photo ? (
    <Image src={d.photo.url} alt={d.photo.alt} fill priority={priority} sizes={sizes} className={cn("object-cover object-top", className)} />
  ) : (
    <span aria-hidden className={cn("flex h-full items-center justify-center bg-tm-gold-soft font-display font-semibold text-tm-maroon", big ? "text-[72px]" : "text-[32px]")}>
      {initials(d.fullName)}
    </span>
  );
}

export default function TamraPortfolio({ doctor: d, seo }: PortfolioTemplateProps) {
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
  const kerala = KERALA_THERAPIES.filter((t) => d.services.some((s) => t.re.test(s.name)));
  const areas = CONDITION_AREA_ORDER.map((a) => ({ area: a, items: d.conditionsTreated.filter((c) => conditionArea(c) === a) })).filter((a) => a.items.length);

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
    { label: "Ayurveda", href: "#doshas" },
    ...(groups.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    { label: "Seasons", href: "#seasons" },
    ...(hasCredentials ? [{ label: "Credentials", href: "#credentials" }] : []),
    ...(d.clinics.length ? [{ label: "Clinics", href: "#clinics" }] : []),
    { label: "Visiting card", href: cardHref },
    { label: "Contact", href: "#appointment" },
  ]);

  // Section numbers close up when a section is hidden (JSX below is evaluated in page order).
  let count = 0;
  const num = () => ++count;

  return (
    <div id="tm-top" className="tm-theme overflow-x-clip bg-tm-cream font-sans text-tm-text">
      <RevealObserver rootId="tm-top" />
      <Nav name={d.fullName} label={label} links={nav} phone={phone} />

      <main>
        {/* ── Hero: Ayurveda photos across the width; the doctor's words and profile card in front ── */}
        <section id="top" aria-label="Introduction" className="relative -mt-[78px]">
          <HeroSlides slides={hero}>
            <div className="relative mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] items-end gap-12 px-4 pb-10 pt-[124px] sm:px-6 lg:min-h-[min(84svh,800px)] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-16 lg:pb-12 lg:pt-[130px] short:pt-[112px]">
              <div className="min-w-0 text-white lg:pb-4">
                <Label dev="आयुर्वेद" light className="cm-rise">
                  {[label, clinic?.area.name].filter(Boolean).join(" · ")}
                </Label>
                <div
                  className="cm-rise mt-6 [&_h1]:!font-display [&_h1]:!text-[44px] [&_h1]:!font-semibold [&_h1]:!leading-[1.02] [&_h1]:!tracking-[-0.025em] [&_h1]:!text-white sm:[&_h1]:!text-[62px] xl:[&_h1]:!text-[76px] short:[&_h1]:!text-[60px] [&_p:first-of-type]:!mt-4 [&_p:first-of-type]:!text-[18px] [&_p:first-of-type]:!font-semibold [&_p:first-of-type]:!text-tm-gold-2 [&_p]:!text-white/70 [&_svg]:!text-tm-gold-2"
                  style={delay(100)}
                >
                  {seo.heading}
                </div>
                {d.degreesLine && (
                  <p className="cm-rise mt-5 flex flex-wrap items-center gap-3 font-display text-[19px] italic text-tm-copper-2" style={delay(180)}>
                    <span aria-hidden className="h-px w-10 bg-tm-gold/70" />
                    {d.degreesLine}
                  </p>
                )}
                {d.shortBio && (
                  <p className="cm-rise mt-4 max-w-xl text-[17px] leading-relaxed text-white/80" style={delay(240)}>
                    {d.shortBio}
                  </p>
                )}
                <div className="cm-rise mt-9 flex flex-wrap gap-3" style={delay(320)}>
                  <a href="#appointment" className="group inline-flex min-h-[56px] items-center gap-2 rounded-full bg-tm-gold pl-6 pr-2 font-bold text-tm-deep shadow-tm-lg transition hover:bg-tm-gold-2">
                    <CalendarCheck aria-hidden className="size-5" /> Book a consultation
                    <span className="ml-2 flex size-10 items-center justify-center rounded-full bg-tm-maroon text-tm-gold-2 transition group-hover:translate-x-0.5">
                      <ArrowRight aria-hidden className="size-4" />
                    </span>
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-white/10 px-6 font-semibold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20">
                      <Phone aria-hidden className="size-5 text-tm-gold-2" /> Call the clinic
                    </a>
                  )}
                  {waHref && (
                    <a href={waHref} target="_blank" rel="noopener" aria-label="WhatsApp" className="inline-flex size-[56px] items-center justify-center rounded-full bg-[#25D366] text-white transition hover:-translate-y-0.5">
                      <MessageCircle aria-hidden className="size-6" />
                    </a>
                  )}
                </div>
              </div>

              {/* The profile card: portrait in a kasavu frame, with the registration under it */}
              <div className="tm-card relative mx-auto w-[78%] max-w-[340px] lg:mx-0 lg:ml-auto lg:w-full">
                <div className="rounded-[30px] bg-tm-paper/95 p-3 shadow-tm-lg ring-1 ring-white/30 backdrop-blur-xl">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-tm-gold-soft short:aspect-square">
                    <Portrait d={d} sizes="(min-width: 1024px) 320px, 78vw" priority big />
                    <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-tm-deep/55 to-transparent" />
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-tm-deep/70 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur">
                      <Lamp lit className="size-4 text-tm-gold-2" /> {d.systemLabel ?? "Ayurveda"}
                    </span>
                  </div>
                  <Kasavu className="mx-1 mt-3" />
                  <div className="px-2 pb-1.5 pt-3">
                    {d.registration.council ? (
                      <p className="flex items-start gap-2.5">
                        <BadgeCheck aria-hidden className="mt-0.5 size-[18px] shrink-0 text-tm-leaf" />
                        <span className="min-w-0 leading-tight">
                          <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-tm-copper-ink">Registered with</span>
                          <span className="mt-0.5 block text-[13px] font-semibold text-tm-deep">{d.registration.council}</span>
                        </span>
                      </p>
                    ) : (
                      <p className="text-[13px] font-semibold text-tm-deep">{label}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </HeroSlides>
        </section>

        {/* ── The kasavu border, and the practice at a glance ── */}
        <div className="bg-tm-deep">
          <Kasavu />
        </div>
        {facts.length > 0 && (
          <div className="border-b border-tm-line bg-tm-paper px-4 sm:px-6">
            <dl className={cn("mx-auto grid max-w-[1200px] grid-cols-2 divide-tm-line", facts.length > 3 ? "lg:grid-cols-4 lg:divide-x" : facts.length === 3 ? "lg:grid-cols-3 lg:divide-x" : "lg:divide-x")}>
              {facts.map((f, i) => (
                <div key={f.key} className={cn("cm-reveal flex items-center gap-4 py-6 lg:px-8 lg:first:pl-0", i % 2 === 1 && "pl-4 lg:pl-8")} style={delay(i * 70)}>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tm-gold-soft text-tm-copper-ink">
                    <f.icon aria-hidden className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-tm-muted">{f.label}</dt>
                    <dd className="mt-0.5 font-display text-[17px]/[1.25] font-semibold text-tm-deep sm:text-[19px]/[1.25]">{f.value}</dd>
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
              <div className="relative aspect-[4/5] overflow-hidden rounded-[999px_999px_30px_30px] bg-tm-gold-soft shadow-tm-lg">
                <Image src={photos.feature.src} alt={photos.feature.alt} fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover" />
              </div>
              <span aria-hidden className="absolute -inset-3 rounded-[999px_999px_38px_38px] border border-tm-copper/40" />
              {d.practiceSinceYear && (
                <div className="absolute -bottom-6 -right-2 flex size-32 flex-col items-center justify-center rounded-full bg-tm-maroon text-center text-white shadow-tm-lg ring-4 ring-tm-cream sm:-right-6 sm:size-36">
                  <Lamp lit className="size-6 text-tm-gold-2" />
                  <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">Since</span>
                  <span className="font-display text-[30px] font-semibold leading-none">{d.practiceSinceYear}</span>
                </div>
              )}
            </div>
            <div className="min-w-0">
              <Heading id="about" n={num()} dev="परिचय" tag="About" title="Meet" mark={drFirst} className="!max-w-none" />
              <div className="cm-reveal mt-7 font-display text-[23px] font-medium leading-snug text-tm-deep sm:text-[26px]">{seo.intro}</div>
              {d.fullBioHtml && (
                <div
                  className="prose-bio mt-6 text-[17px] leading-[1.85] text-tm-text/80 [&_li]:flex [&_li]:items-center [&_li]:gap-2.5 [&_li]:rounded-full [&_li]:bg-tm-paper [&_li]:px-4 [&_li]:py-2 [&_li]:text-[15px] [&_li]:font-semibold [&_li]:text-tm-deep [&_li]:ring-1 [&_li]:ring-tm-line [&_li]:before:size-1.5 [&_li]:before:shrink-0 [&_li]:before:rounded-full [&_li]:before:bg-tm-copper [&_li]:before:content-[''] [&_ul]:mt-6 [&_ul]:flex [&_ul]:!list-none [&_ul]:flex-wrap [&_ul]:gap-2 [&_ul]:!pl-0"
                  dangerouslySetInnerHTML={{ __html: d.fullBioHtml }}
                />
              )}
              {(specialties.length > 0 || d.degreesLine) && (
                <dl className="mt-8 grid gap-px overflow-hidden rounded-[24px] bg-tm-line ring-1 ring-tm-line sm:grid-cols-2">
                  {specialties.length > 0 && (
                    <div className="bg-tm-paper p-5">
                      <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-tm-copper-ink">Practice</dt>
                      <dd className="mt-1 font-semibold text-tm-deep">{[d.systemLabel, ...specialties].filter(Boolean).join(" · ")}</dd>
                    </div>
                  )}
                  {d.degreesLine && (
                    <div className="bg-tm-paper p-5">
                      <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-tm-copper-ink">Qualifications</dt>
                      <dd className="mt-1 font-semibold text-tm-deep">{d.degreesLine}</dd>
                    </div>
                  )}
                </dl>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-tm-maroon px-6 font-bold text-white transition hover:bg-tm-deep">
                  Book a consultation <ArrowRight aria-hidden className="size-4 text-tm-gold-2" />
                </a>
                <a href={cardHref} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-tm-deep ring-1 ring-tm-line transition hover:ring-tm-copper">
                  <IdCard aria-hidden className="size-5 text-tm-copper-ink" /> Digital visiting card
                </a>
              </div>
            </div>
          </div>
        </Section>
        )}

        {/* ── The four parts of a plan ── */}
        {shown("approach") && (
        <section id="approach" aria-labelledby="approach-title" className="relative scroll-mt-20 overflow-hidden bg-tm-maroon px-4 py-20 text-white sm:px-6 lg:py-24">
          <Lamp className="pointer-events-none absolute -right-16 -top-10 size-[380px] text-white/[0.04]" />
          <div className="relative mx-auto max-w-[1200px]">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="approach" n={num()} dev="चिकित्सा पद्धति" tag="The approach" title="A plan in" mark="four parts" light long />
              <p className="cm-reveal max-w-md text-[16px] leading-relaxed text-white/70 lg:pb-2">Ayurveda treats food and routine as seriously as medicine. Most plans begin with the first two.</p>
            </div>
            <ol className="mt-12 grid gap-px overflow-hidden rounded-[28px] bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
              {CARE_PILLARS.map((p, i) => (
                <li key={p.key} className="cm-reveal bg-tm-maroon p-6 sm:p-7" style={delay(i * 80)}>
                  <span lang="sa" aria-hidden className="block font-display text-[44px] leading-none text-tm-gold-2/90">
                    {p.dev}
                  </span>
                  <p className="mt-5 flex items-baseline gap-2">
                    <span className="font-display text-[24px] font-semibold">{p.name}</span>
                    <span className="text-[13px] font-bold uppercase tracking-[0.14em] text-tm-copper-2">{p.english}</span>
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/70">{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        )}

        {/* ── The doshas, in and out of balance ── */}
        {shown("doshas") && (
        <Section id="doshas">
          <Heading
            id="doshas"
            n={num()}
            dev="त्रिदोष"
            tag="The three doshas"
            title="One body, three"
            mark="forces"
            lead="Vata, Pitta and Kapha are present in everyone, in a balance that is your own. Switch between what each governs and the signs Ayurveda reads when it is out of balance."
          />
          <div className="cm-reveal mt-10">
            <DoshaBalance />
          </div>
        </Section>
        )}

        {/* ── The body as Ayurveda reads it: the seven dhatus and agni ── */}
        {shown("body") && (
        <section id="body" aria-labelledby="body-title" className="relative scroll-mt-20 bg-tm-deep px-4 py-20 text-white sm:px-6 lg:py-28">
          <div className="relative mx-auto max-w-[1200px]">
            <Heading id="body" n={num()} dev="सप्त धातु" tag="The body" title="Seven tissues, and the" mark="fire" after="that feeds them" light long lead="Ayurveda describes the body as seven tissues (dhatus) built one from the next, all fed by agni, the digestive fire. Choose a tissue to read about it." />
            <div className="cm-reveal mt-12">
              <DhatuLadder />
            </div>
            <div className="cm-reveal mt-16">
              <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.2em] text-tm-gold-2">
                <Lamp lit className="size-5" /> Agni · the four states of digestion
              </p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {AGNI_STATES.map((a, i) => (
                  <li key={a.name} className={cn("rounded-[24px] p-5 ring-1", i === 0 ? "bg-tm-gold text-tm-deep ring-tm-gold" : "bg-white/[0.04] ring-white/10")}>
                    <span lang="sa" aria-hidden className={cn("text-[22px] leading-none", i === 0 ? "text-tm-maroon" : "text-tm-gold-2")}>
                      {a.dev}
                    </span>
                    <p className="mt-3 font-display text-[21px] font-semibold">{a.name}</p>
                    <p className={cn("text-[12px] font-bold uppercase tracking-[0.14em]", i === 0 ? "text-tm-maroon" : "text-tm-copper-2")}>{a.english}</p>
                    <p className={cn("mt-2 text-[15px] leading-relaxed", i === 0 ? "text-tm-deep/80" : "text-white/65")}>{a.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
        )}

        {/* ── The first consultation and the eight-fold examination ── */}
        {shown("consultation") && (
        <Section id="consultation" className="bg-tm-paper">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
            <div className="min-w-0">
              <Heading id="consultation" n={num()} dev="परामर्श" tag="Your first consultation" title="Unhurried, and" mark="written down" long lead="The first visit takes longer than a follow-up, and you leave with the plan on paper." />
              <ol className="relative mt-10 space-y-6 before:absolute before:bottom-3 before:left-[21px] before:top-3 before:w-px before:bg-tm-line">
                {CONSULT_STEPS.map((s, i) => (
                  <li key={s.title} className="cm-reveal relative flex gap-5" style={delay(i * 80)}>
                    <span className="relative z-[1] flex size-11 shrink-0 items-center justify-center rounded-full bg-tm-maroon font-display text-[17px] font-semibold text-tm-gold-2 ring-4 ring-tm-paper">{i + 1}</span>
                    <span className="pt-1.5">
                      <span className="block font-display text-[21px] font-semibold text-tm-deep">{s.title}</span>
                      <span className="mt-1 block text-[15px] leading-relaxed text-tm-muted">{s.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="cm-reveal min-w-0">
              <p className="flex flex-wrap items-baseline gap-x-3 text-[12px] font-bold uppercase tracking-[0.2em] text-tm-maroon">
                The eight-fold examination{" "}
                <span lang="hi" aria-hidden className="text-[16px] normal-case tracking-normal text-tm-copper-ink">
                  अष्टविध परीक्षा
                </span>
              </p>
              <p className="mb-6 mt-3 font-display text-[28px]/[1.15] font-semibold text-tm-deep sm:text-[32px]">Eight things the physician looks at</p>
              <Eightfold />
              <p className="mt-4 text-[14px] text-tm-muted">Alongside blood pressure, weight and any modern tests that are needed.</p>
            </div>
          </div>
        </Section>
        )}

        {/* ── Treatments, as a menu ── */}
        {shown("treatments") && groups.length > 0 && (
          <Section id="treatments">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="treatments" n={num()} dev="चिकित्सा" tag="Treatments" title="The care" mark="on offer" />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-tm-muted lg:pb-2">Consultations, Panchakarma and therapies at the clinic. Open one to read what it involves.</p>
            </div>
            <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-12 lg:grid-cols-2">
              {groups.map((g) => (
                <div key={g.key} className="cm-reveal min-w-0">
                  <h3 className="flex items-baseline justify-between gap-4 border-b-2 border-tm-maroon pb-3">
                    <span className="font-display text-[26px] font-semibold text-tm-deep">{g.label}</span>
                    <span lang="hi" aria-hidden className="text-[16px] text-tm-copper-ink">
                      {GROUP_DEV[g.key]}
                    </span>
                  </h3>
                  <ul className="divide-y divide-tm-line">
                    {g.items.map((s) => (
                      <li key={s.name}>
                        <details className="tm-open group [&_summary::-webkit-details-marker]:hidden">
                          <summary className="flex min-h-[56px] cursor-pointer list-none items-center gap-3 py-3 text-[17px] font-semibold text-tm-deep">
                            <span className="min-w-0">{s.name}</span>
                            <span aria-hidden className="mx-1 h-px min-w-6 flex-1 border-b border-dotted border-tm-copper/50" />
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-tm-gold-soft text-tm-copper-ink transition group-open:rotate-45 group-open:bg-tm-maroon group-open:text-white">
                              <Plus aria-hidden className="size-4" />
                            </span>
                          </summary>
                          <div className="pb-5 pr-12 text-[15px] leading-relaxed text-tm-muted">{s.text}</div>
                        </details>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {kerala.length > 0 && (
              <div className="cm-reveal mt-16 rounded-[32px] bg-tm-leaf p-6 text-white sm:p-10">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-tm-gold-2">Kerala therapies</p>
                    <p className="mt-2 font-display text-[28px]/[1.15] font-semibold sm:text-[34px]">The oil and herb therapies of Kerala</p>
                  </div>
                  <p className="max-w-sm text-[15px] leading-relaxed text-white/70">Given at the clinic after a consultation, and only when they suit you.</p>
                </div>
                <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {kerala.map((t) => (
                    <li key={t.name} className="rounded-[22px] bg-white/[0.07] p-5 ring-1 ring-white/10">
                      <p className="font-display text-[22px] font-semibold">
                        {t.name}{" "}
                        {t.dev && (
                          <span lang="sa" aria-hidden className="text-[16px] font-normal text-tm-gold-2">
                            {t.dev}
                          </span>
                        )}
                      </p>
                      <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-tm-gold-2/90">{t.meaning}</p>
                      <p className="mt-3 text-[15px] leading-relaxed text-white/75">{t.text}</p>
                      <p className="mt-3 flex items-center gap-2 text-[13px] font-semibold text-white/60">
                        <Clock aria-hidden className="size-4" /> {t.time}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Section>
        )}

        {/* ── Panchakarma ── */}
        {shown("panchakarma") && panchakarma && (
          <section id="panchakarma" aria-labelledby="panchakarma-title" className="relative scroll-mt-20 overflow-hidden bg-tm-deep px-4 py-20 text-white sm:px-6 lg:py-28">
            <div className="relative mx-auto max-w-[1200px]">
              <Heading id="panchakarma" n={num()} dev="पंचकर्म" tag="Panchakarma" title="The five" mark="actions" light lead="Planned only after an examination, and only if it suits you. Choose an action to read it." />
              <div className="cm-reveal mt-12">
                <PanchakarmaStar />
              </div>
              <ol className="mt-14 grid gap-px overflow-hidden rounded-[26px] bg-white/10 lg:grid-cols-3">
                {PANCHAKARMA_PHASES.map((p, i) => (
                  <li key={p.name} className="cm-reveal bg-tm-deep-2 p-6 sm:p-7" style={delay(i * 90)}>
                    <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-tm-gold-2">
                      Phase {i + 1} · {p.english}
                    </p>
                    <p className="mt-2 font-display text-[23px] font-semibold">
                      {p.name}{" "}
                      <span lang="sa" aria-hidden className="text-[16px] font-normal text-white/50">
                        {p.dev}
                      </span>
                    </p>
                    <p className="mt-2 text-[15px] leading-relaxed text-white/65">{p.text}</p>
                    <ul className="mt-4 space-y-2">
                      {p.steps.map((s) => (
                        <li key={s} className="flex gap-2.5 text-[14px] text-white/85">
                          <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-tm-copper-2" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* ── What patients come for ── */}
        {shown("conditions") && areas.length > 0 && (
          <Section id="conditions" className="bg-tm-paper">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-16">
              <div className="min-w-0">
                <Heading id="conditions" n={num()} dev="रोग" tag="Conditions" title="What patients" mark="come for" lead="Seen at the clinic, often alongside the care of your other doctors. Bring their reports and prescriptions." />
                <div className="cm-reveal relative mt-10 hidden aspect-[5/4] overflow-hidden rounded-[30px] shadow-tm lg:block">
                  <Image src={photos.side.src} alt={photos.side.alt} fill sizes="400px" className="object-cover" />
                  <div aria-hidden className="absolute inset-x-0 bottom-0">
                    <Kasavu />
                  </div>
                </div>
              </div>
              <ul className="grid min-w-0 content-start gap-4 sm:grid-cols-2">
                {areas.map((a, i) => (
                  <li key={a.area} className="cm-reveal rounded-[24px] bg-tm-cream p-5 ring-1 ring-tm-line" style={delay((i % 4) * 60)}>
                    <h3 className="flex items-baseline justify-between gap-3 font-display text-[20px]/[1.25] font-semibold text-tm-deep">
                      {CONDITION_AREA_LABEL[a.area]}
                      <span className="text-[13px] font-bold tabular-nums text-tm-copper-ink">{String(a.items.length).padStart(2, "0")}</span>
                    </h3>
                    <ul className="mt-3 space-y-1.5">
                      {a.items.map((c) => (
                        <li key={c} className="flex gap-2.5 text-[15px] text-tm-text/85">
                          <span aria-hidden className="mt-2 size-1.5 shrink-0 rotate-45 bg-tm-copper" />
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

        {/* ── The six seasons ── */}
        {shown("seasons") && (
        <Section id="seasons">
          <Heading id="seasons" n={num()} dev="ऋतुचर्या" tag="Ritucharya" title="Living with the" mark="seasons" lead="Ayurveda divides the year into six seasons, each with its own food and routine. General information; your own plan may differ." />
          <div className="cm-reveal mt-10">
            <RituCalendar />
          </div>
        </Section>
        )}

        {/* ── Taking medicines safely, over a full-width photo ── */}
        <section id="safety" aria-labelledby="safety-title" className="relative isolate scroll-mt-20 overflow-hidden px-4 py-20 text-white sm:px-6 lg:py-28">
          <Image src={photos.band.src} alt={photos.band.alt} fill sizes="100vw" className="-z-20 object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-tm-deep/85" />
          <div className="relative mx-auto max-w-[1200px]">
            <Heading id="safety" n={num()} dev="औषध" tag="Good to know" title="Taking Ayurvedic medicines" mark="safely" light long />
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {MEDICINE_SAFETY.map((s, i) => {
                const Icon = SAFETY_ICON[s.key];
                return (
                  <li key={s.key} className="cm-reveal rounded-[24px] bg-white/[0.08] p-6 ring-1 ring-white/15 backdrop-blur" style={delay(i * 70)}>
                    <span className="flex size-11 items-center justify-center rounded-full bg-tm-gold text-tm-deep">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <p className="mt-5 font-display text-[21px] font-semibold">{s.title}</p>
                    <p className="mt-2 text-[15px] leading-relaxed text-white/75">{s.text}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* ── Credentials, as a CV ── */}
        {shown("credentials") && hasCredentials && (
          <Section id="credentials" className="bg-tm-paper">
            <Heading id="credentials" n={num()} dev="शिक्षा" tag="Credentials" title="Training and" mark="registration" lead={`Where ${drFirst} studied, the council that registers the practice, and the societies ${drFirst} belongs to.`} />
            <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-3">
              {study.length > 0 && (
                <div className="cm-reveal min-w-0 rounded-[28px] bg-tm-cream p-6 ring-1 ring-tm-line sm:p-7">
                  <p className="flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.18em] text-tm-maroon">
                    <GraduationCap aria-hidden className="size-5 text-tm-copper-ink" /> Education
                  </p>
                  <ol className="mt-5 space-y-5">
                    {study.map((q) => (
                      <li key={`${q.degree}-${q.year}`} className="border-l-2 border-tm-copper/50 pl-4">
                        {q.year && <p className="text-[13px] font-bold tabular-nums text-tm-copper-ink">{q.year}</p>}
                        <p className="font-display text-[21px]/[1.2] font-semibold text-tm-deep">{q.degree}</p>
                        {q.specialization && !q.degree.includes(q.specialization) && <p className="mt-0.5 text-[15px] italic text-tm-madder">{q.specialization}</p>}
                        <p className="mt-1 text-[15px] text-tm-muted">{q.institute}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {d.registration.council && (
                <div className="cm-reveal flex min-w-0 flex-col rounded-[28px] bg-tm-maroon p-6 text-white sm:p-7" style={delay(80)}>
                  <p className="flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.18em] text-tm-gold-2">
                    <BadgeCheck aria-hidden className="size-5" /> Registration
                  </p>
                  <p className="mt-5 font-display text-[23px]/[1.2] font-semibold">{d.registration.council}</p>
                  <dl className="mt-5 space-y-3 text-[15px]">
                    {d.registration.number && (
                      <div>
                        <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">Registration no.</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums">{d.registration.number}</dd>
                      </div>
                    )}
                    {d.registration.nmrId && (
                      <div>
                        <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">NMR ID</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums">{d.registration.nmrId}</dd>
                      </div>
                    )}
                    {d.registration.year && (
                      <div>
                        <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">Registered in</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums">{d.registration.year}</dd>
                      </div>
                    )}
                  </dl>
                  <Kasavu className="mt-auto pt-6 opacity-80" />
                </div>
              )}
              {honours.length > 0 && (
                <div className="cm-reveal min-w-0 rounded-[28px] bg-tm-cream p-6 ring-1 ring-tm-line sm:p-7" style={delay(160)}>
                  <p className="flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.18em] text-tm-maroon">
                    <Award aria-hidden className="size-5 text-tm-copper-ink" /> Memberships and awards
                  </p>
                  <ul className="mt-5 space-y-4">
                    {honours.map((h) => (
                      <li key={h.key} className="flex gap-3">
                        <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full", h.kind === "award" ? "bg-tm-gold text-tm-deep" : "bg-tm-leaf-soft text-tm-leaf")}>
                          {h.kind === "award" ? <Award aria-hidden className="size-4" /> : <Users aria-hidden className="size-4" />}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-semibold leading-snug text-tm-deep">{h.title}</span>
                          <span className="block text-[14px] text-tm-muted">{[h.detail, h.year && (h.kind === "member" ? `Since ${h.year}` : h.year)].filter(Boolean).join(" · ")}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {d.publications.length > 0 && (
              <div className="cm-reveal mt-10">
                <h3 className="flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.18em] text-tm-maroon">
                  <BookOpen aria-hidden className="size-5 text-tm-copper-ink" /> Publications
                </h3>
                <ul className="mt-3 divide-y divide-tm-line border-y border-tm-line">
                  {d.publications.map((p) => (
                    <li key={p.title} className="py-4">
                      {p.url ? (
                        <a href={p.url} target="_blank" rel="noopener" className="font-semibold text-tm-deep underline-offset-4 hover:underline">
                          {p.title}
                        </a>
                      ) : (
                        <span className="font-semibold text-tm-deep">{p.title}</span>
                      )}
                      <span className="block text-sm text-tm-muted">{[p.journal, p.year].filter(Boolean).join(", ")}</span>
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
            <Heading id="clinics" n={num()} dev="चिकित्सालय" tag="Clinics" title="Where to" mark="find us" lead={mainClinics.length > 1 ? `${drFirst} sees patients at ${mainClinics.length} clinics, each with its own days.` : "The clinic's address and its week."} />
            <div className="cm-reveal mt-10">
              <ClinicCards clinics={mainClinics} />
            </div>
            <VisitingHospitals hospitals={visiting} />
          </Section>
        )}

        {/* ── Appointment ── */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative scroll-mt-20 bg-tm-gold-soft/60 px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="cm-reveal rounded-[34px] bg-tm-paper p-6 shadow-tm-lg ring-1 ring-tm-line sm:p-10">
              <Label dev="भेंट">Appointments</Label>
              <h2 id="appointment-title" className="mt-4 font-display text-[38px]/[1.05] font-semibold text-tm-deep sm:text-[48px]/[1.04]">
                Book a <Key>consultation</Key>
              </h2>
              <p className="mb-7 mt-3 text-[16px] text-tm-muted">Send a request and the clinic will call you back to confirm a time. Fields marked * are needed.</p>
              <AppointmentForm doctorId={d.id} doctorName={d.fullName} clinics={formClinics} />
            </div>
            <aside className="cm-reveal flex flex-col gap-4" style={delay(80)}>
              <div className="rounded-[30px] bg-tm-maroon p-6 text-white sm:p-8">
                <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-tm-gold-2">Bring with you</p>
                <ul className="mt-4 space-y-3 text-[15px] text-white/85">
                  {["Recent reports and prescriptions", "The medicines and supplements you take, home remedies too", "A note of what you eat on a usual day", "Come for the first visit without a heavy meal just before"].map((t) => (
                    <li key={t} className="flex gap-3">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-tm-gold-2" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              {clinic && (
                <div className="rounded-[30px] bg-tm-paper p-6 ring-1 ring-tm-line sm:p-8">
                  <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-tm-copper-ink">{d.clinics.length > 1 ? "Main clinic" : "Clinic"}</p>
                  <p className="mt-1.5 font-display text-[22px] font-semibold text-tm-deep">{clinic.name}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-tm-text/80">{clinic.fullAddress}</p>
                  {hours && (
                    <p className="mt-3 flex gap-2 text-sm leading-relaxed text-tm-deep">
                      <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-tm-copper-ink" />
                      {hours}
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {phone && (
                      <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tm-maroon px-5 text-sm font-bold text-white transition hover:bg-tm-deep">
                        <Phone aria-hidden className="size-4 text-tm-gold-2" /> {formatPhone(phone)}
                      </a>
                    )}
                    {waHref && (
                      <a href={waHref} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tm-cream px-5 text-sm font-semibold text-tm-deep ring-1 ring-tm-line transition hover:ring-tm-copper">
                        <MessageCircle aria-hidden className="size-4 text-[#1a9e4b]" /> WhatsApp
                      </a>
                    )}
                  </div>
                  {d.email && (
                    <a href={`mailto:${d.email}`} className="mt-4 flex items-center gap-2 break-all text-sm font-semibold text-tm-deep hover:underline">
                      <Mail aria-hidden className="size-4 shrink-0 text-tm-copper-ink" /> {d.email}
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
                  <div className="relative rounded-[34px] bg-tm-paper p-3 shadow-tm-lg ring-1 ring-tm-line">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[26px] bg-tm-gold-soft">
                      <Image src={d.interestsPhoto.url} alt={d.interestsPhoto.alt} fill sizes="(min-width: 1024px) 360px, 90vw" className="object-cover" />
                    </div>
                    <Kasavu className="mx-1 mt-3" />
                  </div>
                  {d.interestsPhoto.caption && <figcaption className="mt-5 text-center font-display text-[17px] italic text-tm-madder">{d.interestsPhoto.caption}</figcaption>}
                </figure>
              )}
              <div className="min-w-0">
                <Heading id="beyond" n={num()} dev="रुचि" tag="Beyond the clinic" title={story?.title ?? "Away from the clinic"} long={(story?.title.length ?? 0) > 26} lead={`What keeps ${drFirst} going outside clinic hours.`} />
                {d.interests.length > 0 && (
                  <ul className="cm-reveal mt-6 flex flex-wrap gap-2">
                    {d.interests.map((it, i) => (
                      <li key={it} className={cn("rounded-full px-4 py-2 text-sm font-semibold text-tm-deep", i % 3 === 0 ? "bg-tm-gold-soft" : i % 3 === 1 ? "bg-tm-leaf-soft" : "bg-tm-paper ring-1 ring-tm-line")}>
                        {it}
                      </li>
                    ))}
                  </ul>
                )}
                {story && (
                  <article aria-label={story.title} className="cm-reveal mt-8">
                    <StoryBody
                      blocks={story.blocks}
                      className="text-[17px] leading-[1.85] text-tm-text/80 [&>*+*]:mt-5 [&>h4:first-child]:!mt-0"
                      first="font-display text-[21px] leading-relaxed text-tm-deep"
                      heading="font-display font-semibold text-tm-deep"
                      bold="font-bold text-tm-deep"
                      marker="marker:text-tm-copper"
                    />
                  </article>
                )}
              </div>
            </div>
          </Section>
        )}

        {/* ── Health tips ── */}
        {tips.length > 0 && (
          <Section id="health-tips" className="bg-tm-paper">
            <Heading id="health-tips" n={num()} dev="आरोग्य" tag="Health tips" title="Good to" mark="know" lead="Short, general health information. Not a substitute for a consultation." />
            <HealthTipsSection tips={tips} />
          </Section>
        )}

        {/* ── Gallery ── */}
        {shown("gallery") && d.gallery.length > 0 && (
          <Section id="gallery">
            <Heading id="gallery" n={num()} dev="चित्र" tag="Photos" title="At the" mark="clinic" />
            <div className="cm-reveal mt-10">
              <Gallery images={d.gallery} />
            </div>
          </Section>
        )}

        {/* ── FAQ ── */}
        {shown("faq") && faq.length > 0 && (
          <Section id="faq" className="bg-tm-paper">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
              <div className="min-w-0">
                <Heading id="faq" n={num()} dev="प्रश्न" tag="Questions" title="Before" mark="you come" lead="Not answered here? Call or message the clinic." />
                {phone && (
                  <a href={`tel:+${phone}`} className="cm-reveal mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-tm-maroon px-6 font-bold text-white transition hover:bg-tm-deep">
                    <Phone aria-hidden className="size-4 text-tm-gold-2" /> {formatPhone(phone)}
                  </a>
                )}
              </div>
              <div className="min-w-0 divide-y divide-tm-line border-y border-tm-line">
                {faq.map((f, i) => (
                  <details key={f.q} className="tm-open cm-reveal group [&_summary::-webkit-details-marker]:hidden" open={i === 0}>
                    <summary className="flex min-h-[64px] cursor-pointer list-none items-center gap-4 py-4 text-[17px] font-bold text-tm-deep">
                      <span className="w-7 shrink-0 font-display text-[15px] font-semibold tabular-nums text-tm-copper-ink">{String(i + 1).padStart(2, "0")}</span>
                      <span className="flex-1">{f.q}</span>
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-tm-cream text-tm-maroon transition group-open:rotate-45 group-open:bg-tm-maroon group-open:text-white">
                        <Plus aria-hidden className="size-4" />
                      </span>
                    </summary>
                    <div className="pb-6 pl-11 pr-14 leading-relaxed text-tm-text/80">{f.a}</div>
                  </details>
                ))}
              </div>
            </div>
          </Section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative overflow-hidden bg-tm-deep px-4 text-white sm:px-6">
        <Kasavu className="absolute inset-x-0 top-0" />
        <Lamp className="pointer-events-none absolute -right-16 top-10 size-[340px] text-white/[0.035]" />
        <div className="relative mx-auto max-w-[1200px] pt-16">
          <div className="flex flex-col gap-6 rounded-[32px] bg-tm-maroon p-7 ring-1 ring-tm-gold/30 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <p className="max-w-2xl font-display text-[32px]/[1.08] font-semibold sm:text-[44px]/[1.04]">
              Begin with a <Key light>consultation.</Key>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-tm-gold px-6 font-bold text-tm-deep transition hover:bg-tm-gold-2">
                <CalendarCheck aria-hidden className="size-[18px]" /> Book
              </a>
              {phone && (
                <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white/10 px-6 font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20">
                  <Phone aria-hidden className="size-[18px] text-tm-gold-2" /> Call now
                </a>
              )}
            </div>
          </div>

          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.15fr_0.65fr_1.45fr_1.05fr]">
            <div>
              <p className="flex items-center gap-2.5 font-display text-[21px] font-semibold">
                <span className="flex size-9 items-center justify-center rounded-full bg-white/10 text-tm-gold-2">
                  <Lamp className="size-[18px]" />
                </span>
                {d.fullName}
              </p>
              <p className="mt-2 text-[13px] font-semibold text-tm-copper-2">{label}</p>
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
                    <Phone aria-hidden className="size-4 text-tm-gold-2" />
                    <a href={`tel:+${phone}`} className="hover:text-white">
                      {formatPhone(phone)}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-tm-gold-2" />
                    <a href={`mailto:${d.email}`} className="break-words hover:text-white">
                      {d.email}
                    </a>
                  </li>
                )}
                {clinic && (
                  <li className="flex gap-2.5">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-tm-gold-2" />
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
          className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-tm-lg transition hover:scale-105 sm:flex"
        >
          <MessageCircle aria-hidden className="size-7" />
        </a>
      )}
    </div>
  );
}
