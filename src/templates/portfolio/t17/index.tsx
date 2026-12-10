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
import { ALONGSIDE, CARE_KINDS, FOLLOW_UP_STEPS, HOMOEO_AREA_LABEL, HOMOEO_AREA_ORDER, HOMOEO_FACTS, homoeoArea, homoeoFaqs, type HomoeoArea } from "@/templates/shared/homoeopathy";
import type { PortfolioTemplateProps, PublicDoctor } from "@/templates/types";
import { ClinicCards } from "./ClinicCards";
import { Darkroom } from "./Darkroom";
import { CaseNotebook, DoseChecklist, LabelReader } from "./Interactive";
import { Eyebrow, Flourish, initials, Key, Nib } from "./Marks";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Doctor design "Sepia" (slot t17), homoeopathic doctors' design 3. A
 * physician's casebook: sepia-ink browns on parchment, with a sea teal for
 * what you can press; serif headings whose key word is a teal italic with a
 * pen line drawn under it; sections marked § I, § II… (a CSS counter, so
 * the numbers close up when one hides); a pen-nib mark.
 *
 * parchment running head → hero: the name, words and a ledger of the
 * practice at the left; at the right a contact sheet whose prints develop
 * from sepia into colour (the portrait large, two remedy prints taking
 * turns, a card between them) → preface → the case history as a notebook
 * with a thumb index → recent or long-standing, side by side, and the
 * course of follow-ups as chapters → a medicine's label to read, part by
 * part (potency and form change on it) → homoeopathy in India, in
 * numbers → the care on offer as index cards → what patients come for, as
 * a book's index → before each dose, a checklist beside a photo → N.B.:
 * alongside other care, and when it is urgent → credentials as a
 * certificate → clinics → appointment → beyond the clinic → health tips →
 * gallery → FAQ → footer.
 *
 * Photos: always the homoeopathy set (a category design keeps its
 * category's photos), with the doctor's own in place of any they replaced;
 * without a portrait the large print shows the initials. Every section
 * hides itself when its data is empty. Presentation only: H1, intro and
 * JSON-LD come from the shared wrapper. Shared widgets are re-coloured by
 * `.se-theme`.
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

const AREA_ICON: Record<HomoeoArea, typeof Pill> = { skin: Sparkles, breathing: Wind, digestion: Leaf, women: HeartPulse, children: Baby, joints: Hand, mind: Brain, other: Plus };
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"] as const;

const delay = (ms: number) => ({ ["--cm-delay" as string]: `${ms}ms` });

/** A numbered section of the book (its § number comes from the CSS counter). */
function Section({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("se-sec relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28", className)}>
      <div className="relative mx-auto max-w-[1200px]">{children}</div>
    </section>
  );
}

