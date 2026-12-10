import Image from "next/image";
import { ArrowRight, ArrowUpRight, Award, BadgeCheck, CalendarCheck, Clock, GraduationCap, IdCard, Mail, MapPin, MessageCircle, Phone, Plus, UserPlus, Users } from "lucide-react";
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
import { AREA_LABEL, CARE_ORDER, careGroup, dentalArea, type DentalArea } from "@/templates/shared/dental";
import { dentalFaqs } from "@/templates/shared/dental-faq";
import type { PortfolioTemplateProps, PublicDoctor } from "@/templates/types";
import { AgeJourney } from "./AgeJourney";
import { ClinicTabs, OpenNow } from "./ClinicTabs";
import { FirstAid } from "./FirstAid";
import { initials, Kicker, ToothGlyph, Waves, Wavy } from "./Marks";
import { Nav, type NavLink } from "./Nav";
import { RoundSlides } from "./RoundSlides";
import { TreatmentGuide } from "./TreatmentGuide";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Doctor design "Coral" (slot t10), dentists' design 2. Calm and light, like
 * a seaside clinic: deep sea blue, coral and warm shell white with soft sky
 * panels; Fraunces headings with one italic word over a coral wave; sea
 * waves drifting at the foot of the hero and the dark bands.
 *
 * shell nav → hero: words on the left; on the right the portrait in a round
 * dental-mirror frame with its handle, "open now" and registration cards
 * floating beside it and a small round slideshow of clinic photos
 * (portrait first on phones) → about → care at every age
 * (a timeline from first teeth to 60+) → concerns by where they sit → a
 * treatment guide (the list, then for each: visits and steps) → "if it
 * happens tonight" (dental first aid, deep blue) → a wide photo band →
 * credentials as one timeline → clinics by tab with the full week →
 * appointment → beyond medicine → health tips → gallery → FAQ → footer.
 *
 * Photos: always the dental set (a category design keeps its category's
 * photos), with the doctor's own in place of any they replaced; without a
 * portrait the mirror shows the initials. Every section hides itself when its
 * data is empty. Presentation only: H1, intro and JSON-LD come from the
 * shared wrapper. Shared widgets from design 2 are re-coloured by `.cr-theme`.
 *
 * NMC: no ratings, reviews, testimonials, before/after photos, patient counts
 * or superlatives.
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

const delay = (ms: number) => ({ ["--cm-delay" as string]: `${ms}ms` });

function Section({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28", className)}>
      <div className="relative mx-auto max-w-[1180px]">{children}</div>
    </section>
  );
}

/** Section heading: a coral-dash label, then a Fraunces title whose `accent` word is italic over a coral wave. */
function Heading({ id, kicker, title, accent, after, lead, light, long, className }: { id: string; kicker: string; title: string; accent?: string; after?: string; lead?: string; light?: boolean; long?: boolean; className?: string }) {
  return (
    <div className={cn("cm-reveal max-w-2xl", className)}>
      <Kicker light={light}>{kicker}</Kicker>
      <h2
        id={`${id}-title`}
        className={cn(
          "mt-5 break-words font-display font-medium tracking-[-0.02em]",
          long ? "text-[30px]/[1.15] sm:text-[40px]/[1.1]" : "text-[38px]/[1.08] sm:text-[54px]/[1.04]",
          light ? "text-white" : "text-cr-deep",
        )}
      >
        {title}
        {accent && (
          <>
            {" "}
            <Wavy light={light}>{accent}</Wavy>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {lead && <p className={cn("mt-6 text-[17px] leading-relaxed", light ? "text-white/70" : "text-cr-muted")}>{lead}</p>}
    </div>
  );
}

/** The doctor's portrait, or their initials on sky blue. */
function Portrait({ d, sizes, priority, className, big }: { d: PublicDoctor; sizes: string; priority?: boolean; className?: string; big?: boolean }) {
  return d.photo ? (
    <Image src={d.photo.url} alt={d.photo.alt} fill priority={priority} sizes={sizes} className={cn("object-cover object-top", className)} />
  ) : (
    <span aria-hidden className={cn("flex h-full items-center justify-center bg-cr-sky font-display font-medium text-cr-deep/80", big ? "text-[140px]" : "text-[60px]")}>
      {initials(d.fullName)}
    </span>
  );
}

interface Milestone {
  year?: number;
  kind: "study" | "registration" | "award" | "member";
  title: string;
  detail?: string;
}

const MILESTONE_ICON = { study: GraduationCap, registration: BadgeCheck, award: Award, member: Users } as const;
const MILESTONE_LABEL = { study: "Qualification", registration: "Registration", award: "Award", member: "Membership" } as const;

export default function CoralPortfolio({ doctor: d, seo }: PortfolioTemplateProps) {
  const photos = withDesignPhotos(PHOTO_SETS.dental, d.designPhotos);
  const { main: mainClinics, visiting } = splitClinics(d.clinics);
  const clinic = d.clinics[0];
  const phone = d.phone ?? clinic?.phone;
  const cardHref = d.cardUrl ?? `${d.url}/card`;
  const firstName = d.fullName.replace(/^Dr\.?\s+/i, "").split(/\s+/)[0];
  const drFirst = firstName ? `Dr. ${firstName}` : d.fullName;
  const years = d.practiceSinceYear ? new Date().getFullYear() - d.practiceSinceYear : undefined;
  const reg = [d.registration.council, d.registration.number].filter(Boolean).join(" · ");
  const tips = d.healthTips ?? [];
  const story = d.interestsStory;
  const waHref = d.whatsapp ? `https://wa.me/${d.whatsapp}?text=${encodeURIComponent(`Hello ${d.fullName}, I would like to book an appointment.`)}` : undefined;
  const faq = dentalFaqs(d);
  const formClinics = d.clinics.map((c) => ({ id: c.id, name: c.name, area: c.area.name }));
  const specialties = [d.primarySpecialty, ...d.secondarySpecialties].filter(Boolean).map((s) => s!.name);
  const label = d.primarySpecialty?.name ?? "Dentist";

  // Treatments in the order of their kind (check-ups first), concerns by where they sit.
  const services = d.services
    .map((s, i) => ({ name: s.name, text: describeService(s.name, s.description).text, rank: CARE_ORDER.indexOf(careGroup(s.name)) * 100 + i }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ name, text }) => ({ name, text }));
  const areas = (["teeth", "gums", "bite", "mouth"] as DentalArea[])
    .map((a) => ({ area: a, items: d.conditionsTreated.filter((c) => dentalArea(c) === a) }))
    .filter((a) => a.items.length);

  // Credentials as one timeline, oldest first; undated items at the end.
  const milestones: Milestone[] = [
    ...d.qualifications.map((q) => ({
      year: q.year,
      kind: "study" as const,
      title: q.specialization && !q.degree.includes(q.specialization) ? `${q.degree}, ${q.specialization}` : q.degree,
      detail: q.institute,
    })),
    ...(d.registration.council ? [{ year: d.registration.year, kind: "registration" as const, title: d.registration.council, detail: [d.registration.number && `No. ${d.registration.number}`, d.registration.nmrId && `NMR ID ${d.registration.nmrId}`].filter(Boolean).join(" · ") || undefined }] : []),
    ...d.memberships.map((m) => ({ year: m.since, kind: "member" as const, title: m.name, detail: m.since ? "Member" : undefined })),
    ...d.awards.map((a) => ({ year: a.year, kind: "award" as const, title: a.title, detail: a.awardingBody })),
  ].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
  const hasCredentials = milestones.length > 0 || d.publications.length > 0;

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(d.hiddenSections);
  const nav: NavLink[] = visibleLinks(d.hiddenSections, [
    { label: "About", href: "#about" },
    { label: "Every age", href: "#ages" },
    ...(services.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    { label: "First aid", href: "#first-aid" },
    ...(d.clinics.length ? [{ label: "Clinics", href: "#clinics" }] : []),
    { label: "Visiting card", href: cardHref },
    { label: "Contact", href: "#appointment" },
  ]);

  const facts = [
    specialties.length ? { label: "Specialty", value: specialties.join(", ") } : null,
    d.degreesLine ? { label: "Qualifications", value: d.degreesLine } : null,
    reg ? { label: "Registration", value: reg } : null,
    d.languages.length ? { label: "Languages", value: d.languages.join(", ") } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <div id="cr-top" className="cr-theme overflow-x-clip bg-cr-shell font-sans text-cr-text">
      <RevealObserver rootId="cr-top" />
      <Nav name={d.fullName} label={label} links={nav} phone={phone} />

      <main>
        {/* ── Hero: words on the left, the portrait in a dental-mirror frame on the right ── */}
        <section id="top" aria-label="Introduction" className="relative bg-gradient-to-b from-cr-shell via-cr-shell to-cr-sky/80">
          <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-4 pb-28 pt-6 sm:px-6 lg:min-h-[calc(100svh-76px)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14 lg:pb-32 lg:pt-10">
            <div className="order-2 min-w-0 lg:order-1">
              <Kicker className="cm-rise">
                {label}
                {clinic ? ` · ${clinic.area.name}, ${clinic.city.name}` : ""}
              </Kicker>
              <div
                className="cm-rise mt-6 [&_h1]:!font-display [&_h1]:!text-[48px] [&_h1]:!font-medium [&_h1]:!leading-[1.0] [&_h1]:!tracking-[-0.03em] [&_h1]:!text-cr-deep sm:[&_h1]:!text-[70px] xl:[&_h1]:!text-[84px] [&_p:first-of-type]:!mt-5 [&_p:first-of-type]:!text-[17px] [&_p:first-of-type]:!font-bold [&_p:first-of-type]:!text-cr-sea [&_p]:!text-cr-muted [&_svg]:!text-cr-sea"
                style={delay(100)}
              >
                {seo.heading}
              </div>
              <svg aria-hidden viewBox="0 0 300 24" className="cr-wavy cr-wavy-now mt-4 h-5 w-48 sm:w-60">
                <path d="M4 12 C 30 2, 50 2, 76 12 S 122 22, 148 12 S 194 2, 220 12 S 270 22, 296 12" pathLength={1} fill="none" stroke="#f2684f" strokeWidth={5} strokeLinecap="round" />
              </svg>
              {d.degreesLine && (
                <p className="cm-rise mt-5 text-lg font-semibold text-cr-deep" style={delay(180)}>
                  {d.degreesLine}
                </p>
              )}
              {d.shortBio && (
                <p className="cm-rise mt-3 max-w-xl text-[17px] leading-relaxed text-cr-muted" style={delay(240)}>
                  {d.shortBio}
                </p>
              )}
              <div className="cm-rise mt-8 flex flex-wrap gap-3" style={delay(320)}>
                <a href="#appointment" className="group inline-flex min-h-[54px] items-center gap-2 rounded-full bg-cr-coral px-7 font-bold text-cr-deep shadow-[0_12px_30px_-12px_rgb(242_104_79/0.8)] transition hover:bg-cr-coral-2">
                  <CalendarCheck aria-hidden className="size-5" /> Book a visit
                  <ArrowRight aria-hidden className="size-4 transition group-hover:translate-x-0.5" />
                </a>
                {phone && (
                  <a href={`tel:+${phone}`} className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-white px-6 font-semibold text-cr-deep ring-1 ring-cr-line transition hover:ring-cr-deep">
                    <Phone aria-hidden className="size-5" /> {formatPhone(phone)}
                  </a>
                )}
                {waHref && (
                  <a href={waHref} target="_blank" rel="noopener" aria-label="WhatsApp" className="inline-flex size-[54px] items-center justify-center rounded-full bg-[#25D366] text-white transition hover:-translate-y-0.5">
                    <MessageCircle aria-hidden className="size-6" />
                  </a>
                )}
              </div>
              {(years || d.clinics.length > 0 || d.languages.length > 0) && (
                <dl className="cm-rise mt-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-cr-line pt-6" style={delay(400)}>
                  {years && years > 0 ? (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-cr-muted">In practice</dt>
                      <dd className="mt-1 font-display text-[30px] font-medium leading-none text-cr-deep">
                        <CountUp value={years} suffix="+" /> <span className="font-sans text-sm text-cr-muted">years</span>
                      </dd>
                    </div>
                  ) : null}
                  {d.clinics.length > 0 && (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-cr-muted">{d.clinics.length > 1 ? "Clinics" : "Clinic"}</dt>
                      <dd className="mt-1 font-display text-[30px] font-medium leading-none text-cr-deep">{d.clinics.length > 1 ? d.clinics.length : <span className="block pt-1 font-sans text-base font-semibold">{clinic!.area.name}</span>}</dd>
                    </div>
                  )}
                  {d.languages.length > 0 && (
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-cr-muted">Speaks</dt>
                      <dd className="mt-2 text-base font-semibold text-cr-deep">{d.languages.slice(0, 4).join(" · ")}</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>

            {/* The mirror (first on phones) */}
            <div className="relative order-1 mx-auto aspect-square w-full max-w-[500px] lg:order-2">
              <span aria-hidden className="absolute left-[4%] top-[1%] aspect-square w-[88%] rounded-full border-2 border-dashed border-cr-coral/40" />
              <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
                <path className="cr-handle" d="M 76 74 L 95 93" pathLength={1} fill="none" stroke="#0f2f44" strokeWidth={4.2} strokeLinecap="round" />
                <circle cx="95.5" cy="93.5" r="3.2" fill="#f2684f" className="cr-in" style={{ ["--cr-delay" as string]: "1900ms" }} />
              </svg>
              <div className="cr-open absolute left-[10%] top-[7%] aspect-square w-[76%] overflow-hidden rounded-full bg-cr-sky shadow-cr-lg ring-[10px] ring-white">
                <Portrait d={d} sizes="(min-width: 1024px) 380px, 76vw" priority big />
              </div>
              {photos.hero.length > 0 && <RoundSlides photos={photos.hero.slice(0, 4)} className="cr-bob absolute right-0 top-0 aspect-square w-[27%] shadow-cr ring-[6px] ring-white" style={{ animationDelay: "1.5s" }} />}
              {clinic && clinic.timings.length > 0 && (
                <div className="cm-rise cr-bob absolute left-0 top-[10%] rounded-[18px] bg-white px-4 py-3 shadow-cr-lg sm:-left-4" style={delay(700)}>
                  <OpenNow clinic={clinic} />
                </div>
              )}
              <div className="cm-rise absolute -bottom-2 left-0 flex max-w-[64%] items-center gap-3 rounded-[18px] bg-cr-deep p-2.5 pr-4 text-white shadow-cr-lg sm:bottom-[6%] sm:-left-4 sm:max-w-[270px]" style={delay(850)}>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cr-coral text-cr-deep sm:size-10">
                  <BadgeCheck aria-hidden className="size-5" />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-cr-coral sm:text-[11px]">{d.registration.council ? "Registered dentist" : label}</span>
                  <span className="mt-0.5 block text-[12px] font-semibold sm:text-[13px]">{d.registration.council ?? d.fullName}</span>
                </span>
              </div>
            </div>
          </div>
          <Waves front="#fbf7f2" back="#c3dcec" />
        </section>

        {/* ── About ── */}
        {shown("about") && (
        <Section id="about">
          <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-20">
            <div className="min-w-0">
              <Heading id="about" kicker="About" title="Meet" accent={drFirst} />
              <div className="cm-reveal mt-8 font-display text-[23px] font-medium leading-snug text-cr-deep sm:text-[27px]">{seo.intro}</div>
              {d.fullBioHtml && (
                <div
                  className="cm-reveal prose-bio mt-6 text-[17px] leading-[1.85] text-cr-text/80 [&_li]:flex [&_li]:items-center [&_li]:gap-3 [&_li]:border-b [&_li]:border-cr-line [&_li]:py-3 [&_li]:font-semibold [&_li]:text-cr-deep [&_li]:before:size-2 [&_li]:before:shrink-0 [&_li]:before:rounded-full [&_li]:before:bg-cr-coral [&_li]:before:content-[''] [&_ul]:mt-5 [&_ul]:grid [&_ul]:!list-none [&_ul]:gap-x-8 [&_ul]:!pl-0 sm:[&_ul]:grid-cols-2"
                  dangerouslySetInnerHTML={{ __html: d.fullBioHtml }}
                />
              )}
              {facts.length > 0 && (
                <dl className="cm-reveal mt-10 border-t border-cr-line">
                  {facts.map((f) => (
                    <div key={f.label} className="grid gap-1 border-b border-cr-line py-4 sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-6">
                      <dt className="text-[12px] font-bold uppercase tracking-[0.16em] text-cr-sea sm:pt-0.5">{f.label}</dt>
                      <dd className="break-words font-semibold text-cr-deep">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="cm-reveal mt-8 flex flex-wrap gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cr-deep px-6 font-bold text-white transition hover:bg-cr-deep-2">
                  Book a visit <ArrowRight aria-hidden className="size-4" />
                </a>
                <a href={cardHref} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-cr-deep ring-1 ring-cr-line transition hover:ring-cr-deep">
                  <IdCard aria-hidden className="size-5" /> Digital visiting card
                </a>
              </div>
            </div>
            <div className="cm-reveal relative mx-auto w-full max-w-[420px] lg:sticky lg:top-28">
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-[36px] bg-cr-sky">
                <Image src={photos.feature.src} alt={photos.feature.alt} fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover" />
              </div>
              {years && years > 0 ? (
                <div className="absolute -left-3 bottom-10 flex size-28 flex-col items-center justify-center rounded-full bg-cr-coral text-center text-cr-deep shadow-cr-lg sm:-left-8">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em]">Since</span>
                  <span className="font-display text-[30px] font-medium leading-none">{d.practiceSinceYear}</span>
                </div>
              ) : null}
              <div className="absolute -bottom-6 right-4 flex items-center gap-3 rounded-full bg-white p-1.5 pr-5 shadow-cr-lg">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-cr-sky">
                  <Portrait d={d} sizes="48px" />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate font-display text-[17px] font-semibold text-cr-deep">{d.fullName}</span>
                  <span className="block truncate text-xs text-cr-muted">{specialties.join(", ") || label}</span>
                </span>
              </div>
            </div>
          </div>
        </Section>
        )}

        {/* ── Care at every age ── */}
        {shown("ages") && (
        <Section id="ages" className="bg-white">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Heading id="ages" kicker="Every age" title="Care at every" accent="age" />
            <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-cr-muted lg:pb-2">From the first milk tooth to dentures, teeth need different care at each age. Pick an age to see what a check-up looks for.</p>
          </div>
          <div className="cm-reveal mt-14">
            <AgeJourney />
          </div>
        </Section>
        )}

        {/* ── Concerns, by where they sit ── */}
        {shown("concerns") && areas.length > 0 && (
          <Section id="concerns" className="bg-cr-sky/60">
            <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
              <div className="min-w-0 lg:sticky lg:top-28">
                <Heading id="concerns" kicker="Concerns" title="What brings" accent="people in" lead="Problems seen at the clinic, by where they sit. Ask the clinic if yours is not listed." long />
                <div className="cm-reveal relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-[32px] rounded-tr-[120px] lg:block">
                  <Image src={photos.side.src} alt={photos.side.alt} fill sizes="440px" className="object-cover" />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {areas.map((a, i) => (
                  <div key={a.area} className={cn("cm-reveal rounded-[28px] bg-white p-6 sm:p-7", areas.length % 2 === 1 && i === areas.length - 1 && "sm:col-span-2")} style={delay(i * 80)}>
                    <p className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-[26px] font-medium text-cr-deep">{AREA_LABEL[a.area].title}</span>
                      <span className="text-sm font-bold tabular-nums text-cr-coral-ink">{String(a.items.length).padStart(2, "0")}</span>
                    </p>
                    <p className="mt-2 text-[15px] leading-relaxed text-cr-muted">{AREA_LABEL[a.area].text}</p>
                    <ul className="mt-5 space-y-2.5 border-t border-cr-line pt-5">
                      {a.items.map((c) => (
                        <li key={c} className="flex items-center gap-3 font-semibold text-cr-deep">
                          <span aria-hidden className="size-2 shrink-0 rounded-full bg-cr-coral" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </Section>
        )}

        {/* ── Treatment guide ── */}
        {shown("treatments") && services.length > 0 && (
          <Section id="treatments">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="treatments" kicker="Treatments" title="A guide to" accent="treatment" />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-cr-muted lg:pb-2">What each treatment involves, how many visits it usually takes and how it goes, step by step.</p>
            </div>
            <div className="cm-reveal mt-12">
              <TreatmentGuide items={services} />
            </div>
          </Section>
        )}

        {/* ── If it happens tonight: dental first aid ── */}
        {shown("first-aid") && (
        <section id="first-aid" aria-labelledby="first-aid-title" className="relative scroll-mt-20 overflow-hidden bg-cr-deep px-4 pb-32 pt-20 text-white sm:px-6 lg:pb-36 lg:pt-28">
          <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full border border-white/[0.07]" />
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-[360px] rounded-full border border-white/[0.07]" />
          <div className="relative mx-auto max-w-[1180px]">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="first-aid" kicker="Dental first aid" title="If it happens" accent="tonight" light />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-white/65 lg:pb-2">What to do in the first hour, before you reach the clinic. In a medical emergency, call 108.</p>
            </div>
            <div className="cm-reveal mt-12">
              <FirstAid phone={phone} />
            </div>
          </div>
          <Waves front="#fbf7f2" back="#173e57" />
        </section>
        )}

        {/* ── A wide photo band ── */}
        <div className="px-4 pt-20 sm:px-6 lg:pt-24">
          <figure className="cm-reveal relative mx-auto h-72 max-w-[1180px] overflow-hidden rounded-[36px] sm:h-96">
            <Image src={photos.band.src} alt={photos.band.alt} fill sizes="(min-width: 1180px) 1180px, 100vw" className="object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-cr-deep/85 via-cr-deep/20 to-transparent sm:bg-gradient-to-r sm:from-cr-deep/80 sm:via-cr-deep/25" />
            <figcaption className="absolute bottom-7 left-7 right-7 max-w-md font-display text-[26px]/[1.2] font-medium text-white sm:bottom-12 sm:left-12 sm:text-[34px]/[1.15]">
              Every option explained, with its cost, <em className="text-cr-coral">before anything starts.</em>
            </figcaption>
          </figure>
        </div>

        {/* ── Credentials, as one timeline ── */}
        {shown("credentials") && hasCredentials && (
          <Section id="credentials">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <Heading id="credentials" kicker="Credentials" title="Along" accent="the way" lead={`Training, registration and memberships, in the order ${drFirst} gained them.`} />
              </div>
              <div className="min-w-0">
                {milestones.length > 0 && (
                  <ol className="cm-reveal relative">
                    <span aria-hidden className="absolute bottom-6 left-[27px] top-6 w-0.5 bg-cr-line" />
                    <span aria-hidden className="cr-line-y absolute bottom-6 left-[27px] top-6 w-0.5 bg-cr-coral" />
                    {milestones.map((m, i) => {
                      const Icon = MILESTONE_ICON[m.kind];
                      return (
                        <li key={`${m.kind}-${m.title}-${i}`} className="relative grid grid-cols-[56px_minmax(0,1fr)] gap-5 pb-8 last:pb-0">
                          <span className={cn("relative z-[1] flex size-14 items-center justify-center rounded-full ring-[6px] ring-cr-shell", m.kind === "registration" ? "bg-cr-coral text-cr-deep" : "bg-cr-deep text-white")}>
                            <Icon aria-hidden className="size-5" />
                          </span>
                          <div className="min-w-0 rounded-[24px] bg-white p-5 ring-1 ring-cr-line sm:p-6">
                            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                              {m.year && <span className="font-display text-[22px] font-medium tabular-nums text-cr-coral-ink">{m.year}</span>}
                              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-cr-muted">{MILESTONE_LABEL[m.kind]}</span>
                            </p>
                            <p className="mt-1.5 break-words text-[18px] font-semibold leading-snug text-cr-deep">{m.title}</p>
                            {m.detail && <p className="mt-1 break-words text-[15px] text-cr-muted">{m.detail}</p>}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
                {d.publications.length > 0 && (
                  <div className="cm-reveal mt-10">
                    <h3 className="text-[12px] font-bold uppercase tracking-[0.16em] text-cr-sea">Publications</h3>
                    <ul className="mt-3 divide-y divide-cr-line border-y border-cr-line">
                      {d.publications.map((p) => (
                        <li key={p.title} className="py-4">
                          {p.url ? (
                            <a href={p.url} target="_blank" rel="noopener" className="font-semibold text-cr-deep underline-offset-4 hover:underline">
                              {p.title}
                            </a>
                          ) : (
                            <span className="font-semibold text-cr-deep">{p.title}</span>
                          )}
                          <span className="block text-sm text-cr-muted">{[p.journal, p.year].filter(Boolean).join(", ")}</span>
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
          <Section id="clinics" className="bg-white">
            <Heading
              id="clinics"
              kicker="Clinics"
              title="Where and"
              accent="when"
              lead={mainClinics.length > 1 ? `${drFirst} sees patients at ${mainClinics.length} clinics. Pick one for its address and hours.` : "The clinic's address and hours, with today marked."}
            />
            <div className="cm-reveal mt-10">
              <ClinicTabs clinics={mainClinics} />
            </div>
            <VisitingHospitals hospitals={visiting} />
          </Section>
        )}

        {/* ── Appointment ── */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-[1180px] overflow-hidden rounded-[36px] bg-white shadow-cr-lg ring-1 ring-cr-line lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="relative min-w-0 overflow-hidden bg-cr-deep p-6 pb-24 text-white sm:p-10 sm:pb-28">
              <div className="cm-reveal relative">
                <Kicker light>Appointments</Kicker>
                <h2 id="appointment-title" className="mt-5 font-display text-[40px]/[1.05] font-medium tracking-[-0.02em] sm:text-[54px]/[1.02]">
                  Book a <em className="text-cr-coral">visit</em>
                </h2>
                <p className="mt-5 text-[17px] leading-relaxed text-white/70">Send a request and the clinic will call you back to confirm a time. In pain? Call the clinic directly.</p>
              </div>
              {clinic && (
                <div className="cm-reveal relative mt-8 border-t border-white/15 pt-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">{d.clinics.length > 1 ? "Main clinic" : "Clinic"}</p>
                  <p className="mt-2 font-display text-[22px] font-medium">{clinic.name}</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/65">{clinic.fullAddress}</p>
                  {openDaysSummary(clinic.timings) && (
                    <p className="mt-3 flex gap-2 text-sm leading-relaxed text-white/85">
                      <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-cr-coral" />
                      {openDaysSummary(clinic.timings).replace(/ \| /g, " · ")}
                    </p>
                  )}
                  <a href={clinic.directionsUrl} target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-cr-coral underline-offset-4 hover:underline">
                    Directions <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                </div>
              )}
              <ul className="cm-reveal relative mt-8 space-y-2 text-sm">
                {phone && (
                  <li>
                    <a href={`tel:+${phone}`} className="flex items-center gap-3 rounded-full bg-cr-coral px-5 py-3 text-cr-deep transition hover:bg-cr-coral-2">
                      <Phone aria-hidden className="size-4" /> <span className="font-bold">{formatPhone(phone)}</span>
                    </a>
                  </li>
                )}
                {waHref && (
                  <li>
                    <a href={waHref} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full bg-white/10 px-5 py-3 transition hover:bg-white/15">
                      <MessageCircle aria-hidden className="size-4 text-[#4ade80]" /> <span className="font-semibold">WhatsApp the clinic</span>
                    </a>
                  </li>
                )}
                {d.email && (
                  <li>
                    <a href={`mailto:${d.email}`} className="flex items-center gap-3 rounded-full bg-white/10 px-5 py-3 transition hover:bg-white/15">
                      <Mail aria-hidden className="size-4 shrink-0" /> <span className="truncate font-semibold">{d.email}</span>
                    </a>
                  </li>
                )}
              </ul>
              <Waves front="#173e57" back="#2b6a8e" className="opacity-60" />
            </div>
            <div className="cm-reveal p-6 sm:p-10">
              <h3 className="font-display text-[30px] font-medium text-cr-deep">Request an appointment</h3>
              <p className="mb-7 mt-1 text-sm text-cr-muted">Fields marked * are needed. The clinic replies during clinic hours.</p>
              <AppointmentForm doctorId={d.id} doctorName={d.fullName} clinics={formClinics} />
            </div>
          </div>
        </section>

        {/* ── Beyond medicine ── */}
        {shown("beyond") && ((d.interests.length > 0 || d.interestsPhoto || story)) && (
          <Section id="beyond" className="bg-white">
            <div className={cn("grid gap-14", d.interestsPhoto && "lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20")}>
              {d.interestsPhoto && (
                <figure className="cm-reveal relative mx-auto w-full max-w-[400px] rotate-[-2deg] rounded-[10px] bg-white p-3 pb-5 shadow-cr-lg ring-1 ring-cr-line lg:sticky lg:top-28 lg:self-start">
                  <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-28 -translate-x-1/2 rotate-[3deg] rounded-sm bg-cr-coral/70" />
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[4px]">
                    <Image src={d.interestsPhoto.url} alt={d.interestsPhoto.alt} fill sizes="(min-width: 1024px) 400px, 90vw" className="object-cover" />
                  </div>
                  {d.interestsPhoto.caption && <figcaption className="mt-4 text-center font-display text-[18px] italic text-cr-deep">{d.interestsPhoto.caption}</figcaption>}
                </figure>
              )}
              <div className="min-w-0">
                <Heading id="beyond" kicker="Beyond dentistry" title={story?.title ?? "Away from the clinic"} long={(story?.title.length ?? 0) > 30} lead={`What keeps ${drFirst} going outside clinic hours.`} />
                {d.interests.length > 0 && (
                  <ul className="cm-reveal mt-6 flex flex-wrap gap-2">
                    {d.interests.map((it, i) => (
                      <li key={it} className={cn("rounded-full px-4 py-2 text-sm font-semibold", i % 2 ? "bg-cr-sky text-cr-deep" : "bg-cr-coral-soft text-cr-coral-ink")}>
                        {it}
                      </li>
                    ))}
                  </ul>
                )}
                {story && (
                  <article aria-label={story.title} className="cm-reveal mt-8">
                    <StoryBody
                      blocks={story.blocks}
                      className="text-[17px] leading-[1.85] text-cr-text/80 [&>*+*]:mt-5 [&>h4:first-child]:!mt-0"
                      first="first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-[64px] first-letter:font-medium first-letter:leading-[0.8] first-letter:text-cr-coral-ink"
                      heading="font-display font-medium text-cr-deep"
                      bold="font-bold text-cr-deep"
                      marker="marker:text-cr-coral-ink"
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
            <Heading id="health-tips" kicker="Health tips" title="Good to" accent="know" lead="Short, general health information. Not a substitute for a consultation." />
            <HealthTipsSection tips={tips} />
          </Section>
        )}

        {/* ── Gallery ── */}
        {shown("gallery") && d.gallery.length > 0 && (
          <Section id="gallery" className="bg-white">
            <Heading id="gallery" kicker="Photos" title="Inside the" accent="clinic" />
            <div className="cm-reveal mt-10">
              <Gallery images={d.gallery} />
            </div>
          </Section>
        )}

        {/* ── FAQ ── */}
        {shown("faq") && faq.length > 0 && (
          <Section id="faq" className="bg-cr-sky/60">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <Heading id="faq" kicker="Questions" title="Before" accent="your visit" lead="Not answered here? Call or message the clinic." />
                {phone && (
                  <a href={`tel:+${phone}`} className="cm-reveal mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-cr-deep px-6 font-bold text-white transition hover:bg-cr-deep-2">
                    <Phone aria-hidden className="size-4" /> {formatPhone(phone)}
                  </a>
                )}
              </div>
              <div className="divide-y divide-cr-sky-2 border-y border-cr-sky-2">
                {faq.map((f, i) => (
                  <details key={f.q} className="cr-faq cm-reveal group [&_summary::-webkit-details-marker]:hidden" open={i === 0} style={delay((i % 3) * 60)}>
                    <summary className="flex min-h-[68px] cursor-pointer list-none items-center gap-4 py-5 font-display text-[20px] font-medium text-cr-deep">
                      <span className="flex-1">{f.q}</span>
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-cr-deep transition group-open:rotate-45 group-open:bg-cr-coral">
                        <Plus aria-hidden className="size-4" strokeWidth={2.4} />
                      </span>
                    </summary>
                    <div className="pb-6 pr-12 leading-relaxed text-cr-text/80">{f.a}</div>
                  </details>
                ))}
              </div>
            </div>
          </Section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative overflow-hidden bg-cr-deep px-4 text-white sm:px-6">
        <ToothGlyph className="pointer-events-none absolute -left-16 bottom-10 size-[380px] text-white/[0.03]" />
        <div className="relative mx-auto max-w-[1180px] pt-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-2xl font-display text-[36px]/[1.1] font-medium tracking-[-0.02em] sm:text-[52px]/[1.05]">
              Time for a check-up? <em className="text-cr-coral">Book a visit.</em>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cr-coral px-6 font-bold text-cr-deep transition hover:bg-cr-coral-2">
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
              <p className="flex items-center gap-2.5 font-display text-[22px] font-medium">
                <span className="flex size-9 items-center justify-center rounded-full bg-cr-coral text-cr-deep">
                  <ToothGlyph className="size-4" />
                </span>
                {d.fullName}
              </p>
              <p className="mt-2 text-[12px] font-bold uppercase tracking-[0.16em] text-cr-coral">{label}</p>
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
                    <Phone aria-hidden className="size-4 text-cr-coral" />
                    <a href={`tel:+${phone}`} className="hover:text-white">
                      {formatPhone(phone)}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-cr-coral" />
                    <a href={`mailto:${d.email}`} className="break-all hover:text-white">
                      {d.email}
                    </a>
                  </li>
                )}
                {clinic && (
                  <li className="flex gap-2.5">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-cr-coral" />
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
          className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-cr-lg transition hover:scale-105 sm:flex"
        >
          <MessageCircle aria-hidden className="size-7" />
        </a>
      )}
    </div>
  );
}