/** Section heading: the § mark and a small-caps label, then a serif title whose `mark` word is a teal italic over a pen line. */
function Heading({ id, tag, title, mark, after, lead, light, center, long, className }: { id: string; tag: string; title: string; mark?: string; after?: string; lead?: string; light?: boolean; center?: boolean; long?: boolean; className?: string }) {
  return (
    <div className={cn("cm-reveal max-w-2xl", center && "mx-auto text-center", className)}>
      <Eyebrow light={light} center={center}>
        {tag}
      </Eyebrow>
      <h2
        id={`${id}-title`}
        className={cn("mt-4 break-words font-display font-medium tracking-[-0.02em]", long ? "text-[32px]/[1.12] sm:text-[44px]/[1.08]" : "text-[38px]/[1.06] sm:text-[54px]/[1.03]", light ? "text-white" : "text-se-ink")}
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
      {lead && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/70" : "text-se-muted")}>{lead}</p>}
    </div>
  );
}

/** The doctor's portrait, or their initials on umber. */
function Portrait({ d, sizes, priority, className }: { d: PublicDoctor; sizes: string; priority?: boolean; className?: string }) {
  return d.photo ? (
    <Image src={d.photo.url} alt={d.photo.alt} fill priority={priority} sizes={sizes} className={cn("object-cover object-top", className)} />
  ) : (
    <span aria-hidden className="flex h-full items-center justify-center bg-se-umber font-display text-[96px] font-semibold text-se-sepia-2">
      {initials(d.fullName)}
    </span>
  );
}

/** A photo held on the page by corners, with an italic caption under it. */
function Plate({ src, alt, caption, sizes, aspect, className }: { src: string; alt: string; caption?: string; sizes: string; aspect: string; className?: string }) {
  return (
    <figure className={cn("cm-reveal", className)}>
      <div className="se-corners rounded-[4px] bg-se-paper p-2.5 shadow-se-lg">
        <div className={cn("relative overflow-hidden rounded-[2px] bg-se-line", aspect)}>
          <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
        </div>
      </div>
      {caption && <figcaption className="mt-3 text-center font-display text-[16px] italic text-se-sepia">{caption}</figcaption>}
    </figure>
  );
}

export default function SepiaPortfolio({ doctor: d, seo }: PortfolioTemplateProps) {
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
  const notes = ALONGSIDE.slice(0, -1);
  const urgent = ALONGSIDE[ALONGSIDE.length - 1];
  const hours = clinic ? openDaysSummary(clinic.timings).replace(/ \| /g, " · ") : "";

  const services = d.services.map((s) => ({ name: s.name, text: describeService(s.name, s.description).text, consult: /consult|follow|case|online|video|tele/i.test(s.name) }));
  const areas = HOMOEO_AREA_ORDER.map((a) => ({ key: a, label: HOMOEO_AREA_LABEL[a], items: d.conditionsTreated.filter((c) => homoeoArea(c) === a) })).filter((a) => a.items.length);
  const hasCredentials = d.qualifications.length > 0 || !!d.registration.council || d.memberships.length > 0 || d.awards.length > 0 || d.publications.length > 0;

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
    <div id="se-top" className="se-theme se-book overflow-x-clip bg-se-vellum font-sans text-se-text">
      <RevealObserver rootId="se-top" />
      <Nav name={d.fullName} label={label} links={nav} phone={phone} />

      <main>
        {/* ── Hero: the doctor's words at the left; a contact sheet of prints developing at the right ── */}
        <section id="top" aria-label="Introduction" className="se-grain relative bg-se-parchment">
          <div className="relative mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 pb-14 pt-10 sm:px-6 lg:min-h-[min(calc(100svh-74px),820px)] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14 lg:pb-16 lg:pt-8">
            <div className="min-w-0">
              <p className="cm-rise flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.2em] text-se-teal">
                <Nib className="size-5 shrink-0 text-se-sepia" />
                {[label, clinic?.area.name].filter(Boolean).join(" · ")}
              </p>
              <div
                className="cm-rise mt-6 [&_h1]:!font-display [&_h1]:!text-[48px] [&_h1]:!font-medium [&_h1]:!leading-[1.02] [&_h1]:!tracking-[-0.03em] [&_h1]:!text-se-ink sm:[&_h1]:!text-[66px] xl:[&_h1]:!text-[80px] short:[&_h1]:!text-[60px] [&_p:first-of-type]:!mt-4 [&_p:first-of-type]:!text-[18px] [&_p:first-of-type]:!font-semibold [&_p:first-of-type]:!text-se-teal [&_p]:!text-se-muted [&_svg]:!text-se-sepia"
                style={delay(100)}
              >
                {seo.heading}
              </div>
              {d.degreesLine && (
                <p className="cm-rise mt-5 flex items-center gap-3 font-display text-[20px] italic text-se-sepia" style={delay(180)}>
                  <span aria-hidden className="h-px w-8 bg-se-sepia/50" />
                  {d.degreesLine}
                </p>
              )}
              {d.shortBio && (
                <p className="cm-rise mt-5 max-w-xl text-[17px] leading-relaxed text-se-text/80" style={delay(240)}>
                  {d.shortBio}
                </p>
              )}
              <div className="cm-rise mt-8 flex flex-wrap gap-3" style={delay(320)}>
                <a href="#appointment" className="group inline-flex min-h-[56px] items-center gap-3 rounded-full bg-se-teal pl-6 pr-2 font-bold text-white shadow-se-lg transition hover:bg-se-ink">
                  Book a consultation
                  <span className="flex size-10 items-center justify-center rounded-full bg-se-vellum text-se-teal transition group-hover:translate-x-0.5">
                    <ArrowRight aria-hidden className="size-4" />
                  </span>
                </a>
                {phone && (
                  <a href={`tel:+${phone}`} className="inline-flex min-h-[56px] items-center gap-2 rounded-full border-2 border-se-ink/80 px-6 font-semibold text-se-ink transition hover:bg-se-ink hover:text-white">
                    <Phone aria-hidden className="size-5" /> Call the clinic
                  </a>
                )}
                {waHref && (
                  <a href={waHref} target="_blank" rel="noopener" aria-label="WhatsApp" className="inline-flex size-[56px] items-center justify-center rounded-full bg-[#25D366] text-white transition hover:-translate-y-0.5">
                    <MessageCircle aria-hidden className="size-6" />
                  </a>
                )}
              </div>
              {facts.length > 0 && (
                <dl className="cm-rise mt-10 grid max-w-xl grid-cols-[repeat(auto-fit,minmax(110px,1fr))] border-y-[3px] border-double border-se-sepia/35" style={delay(400)}>
                  {facts.map((f, i) => (
                    <div key={f.key} className={cn("py-3.5 pr-4", i > 0 && "border-l border-se-sepia/25 pl-4")}>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-se-muted">{f.label}</dt>
                      <dd className="mt-0.5 font-display text-[20px]/[1.25] font-semibold text-se-ink">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <Darkroom
              prints={photos.hero}
              portrait={<Portrait d={d} sizes="(min-width: 1024px) 400px, 100vw" priority />}
              card={
                <div className="flex h-full items-center gap-4 rounded-[6px] bg-se-ink p-4 text-white shadow-se sm:p-5">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-se-sepia-2/40 text-se-sepia-2">
                    {d.registration.council ? <BadgeCheck aria-hidden className="size-6" /> : <Nib className="size-6" />}
                  </span>
                  <span className="min-w-0">
                    {d.practiceSinceYear ? (
                      <span className="block font-display text-[20px] font-semibold leading-tight">
                        Practising since <span className="italic text-se-teal-2">{d.practiceSinceYear}</span>
                      </span>
                    ) : (
                      <span className="block font-display text-[20px] font-semibold leading-tight">{label}</span>
                    )}
                    <span className="mt-1 block text-[13px] leading-snug text-white/70">{d.registration.council ? `Registered with the ${d.registration.council}` : clinic ? `${clinic.name}, ${clinic.area.name}` : d.fullName}</span>
                  </span>
                </div>
              }
            />
          </div>
        </section>

        {/* ── Preface ── */}
        {shown("about") && (
        <Section id="about" className="bg-se-paper">
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
            <div className="mx-auto w-full max-w-[420px] lg:sticky lg:top-28">
              <Plate src={photos.feature.src} alt={photos.feature.alt} caption="Fig. 1 · From the dispensary" sizes="(min-width: 1024px) 420px, 90vw" aspect="aspect-[4/5]" />
            </div>
            <div className="min-w-0">
              <Heading id="about" tag="Preface" title="Meet" mark={drFirst} className="!max-w-none" />
              <div className="cm-reveal mt-7 font-display text-[23px] leading-snug text-se-ink sm:text-[27px]">{seo.intro}</div>
              {d.fullBioHtml && (
                <div
                  className="se-dropcap prose-bio mt-6 text-[17px] leading-[1.85] text-se-text/80 [&_li]:border-b [&_li]:border-se-line [&_li]:py-2.5 [&_li]:text-[16px] [&_li]:font-semibold [&_li]:text-se-ink [&_ul]:mt-6 [&_ul]:grid [&_ul]:!list-none [&_ul]:gap-x-8 [&_ul]:!pl-0 sm:[&_ul]:grid-cols-2"
                  dangerouslySetInnerHTML={{ __html: d.fullBioHtml }}
                />
              )}
              {(specialties.length > 0 || d.degreesLine) && (
                <dl className="cm-reveal mt-8 grid gap-5 rounded-[6px] border-l-4 border-se-teal bg-se-vellum p-5 sm:grid-cols-2">
                  {specialties.length > 0 && (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-se-teal">Practice</dt>
                      <dd className="mt-0.5 font-semibold text-se-ink">{[d.systemLabel, ...specialties].filter(Boolean).join(" · ")}</dd>
                    </div>
                  )}
                  {d.degreesLine && (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-se-teal">Qualifications</dt>
                      <dd className="mt-0.5 font-semibold text-se-ink">{d.degreesLine}</dd>
                    </div>
                  )}
                </dl>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-se-teal px-6 font-bold text-white transition hover:bg-se-ink">
                  Book a consultation <ArrowRight aria-hidden className="size-4" />
                </a>
                <a href={cardHref} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-se-paper px-6 font-semibold text-se-ink ring-1 ring-se-line transition hover:ring-se-teal">
                  <IdCard aria-hidden className="size-5 text-se-teal" /> Digital visiting card
                </a>
              </div>
            </div>
          </div>
        </Section>
        )}

        {/* ── The case history, as a notebook ── */}
        {shown("case") && (
        <Section id="case" className="se-grain bg-se-parchment">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Heading id="case" tag="Your first consultation" title="Your case," mark="written down" after="in full" long lead="A homoeopathic case history goes well beyond the complaint. It has eight parts; turn to each to see what it covers and what you may be asked." />
            <p className="cm-reveal flex max-w-xs items-center gap-3 text-[15px] font-semibold text-se-ink lg:pb-2">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-se-sepia/40 text-se-sepia">
                <Clock aria-hidden className="size-5" />
              </span>
              The first visit takes 45 minutes to an hour.
            </p>
          </div>
          <div className="cm-reveal mt-12">
            <CaseNotebook />
          </div>
        </Section>
        )}

        {/* ── Recent or long-standing, side by side; the course of follow-ups as chapters ── */}
        {shown("course") && (
        <Section id="course" className="bg-se-paper">
          <Heading id="course" tag="The course of care" title="A recent illness, or a" mark="long-standing" after="one" long lead="The two are seen differently: how long the visit takes, and how soon you come back." className="!max-w-3xl" />
          <div className="relative mt-12 grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2 md:gap-10">
            <span aria-hidden className="absolute left-1/2 top-1/2 z-10 hidden size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-se-line bg-se-paper font-display text-[18px] italic text-se-sepia md:flex">or</span>
            {CARE_KINDS.map((k, i) => (
              <article key={k.key} className={cn("cm-reveal flex flex-col rounded-[6px] p-6 sm:p-8", i === 0 ? "bg-se-vellum ring-1 ring-se-line" : "bg-se-ink text-white")} style={delay(i * 90)}>
                <p className={cn("font-display text-[15px] italic", i === 0 ? "text-se-sepia" : "text-se-sepia-2")}>{i === 0 ? "Days" : "Months"}</p>
                <h3 className={cn("mt-1 font-display text-[30px] font-semibold", i === 0 ? "text-se-ink" : "text-white")}>{k.name}</h3>
                <p className={cn("mt-3 font-display text-[18px] italic leading-snug", i === 0 ? "text-se-teal" : "text-se-teal-2")}>{k.examples}</p>
                <p className={cn("mt-4 text-[16px] leading-relaxed", i === 0 ? "text-se-text/80" : "text-white/75")}>{k.text}</p>
                <p className={cn("mt-auto flex items-center gap-2.5 border-t pt-4 text-[15px] font-bold", i === 0 ? "border-se-line text-se-ink" : "border-white/15 text-white")}>
                  <CalendarCheck aria-hidden className={cn("size-[18px]", i === 0 ? "text-se-teal" : "text-se-teal-2")} /> {k.visits}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-16">
            <p className="cm-reveal text-[12px] font-bold uppercase tracking-[0.2em] text-se-teal">For a long-standing problem, chapter by chapter</p>
            <ol className="relative mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              <span aria-hidden className="absolute inset-x-0 top-[22px] hidden h-px bg-se-sepia/30 lg:block" />
              {FOLLOW_UP_STEPS.map((s, i) => (
                <li key={s.title} className="cm-reveal relative" style={delay(i * 90)}>
                  <span className="relative flex size-11 items-center justify-center rounded-full border border-se-sepia/50 bg-se-paper font-display text-[17px] font-semibold italic text-se-sepia">{ROMAN[i]}</span>
                  <p className="mt-4 text-[12px] font-bold uppercase tracking-[0.16em] text-se-teal">{s.time}</p>
                  <p className="mt-1 font-display text-[23px] font-semibold text-se-ink">{s.title}</p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-se-muted">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Section>
        )}

        {/* ── Reading a medicine's label ── */}
        {shown("medicines") && (
        <Section id="medicines" className="se-grain bg-se-parchment">
          <Heading id="medicines" tag="Your medicine" title="What the label" mark="tells you" long lead="A homoeopathic medicine is labelled with its name, its potency and its form. Press each part of this example label, and try a different potency or form on it." className="!max-w-3xl" />
          <div className="cm-reveal mt-12">
            <LabelReader doctorName={d.fullName} />
          </div>
          <p className="cm-reveal mt-8 max-w-3xl text-[14px] leading-relaxed text-se-muted">The doctor chooses the medicine, its potency and its form for you. Medicines are made in licensed pharmacies to the standards of the Homoeopathic Pharmacopoeia of India.</p>
        </Section>
        )}

        {/* ── Homoeopathy in India, in numbers ── */}
        <section aria-labelledby="india-title" className="bg-se-ink px-4 py-16 text-white sm:px-6 lg:py-20">
          <div className="mx-auto max-w-[1200px]">
            <div className="cm-reveal flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <Eyebrow light numbered={false}>
                  Homoeopathy in India
                </Eyebrow>
                <h2 id="india-title" className="mt-3 font-display text-[30px]/[1.12] font-medium tracking-[-0.02em] sm:text-[38px]/[1.1]">
                  A recognised system, with its own <Key light>standards</Key>
                </h2>
              </div>
              <p className="max-w-sm text-[15px] leading-relaxed text-white/65">One of the AYUSH systems under the Ministry of Ayush, practised by registered homoeopathic doctors.</p>
            </div>
            <dl className="mt-12 grid grid-cols-[minmax(0,1fr)] border-t border-white/15 sm:grid-cols-2 lg:grid-cols-4">
              {HOMOEO_FACTS.map((f, i) => (
                <div key={f.big} className={cn("cm-reveal border-b border-white/15 py-7 sm:pr-6 lg:border-b-0", i % 2 === 1 && "sm:border-l sm:pl-6", i === 2 && "lg:border-l lg:pl-6")} style={delay(i * 80)}>
                  <dt className="font-display text-[46px] font-medium leading-none text-se-sepia-2">{f.big}</dt>
                  <dd className="mt-4 text-[15px] leading-relaxed text-white/75">{f.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── The care on offer, as index cards ── */}
        {shown("care") && services.length > 0 && (
          <Section id="care" className="bg-se-vellum">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="care" tag="Care" title="What the clinic" mark="offers" />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-se-muted lg:pb-2">Every course begins with a consultation, and is planned alongside the care of your other doctors.</p>
            </div>
            <ul className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s, i) => (
                <li key={s.name} className="cm-reveal flex min-w-0 flex-col rounded-[4px] border-t-[5px] border-se-teal bg-se-paper p-6 shadow-se" style={delay((i % 3) * 70)}>
                  <span className="flex items-center justify-between gap-3">
                    <span className="font-display text-[15px] italic text-se-sepia">No. {String(i + 1).padStart(2, "0")}</span>
                    {s.consult && <span className="rounded-sm bg-se-teal-soft px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-se-teal">Consultation</span>}
                  </span>
                  <h3 className="mt-3 font-display text-[22px]/[1.2] font-semibold text-se-ink">{s.name}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-se-muted">{s.text}</p>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* ── What patients come for, as a book's index ── */}
        {shown("conditions") && areas.length > 0 && (
          <Section id="conditions" className="bg-se-paper">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,330px)] lg:items-end lg:gap-16">
              <Heading id="conditions" tag="Index" title="What patients" mark="come for" lead="Seen at the clinic, often alongside the care of your other doctors. Bring their reports and prescriptions." />
              <Plate src={photos.side.src} alt={photos.side.alt} sizes="330px" aspect="aspect-[16/10]" className="hidden lg:block" />
            </div>
            <div className="mt-14 columns-1 gap-12 sm:columns-2 lg:columns-3">
              {areas.map((a, i) => {
                const Icon = AREA_ICON[a.key];
                return (
                  <section key={a.key} aria-label={a.label} className="cm-reveal mb-10 break-inside-avoid" style={delay((i % 3) * 60)}>
                    <h3 className="flex items-center gap-3 border-b-2 border-se-ink pb-2.5">
                      <Icon aria-hidden className="size-5 text-se-teal" />
                      <span className="flex-1 font-display text-[22px] font-semibold text-se-ink">{a.label}</span>
                      <span className="font-display text-[15px] italic text-se-sepia">{a.items.length}</span>
                    </h3>
                    <ul className="mt-2">
                      {a.items.map((c) => (
                        <li key={c} className="flex items-baseline gap-3 border-b border-se-line py-2 text-[15.5px] text-se-text/85">
                          <span aria-hidden className="text-se-sepia">–</span>
                          {c}
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </Section>
        )}

        {/* ── Before each dose: a checklist, beside a photo ── */}
        {shown("taking") && (
        <Section id="taking" className="se-grain bg-se-parchment">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-16">
            <div className="min-w-0">
              <Heading id="taking" tag="Good to know" title="Before each" mark="dose" lead="The usual advice for homoeopathic medicines, to tick through as you read. Your own instructions are written on your prescription." />
              <Plate src={photos.band.src} alt={photos.band.alt} sizes="440px" aspect="aspect-[4/3]" className="mt-10 hidden lg:block" />
            </div>
            <div className="cm-reveal min-w-0">
              <DoseChecklist />
            </div>
          </div>
        </Section>
        )}

        {/* ── N.B.: alongside other care, and when it is urgent ── */}
        <Section id="alongside" className="bg-se-paper">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-14">
            <p aria-hidden className="cm-reveal font-display text-[90px] font-medium italic leading-[0.8] text-se-sepia/80 lg:text-[150px]">N.B.</p>
            <div className="min-w-0">
              <Heading id="alongside" tag="Your safety" title="Alongside your other care," mark="never instead" long className="!max-w-3xl" />
              <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] md:grid-cols-3">
                {notes.map((s, i) => (
                  <li key={s.title} className={cn("cm-reveal border-t border-se-line py-6 md:border-t-0 md:py-0", i > 0 && "md:border-l md:pl-6", i < notes.length - 1 && "md:pr-6")} style={delay(i * 70)}>
                    <p className="flex items-center gap-2.5 font-display text-[21px] font-semibold text-se-ink">
                      <Check aria-hidden className="size-5 shrink-0 text-se-teal" />
                      {s.title}
                    </p>
                    <p className="mt-2 text-[15px] leading-relaxed text-se-muted">{s.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {urgent && (
            <div className="cm-reveal mt-12 flex flex-col gap-5 rounded-[6px] bg-se-ink p-6 text-white sm:flex-row sm:items-center sm:p-8">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-se-teal-2 text-se-teal-2">
                <ShieldAlert aria-hidden className="size-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[24px] font-semibold">{urgent.title}</p>
                <p className="mt-1 text-[15px] leading-relaxed text-white/75">{urgent.text}</p>
              </div>
              <a href="tel:108" className="inline-flex min-h-[56px] shrink-0 items-center justify-center gap-2 rounded-full bg-se-teal-2 px-7 font-display text-[24px] font-semibold text-se-ink transition hover:bg-white">
                <Phone aria-hidden className="size-5" /> 108
              </a>
            </div>
          )}
        </Section>

        {/* ── Credentials, as a certificate ── */}
        {shown("credentials") && hasCredentials && (
          <Section id="credentials" className="se-grain bg-se-parchment">
            <Heading id="credentials" tag="Credentials" title="Training and" mark="registration" center lead={`Where ${drFirst} studied, the council that registers the practice, and the societies ${drFirst} belongs to.`} />
            <div className="cm-reveal mx-auto mt-12 max-w-4xl rounded-[6px] bg-se-paper p-2.5 shadow-se-lg sm:p-3.5">
              <div className="rounded-[3px] border-[5px] border-double border-se-sepia/45 px-5 py-10 text-center sm:px-12 sm:py-12">
                <Flourish className="mx-auto h-3 w-12 text-se-sepia" />
                {d.qualifications.length > 0 && (
                  <>
                    <p className="mt-4 text-[12px] font-bold uppercase tracking-[0.24em] text-se-teal">Qualifications</p>
                    <ul className="mt-6 grid gap-8 sm:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
                      {d.qualifications.map((q) => (
                        <li key={`${q.degree}-${q.year ?? ""}`} className="min-w-0">
                          <GraduationMark />
                          <p className="mt-2 font-display text-[28px] font-semibold leading-tight text-se-ink">{q.degree}</p>
                          {q.specialization && !q.degree.includes(q.specialization) && <p className="mt-1 font-display text-[17px] italic text-se-teal">{q.specialization}</p>}
                          <p className="mt-2 text-[15px] leading-snug text-se-muted">{q.institute}</p>
                          {q.year && <p className="mt-1 font-display text-[16px] italic text-se-sepia">{q.year}</p>}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {d.registration.council && (
                  <div className="mx-auto mt-10 flex max-w-xl flex-col items-center gap-4 border-t border-se-line pt-8 sm:flex-row sm:text-left">
                    <span className="flex size-[84px] shrink-0 -rotate-6 flex-col items-center justify-center rounded-full border-[3px] border-double border-se-teal text-se-teal">
                      <BadgeCheck aria-hidden className="size-6" />
                      {d.registration.year && <span className="mt-0.5 font-display text-[15px] font-semibold">{d.registration.year}</span>}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-[21px] font-semibold leading-snug text-se-ink">Registered with the {d.registration.council}</span>
                      <span className="mt-1 block text-[14px] text-se-muted">{[d.registration.number && `Reg. no. ${d.registration.number}`, d.registration.nmrId && `NMR ID ${d.registration.nmrId}`].filter(Boolean).join(" · ")}</span>
                    </span>
                  </div>
                )}
                {(d.memberships.length > 0 || d.awards.length > 0) && (
                  <div className="mt-10 grid gap-8 border-t border-se-line pt-8 text-left sm:grid-cols-2">
                    {d.memberships.length > 0 && (
                      <div>
                        <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-se-teal">
                          <Users aria-hidden className="size-4" /> Member of
                        </p>
                        <ul className="mt-3 space-y-2.5">
                          {d.memberships.map((m) => (
                            <li key={m.name} className="flex gap-3 text-[15px] leading-snug text-se-ink">
                              <span className="w-11 shrink-0 font-display italic text-se-sepia">{m.since ?? ""}</span>
                              <span className="min-w-0 font-semibold">{m.name}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {d.awards.length > 0 && (
                      <div>
                        <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-se-teal">
                          <Award aria-hidden className="size-4" /> Awards
                        </p>
                        <ul className="mt-3 space-y-2.5">
                          {d.awards.map((a) => (
                            <li key={a.title} className="flex gap-3 text-[15px] leading-snug text-se-ink">
                              <span className="w-11 shrink-0 font-display italic text-se-sepia">{a.year ?? ""}</span>
                              <span className="min-w-0">
                                <span className="block font-semibold">{a.title}</span>
                                {a.awardingBody && <span className="block text-[14px] text-se-muted">{a.awardingBody}</span>}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
                {d.publications.length > 0 && (
                  <div className="mt-10 border-t border-se-line pt-8 text-left">
                    <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-se-teal">
                      <BookOpen aria-hidden className="size-4" /> Publications
                    </p>
                    <ul className="mt-3 divide-y divide-se-line">
                      {d.publications.map((p) => (
                        <li key={p.title} className="py-3">
                          {p.url ? (
                            <a href={p.url} target="_blank" rel="noopener" className="font-semibold text-se-ink underline-offset-4 hover:underline">
                              {p.title}
                            </a>
                          ) : (
                            <span className="font-semibold text-se-ink">{p.title}</span>
                          )}
                          <span className="block text-sm text-se-muted">{[p.journal, p.year].filter(Boolean).join(", ")}</span>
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
          <Section id="clinics" className="bg-se-vellum">
            <Heading id="clinics" tag="Clinics" title="Where to" mark="find us" lead={mainClinics.length > 1 ? `${drFirst} sees patients at ${mainClinics.length} clinics, each with its own days.` : "The clinic's address and its week."} />
            <div className="cm-reveal mt-10">
              <ClinicCards clinics={mainClinics} />
            </div>
            <VisitingHospitals hospitals={visiting} />
          </Section>
        )}

        {/* ── Appointment ── */}
        <section id="appointment" aria-labelledby="appointment-title" className="se-sec se-grain relative scroll-mt-20 bg-se-parchment px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="cm-reveal rounded-[6px] border-[3px] border-double border-se-line bg-se-paper p-6 shadow-se-lg sm:p-10">
              <Eyebrow>Appointments</Eyebrow>
              <h2 id="appointment-title" className="mt-4 font-display text-[38px]/[1.06] font-medium tracking-[-0.02em] text-se-ink sm:text-[48px]/[1.04]">
                Book a <Key>consultation</Key>
              </h2>
              <p className="mb-7 mt-3 text-[16px] text-se-muted">Send a request and the clinic will call you back to confirm a time. Fields marked * are needed.</p>
              <AppointmentForm doctorId={d.id} doctorName={d.fullName} clinics={formClinics} />
            </div>
            <aside className="cm-reveal flex flex-col gap-4" style={delay(80)}>
              <div className="rounded-[6px] bg-se-umber p-6 text-white sm:p-8">
                <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-se-sepia-2">Bring with you</p>
                <ul className="mt-4 space-y-3 text-[15px] text-white/85">
                  {["Recent reports and prescriptions", "Every medicine you take, homoeopathic and home remedies too", "A note of when the complaint began and what changes it", "For a child: the vaccination card"].map((t) => (
                    <li key={t} className="flex gap-3">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-se-teal-2" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              {clinic && (
                <div className="rounded-[6px] bg-se-paper p-6 ring-1 ring-se-line sm:p-8">
                  <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-se-teal">{d.clinics.length > 1 ? "Main clinic" : "Clinic"}</p>
                  <p className="mt-1.5 font-display text-[23px] font-semibold text-se-ink">{clinic.name}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-se-text/80">{clinic.fullAddress}</p>
                  {hours && (
                    <p className="mt-3 flex gap-2 text-sm leading-relaxed text-se-ink">
                      <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-se-teal" />
                      {hours}
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {phone && (
                      <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-se-teal px-5 text-sm font-bold text-white transition hover:bg-se-ink">
                        <Phone aria-hidden className="size-4" /> {formatPhone(phone)}
                      </a>
                    )}
                    {waHref && (
                      <a href={waHref} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-se-vellum px-5 text-sm font-semibold text-se-ink ring-1 ring-se-line transition hover:ring-se-teal">
                        <MessageCircle aria-hidden className="size-4 text-[#1a9e4b]" /> WhatsApp
                      </a>
                    )}
                  </div>
                  {d.email && (
                    <a href={`mailto:${d.email}`} className="mt-4 flex items-center gap-2 break-all text-sm font-semibold text-se-ink hover:underline">
                      <Mail aria-hidden className="size-4 shrink-0 text-se-teal" /> {d.email}
                    </a>
                  )}
                </div>
              )}
            </aside>
          </div>
        </section>

        {/* ── Beyond the clinic ── */}
        {shown("beyond") && ((d.interests.length > 0 || d.interestsPhoto || story)) && (
          <Section id="beyond" className="bg-se-paper">
            <div className={cn("grid grid-cols-[minmax(0,1fr)] items-start gap-14", d.interestsPhoto && "lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-20")}>
              <div className="min-w-0">
                <Heading id="beyond" tag="Beyond the clinic" title={story?.title ?? "Away from the clinic"} long={(story?.title.length ?? 0) > 26} lead={`What keeps ${drFirst} going outside clinic hours.`} />
                {d.interests.length > 0 && (
                  <ul className="cm-reveal mt-6 flex flex-wrap gap-2">
                    {d.interests.map((it) => (
                      <li key={it} className="rounded-sm border border-se-sepia/35 px-3.5 py-1.5 text-sm font-semibold text-se-ink">
                        {it}
                      </li>
                    ))}
                  </ul>
                )}
                {story && (
                  <article aria-label={story.title} className="cm-reveal mt-8">
                    <StoryBody
                      blocks={story.blocks}
                      className="text-[17px] leading-[1.85] text-se-text/80 [&>*+*]:mt-5 [&>h4:first-child]:!mt-0"
                      first="font-display text-[22px] leading-relaxed text-se-ink"
                      heading="font-display text-[20px] font-semibold text-se-ink"
                      bold="font-bold text-se-ink"
                      marker="marker:text-se-teal"
                    />
                  </article>
                )}
              </div>
              {d.interestsPhoto && (
                <div className="mx-auto w-full max-w-[380px] rotate-[1.5deg] lg:sticky lg:top-28">
                  <Plate src={d.interestsPhoto.url} alt={d.interestsPhoto.alt} caption={d.interestsPhoto.caption} sizes="(min-width: 1024px) 360px, 90vw" aspect="aspect-[4/5]" />
                </div>
              )}
            </div>
          </Section>
        )}

        {/* ── Health tips ── */}
        {tips.length > 0 && (
          <Section id="health-tips" className="bg-se-vellum">
            <Heading id="health-tips" tag="Health tips" title="Good to" mark="know" lead="Short, general health information. Not a substitute for a consultation." />
            <HealthTipsSection tips={tips} />
          </Section>
        )}

        {/* ── Gallery ── */}
        {shown("gallery") && d.gallery.length > 0 && (
          <Section id="gallery" className="bg-se-paper">
            <Heading id="gallery" tag="Photos" title="At the" mark="clinic" />
            <div className="cm-reveal mt-10">
              <Gallery images={d.gallery} />
            </div>
          </Section>
        )}

        {/* ── FAQ ── */}
        {shown("faq") && faq.length > 0 && (
          <Section id="faq" className="se-grain bg-se-parchment">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,0.38fr)_minmax(0,0.62fr)] lg:gap-16">
              <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
                <Heading id="faq" tag="Questions" title="Before" mark="you come" lead="Not answered here? Call or message the clinic." />
                {phone && (
                  <a href={`tel:+${phone}`} className="cm-reveal mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-se-ink px-6 font-bold text-white transition hover:bg-se-teal">
                    <Phone aria-hidden className="size-4" /> {formatPhone(phone)}
                  </a>
                )}
              </div>
              <div className="min-w-0 border-t-2 border-se-ink">
                {faq.map((f, i) => (
                  <details key={f.q} className="se-open cm-reveal group border-b border-se-sepia/25 [&_summary::-webkit-details-marker]:hidden" open={i === 0}>
                    <summary className="flex min-h-[64px] cursor-pointer list-none items-baseline gap-4 py-5">
                      <span className="w-9 shrink-0 font-display text-[15px] italic text-se-sepia">Q.{i + 1}</span>
                      <span className="flex-1 font-display text-[20px] font-semibold text-se-ink">{f.q}</span>
                      <span className="flex size-8 shrink-0 translate-y-1 items-center justify-center rounded-full border border-se-sepia/40 text-se-sepia transition group-open:rotate-45 group-open:border-se-teal group-open:bg-se-teal group-open:text-white">
                        <Plus aria-hidden className="size-4" />
                      </span>
                    </summary>
                    <div className="pb-6 pl-[52px] pr-12 leading-relaxed text-se-text/80">{f.a}</div>
                  </details>
                ))}
              </div>
            </div>
          </Section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative overflow-hidden bg-se-ink px-4 text-white sm:px-6">
        <div className="relative mx-auto max-w-[1200px] pt-16">
          <div className="flex flex-col gap-6 border-b border-white/10 pb-12 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-2xl font-display text-[34px]/[1.08] font-medium tracking-[-0.02em] sm:text-[50px]/[1.04]">
              Every case begins with <Key light>a conversation.</Key>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-se-teal-2 px-6 font-bold text-se-ink transition hover:bg-white">
                <CalendarCheck aria-hidden className="size-[18px]" /> Book
              </a>
              {phone && (
                <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white/10 px-6 font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20">
                  <Phone aria-hidden className="size-[18px] text-se-sepia-2" /> Call now
                </a>
              )}
            </div>
          </div>

          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.15fr_0.65fr_1.45fr_1.05fr]">
            <div>
              <p className="flex items-center gap-2.5 font-display text-[21px] font-semibold">
                <span className="flex size-9 items-center justify-center rounded-full border border-se-sepia-2/40 text-se-sepia-2">
                  <Nib className="size-[18px]" />
                </span>
                {d.fullName}
              </p>
              <p className="mt-2 text-[13px] font-semibold text-se-teal-2">{label}</p>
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
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">Contents</p>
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
                    <Phone aria-hidden className="size-4 text-se-sepia-2" />
                    <a href={`tel:+${phone}`} className="hover:text-white">
                      {formatPhone(phone)}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-se-sepia-2" />
                    <a href={`mailto:${d.email}`} className="break-words hover:text-white">
                      {d.email}
                    </a>
                  </li>
                )}
                {clinic && (
                  <li className="flex gap-2.5">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-se-sepia-2" />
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
          className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-se-lg transition hover:scale-105 sm:flex"
        >
          <MessageCircle aria-hidden className="size-7" />
        </a>
      )}
    </div>
  );
}

/** A small mortarboard over a rule, above each qualification on the certificate. */
function GraduationMark() {
  return (
    <svg viewBox="0 0 40 20" aria-hidden className="mx-auto h-5 w-10 text-se-sepia" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round">
      <path d="M20 2 34 8 20 14 6 8Z" fill="currentColor" fillOpacity={0.18} />
      <path d="M12 10.6v4.2c2.2 1.6 5 2.4 8 2.4s5.8-.8 8-2.4v-4.2" />
    </svg>
  );
}
