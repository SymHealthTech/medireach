import Image from "next/image";
import { ArrowRight, ArrowUpRight, Award, BadgeCheck, CalendarCheck, GraduationCap, IdCard, Mail, MapPin, MessageCircle, Phone, Plus, UserPlus, Users } from "lucide-react";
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
import type { PortfolioTemplateProps, PublicDoctor } from "@/templates/types";
import { AreaExplorer } from "./AreaExplorer";
import { ClinicWeek } from "./ClinicWeek";
import { Eyebrow, initials } from "./Marks";
import { Nav, type NavLink } from "./Nav";
import { Shelf } from "./Shelf";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Doctor design "Terra" (slot t8), dermatologists' design 3. Calm and
 * modern, like a good skin-care brand: charcoal, terracotta for actions,
 * sand and stone, sage for hair; bold sans headings with tight spacing,
 * small spaced capitals for labels, thin rules and numbered sections.
 *
 * stone nav → hero: words on the left, the doctor's portrait as a tall panel
 * on the right (opening from the right; first on phones), a label card on it
 * → a strip of four skin photos → about (portrait with an inset photo, a
 * spec-sheet of facts) → concerns (skin, hair and nails, each with a labelled
 * line drawing that draws itself) → treatments (a sliding shelf of cards)
 * → your visit (charcoal, outlined numbers, a photo) → credentials (a
 * timeline, the registration card) → clinics (a switch per clinic, the week
 * drawn as bars) → appointment → beyond medicine → health tips → gallery →
 * FAQ → footer.
 *
 * Photos: always the skin set (a category design keeps its category's
 * photos), with the doctor's own in place of any they replaced; without a
 * portrait the panels show the doctor's initials. Every section hides itself
 * when its data is empty. Presentation only: H1, intro and JSON-LD come from
 * the shared wrapper. Shared widgets from design 2 are re-coloured by
 * `.tr-theme` (globals.css).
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

const delay = (ms: number) => ({ ["--cm-delay" as string]: `${ms}ms` });

function Section({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28", className)}>
      <div className="relative mx-auto max-w-[1180px]">{children}</div>
    </section>
  );
}

/** Section heading: a numbered label, then a bold title whose `accent` words are terracotta. */
function Heading({ id, n, eyebrow, title, accent, lead, light, long, className }: { id: string; n?: number; eyebrow: string; title: string; accent?: string; lead?: string; light?: boolean; long?: boolean; className?: string }) {
  return (
    <div className={cn("cm-reveal max-w-2xl", className)}>
      <Eyebrow n={n} light={light}>
        {eyebrow}
      </Eyebrow>
      <h2
        id={`${id}-title`}
        className={cn(
          "mt-5 break-words font-bold tracking-[-0.03em]",
          long ? "text-[28px]/[1.15] sm:text-[36px]/[1.12]" : "text-[34px]/[1.06] sm:text-[50px]/[1.02]",
          light ? "text-white" : "text-tr-ink",
        )}
      >
        {title}
        {accent && <span className={light ? " text-tr-clay-soft" : " text-tr-clay"}> {accent}</span>}
      </h2>
      {lead && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/65" : "text-tr-muted")}>{lead}</p>}
    </div>
  );
}

/** The doctor's portrait, or their initials on charcoal. */
function Portrait({ d, sizes, priority, className, big }: { d: PublicDoctor; sizes: string; priority?: boolean; className?: string; big?: boolean }) {
  return d.photo ? (
    <Image src={d.photo.url} alt={d.photo.alt} fill priority={priority} sizes={sizes} className={cn("object-cover object-top", className)} />
  ) : (
    <span aria-hidden className={cn("flex h-full items-center justify-center bg-tr-ink font-bold tracking-[-0.04em] text-tr-clay-soft/40", big ? "text-[140px]" : "text-[96px]")}>
      {initials(d.fullName)}
    </span>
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
    a: "Earlier prescriptions and reports, the creams, shampoos and medicines you use (or photos of their labels), and photos of the problem on days it looked worse.",
  });
  out.push({
    q: "How should I come for a skin, hair or nail visit?",
    a: "If you can, come without make-up on the area to be seen and without nail polish. For a scalp check, wash your hair the day before and come without oil or gel.",
  });
  if (c && typeof c.fee === "number")
    out.push({ q: "What is the consultation fee?", a: `The consultation fee at ${c.name} is ₹${c.fee.toLocaleString("en-IN")}. Procedures are charged separately.` });
  if (d.languages.length) out.push({ q: `Which languages does ${d.fullName} speak?`, a: `${d.languages.join(", ")}.` });
  return out;
}

export default function TerraPortfolio({ doctor: d, seo }: PortfolioTemplateProps) {
  const photos = withDesignPhotos(PHOTO_SETS.skin, d.designPhotos);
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
  const faq = faqs(d);
  const services = d.services.map((s) => ({ name: s.name, ...describeService(s.name, s.description) }));
  const formClinics = d.clinics.map((c) => ({ id: c.id, name: c.name, area: c.area.name }));
  const hasCredentials = d.qualifications.length > 0 || d.awards.length > 0 || d.memberships.length > 0 || d.publications.length > 0;
  const specialties = [d.primarySpecialty, ...d.secondarySpecialties].filter(Boolean).map((s) => s!.name);
  const label = d.primarySpecialty?.name === "Dermatologist" || !d.primarySpecialty ? "Dermatology" : d.primarySpecialty.name;

  // Sections are numbered in the order they appear.
  const numbered = [
    "about",
    d.conditionsTreated.length ? "concerns" : "",
    services.length ? "treatments" : "",
    "visit",
    hasCredentials ? "credentials" : "",
    d.clinics.length ? "clinics" : "",
    "appointment",
    d.interests.length || d.interestsPhoto || story ? "beyond" : "",
    tips.length ? "health-tips" : "",
    d.gallery.length ? "gallery" : "",
    faq.length ? "faq" : "",
  ]
    .filter(Boolean)
    .filter((id) => !d.hiddenSections?.includes(id));
  const n = (id: string) => numbered.indexOf(id) + 1;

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
    specialties.length ? { label: "Specialty", value: specialties.join(", ") } : null,
    d.degreesLine ? { label: "Qualifications", value: d.degreesLine } : null,
    reg ? { label: "Registration", value: reg } : null,
    d.systemLabel ? { label: "System of medicine", value: d.systemLabel } : null,
    d.languages.length ? { label: "Languages", value: d.languages.join(", ") } : null,
    d.clinics.length ? { label: d.clinics.length > 1 ? "Clinics" : "Clinic", value: d.clinics.map((c) => `${c.name.includes(c.area.name) ? c.name : `${c.name}, ${c.area.name}`}`).join(" · ") } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  const steps = [
    { t: "The whole story", s: "When it started, what makes it better or worse, and the creams, shampoos and medicines you have already tried." },
    { t: "A close look", s: "Skin, scalp or nails examined in good light, with a dermatoscope where it helps. Tests only when they are needed." },
    { t: "A plan you can follow", s: "What to apply or take, when and for how long, written down, with a date to come back and see how it is going." },
  ];

  return (
    <div id="tr-top" className="tr-theme overflow-x-clip bg-tr-stone font-sans text-tr-text">
      <RevealObserver rootId="tr-top" />
      <Nav name={d.fullName} label={label} links={nav} phone={phone} />

      <main>
        {/* ── Hero: words on the left, the portrait as a tall panel on the right ── */}
        <section id="top" aria-label="Introduction" className="relative">
          <div className="mx-auto grid max-w-[1440px] lg:min-h-[calc(100svh-72px)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="order-2 flex min-w-0 flex-col justify-center px-4 pb-16 pt-10 sm:px-6 lg:order-1 lg:py-16 lg:pl-[max(1.5rem,calc((100vw-1180px)/2))] lg:pr-14">
              <Eyebrow className="cm-rise">
                Skin · Hair · Nails
                {specialties.slice(1, 3).map((s) => (
                  <span key={s} className="rounded-full border border-tr-clay/30 px-2.5 py-0.5 tracking-[0.14em]">
                    {s}
                  </span>
                ))}
              </Eyebrow>
              <div
                className="cm-rise mt-6 [&_h1]:!font-sans [&_h1]:!text-[44px] [&_h1]:!font-bold [&_h1]:!leading-[1] [&_h1]:!tracking-[-0.045em] [&_h1]:!text-tr-ink sm:[&_h1]:!text-[64px] xl:[&_h1]:!text-[80px] [&_p:first-of-type]:!mt-5 [&_p:first-of-type]:!text-[15px] [&_p:first-of-type]:!font-bold [&_p:first-of-type]:!uppercase [&_p:first-of-type]:!tracking-[0.2em] [&_p:first-of-type]:!text-tr-clay [&_p]:!text-tr-muted [&_svg]:!text-tr-clay"
                style={delay(100)}
              >
                {seo.heading}
              </div>
              {d.degreesLine && (
                <p className="cm-rise mt-6 text-lg font-semibold text-tr-ink" style={delay(180)}>
                  {d.degreesLine}
                </p>
              )}
              {d.shortBio && (
                <p className="cm-rise mt-3 max-w-xl text-[17px] leading-relaxed text-tr-muted" style={delay(240)}>
                  {d.shortBio}
                </p>
              )}
              <div className="cm-rise mt-8 flex flex-wrap gap-3" style={delay(320)}>
                <a href="#appointment" className="group inline-flex min-h-[52px] items-center gap-2 rounded-full bg-tr-clay px-7 font-semibold text-white transition hover:bg-tr-clay-2">
                  <CalendarCheck aria-hidden className="size-5" /> Book a visit
                  <ArrowRight aria-hidden className="size-4 transition group-hover:translate-x-0.5" />
                </a>
                {phone && (
                  <a href={`tel:+${phone}`} className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-tr-ink/15 bg-white px-6 font-semibold text-tr-ink transition hover:border-tr-ink">
                    <Phone aria-hidden className="size-5" /> {formatPhone(phone)}
                  </a>
                )}
                {waHref && (
                  <a href={waHref} target="_blank" rel="noopener" aria-label="WhatsApp" className="inline-flex size-[52px] items-center justify-center rounded-full bg-[#25D366] text-white transition hover:-translate-y-0.5">
                    <MessageCircle aria-hidden className="size-6" />
                  </a>
                )}
              </div>
              {(years || clinic || d.languages.length > 0) && (
                <dl className="cm-rise mt-12 grid max-w-xl grid-cols-3 divide-x divide-tr-line border-y border-tr-line" style={delay(400)}>
                  {years && years > 0 ? (
                    <div className="py-4 pr-4">
                      <dt className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-tr-muted">In practice</dt>
                      <dd className="mt-1 text-[30px] font-bold tracking-[-0.03em] text-tr-ink">
                        <CountUp value={years} suffix="+" /> <span className="text-sm font-semibold tracking-normal text-tr-muted">yrs</span>
                      </dd>
                    </div>
                  ) : null}
                  {d.clinics.length > 0 && (
                    <div className="px-4 py-4">
                      <dt className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-tr-muted">{d.clinics.length > 1 ? "Clinics" : "Clinic"}</dt>
                      <dd className="mt-1 text-[30px] font-bold tracking-[-0.03em] text-tr-ink">{d.clinics.length > 1 ? d.clinics.length : <span className="block truncate pt-2 text-base tracking-normal">{clinic!.area.name}</span>}</dd>
                    </div>
                  )}
                  {d.languages.length > 0 && (
                    <div className="py-4 pl-4">
                      <dt className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-tr-muted">Languages</dt>
                      <dd className="mt-1 text-[30px] font-bold tracking-[-0.03em] text-tr-ink">{d.languages.length}</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>

            {/* The portrait panel (first on phones) */}
            <div className="relative order-1 h-[min(62svh,520px)] px-4 pt-4 sm:px-6 lg:order-2 lg:h-auto lg:p-0">
              <div className="tr-open relative h-full overflow-hidden rounded-[28px] bg-tr-sand lg:rounded-none lg:rounded-bl-[56px]">
                <div className="tr-settle absolute inset-0">
                  <Portrait d={d} sizes="(min-width: 1024px) 46vw, 100vw" priority big />
                </div>
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-tr-ink/45 to-transparent" />
                {/* Running down the panel's edge */}
                <p aria-hidden className="absolute right-5 top-6 hidden rounded-full bg-tr-ink/55 px-2 py-4 text-[11px] font-bold uppercase tracking-[0.4em] text-white backdrop-blur [writing-mode:vertical-rl] sm:block">
                  Skin — Hair — Nails
                </p>
              </div>
              {/* The label card */}
              <div className="absolute bottom-4 left-8 right-8 flex items-center gap-3 rounded-[18px] bg-white/95 p-3.5 shadow-tr-lg backdrop-blur sm:left-10 sm:right-auto sm:max-w-[340px] lg:bottom-10 lg:left-10">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tr-clay text-white">
                  <BadgeCheck aria-hidden className="size-5" />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-tr-clay">{d.registration.council ? "Registered doctor" : label}</span>
                  <span className="mt-0.5 block truncate text-sm font-semibold text-tr-ink">{d.registration.council ?? d.fullName}</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Strip of skin photos ── */}
        {photos.hero.length > 0 && (
          <div className="border-y border-tr-line bg-tr-sand/60 px-4 py-6 sm:px-6">
            <ul className="tr-shelf mx-auto flex max-w-[1180px] snap-x gap-3 overflow-x-auto lg:grid lg:grid-cols-4 lg:overflow-visible">
              {photos.hero.slice(0, 4).map((p, i) => (
                <li key={p.src} className="cm-reveal group relative aspect-[4/3] w-[70%] shrink-0 snap-start overflow-hidden rounded-[18px] sm:w-[42%] lg:w-auto" style={delay(i * 80)}>
                  <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 290px, 70vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[10.5px] font-bold tabular-nums text-tr-ink">{String(i + 1).padStart(2, "0")}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ── About ── */}
        {shown("about") && (
        <Section id="about">
          <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
            <div className="cm-reveal cm-left relative mx-auto w-full max-w-[440px] pb-14 lg:sticky lg:top-24">
              {/* The clinic large, the doctor small (the hero already shows the portrait large) */}
              <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] rounded-tr-[80px] bg-tr-sand">
                <Image src={photos.feature.src} alt={photos.feature.alt} fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover" />
              </div>
              <div className="absolute -right-2 bottom-0 aspect-square w-[46%] overflow-hidden rounded-[20px] border-[6px] border-tr-stone bg-tr-sand sm:-right-8">
                <Portrait d={d} sizes="220px" />
              </div>
              {years && years > 0 ? (
                <p className="absolute -left-2 top-6 rounded-full bg-tr-ink px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white sm:-left-6">
                  Since {d.practiceSinceYear}
                </p>
              ) : null}
            </div>
            <div className="min-w-0">
              <Heading id="about" n={n("about")} eyebrow="About" title="Meet" accent={drFirst} />
              <div className="cm-reveal mt-7 text-[21px] font-medium leading-snug tracking-[-0.01em] text-tr-ink sm:text-[24px]">{seo.intro}</div>
              {d.fullBioHtml && (
                <div
                  className="cm-reveal prose-bio mt-6 text-[17px] leading-[1.8] text-tr-text/80 [&_li]:relative [&_li]:border-b [&_li]:border-tr-line [&_li]:py-2.5 [&_li]:pl-7 [&_li]:font-semibold [&_li]:text-tr-ink [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[1.15em] [&_li]:before:size-2 [&_li]:before:rounded-full [&_li]:before:bg-tr-clay [&_li]:before:content-[''] [&_ul]:mt-5 [&_ul]:grid [&_ul]:!list-none [&_ul]:gap-x-8 [&_ul]:!pl-0 sm:[&_ul]:grid-cols-2"
                  dangerouslySetInnerHTML={{ __html: d.fullBioHtml }}
                />
              )}
              {facts.length > 0 && (
                <dl className="cm-reveal mt-10 rounded-[22px] border border-tr-line bg-white px-6 py-2">
                  {facts.map((f) => (
                    <div key={f.label} className="grid gap-1 border-b border-tr-line py-4 last:border-0 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-6">
                      <dt className="pt-0.5 text-[11px] font-bold uppercase tracking-[0.18em] text-tr-muted">{f.label}</dt>
                      <dd className="break-words font-semibold text-tr-ink">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="cm-reveal mt-8 flex flex-wrap gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-tr-ink px-6 font-semibold text-white transition hover:bg-tr-clay">
                  Book a visit <ArrowRight aria-hidden className="size-4" />
                </a>
                <a href={cardHref} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-tr-line bg-white px-6 font-semibold text-tr-ink transition hover:border-tr-ink">
                  <IdCard aria-hidden className="size-5" /> Digital visiting card
                </a>
              </div>
            </div>
          </div>
        </Section>
        )}

        {/* ── Concerns: skin, hair and nails ── */}
        {shown("concerns") && d.conditionsTreated.length > 0 && (
          <Section id="concerns" className="bg-white">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="concerns" n={n("concerns")} eyebrow="Concerns" title="Skin, hair" accent="and nails" />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-tr-muted lg:pb-2">How each part is made, and the concerns seen at the clinic. Ask the clinic if yours is not listed.</p>
            </div>
            <div className="cm-reveal mt-12">
              <AreaExplorer conditions={d.conditionsTreated} />
            </div>
            <div className="cm-reveal relative mt-14 hidden h-56 overflow-hidden rounded-[24px] lg:block">
              <Image src={photos.side.src} alt={photos.side.alt} fill sizes="1180px" className="object-cover" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-tr-ink/70 via-tr-ink/20 to-transparent" />
              <p className="absolute bottom-8 left-8 max-w-md text-[22px] font-bold leading-snug tracking-[-0.02em] text-white">Every concern is examined first. The plan comes after.</p>
            </div>
          </Section>
        )}

        {/* ── Treatments: a sliding shelf ── */}
        {shown("treatments") && services.length > 0 && (
          <Section id="treatments">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="treatments" n={n("treatments")} eyebrow="Treatments" title="What the clinic" accent="offers" />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-tr-muted lg:pb-2">What each treatment involves. Your plan is decided with you at the visit, after an examination.</p>
            </div>
            <div className="cm-reveal mt-12">
              <Shelf items={services.map((s) => ({ name: s.name, text: s.text, icon: s.icon }))} />
            </div>
          </Section>
        )}

        {/* ── Your visit ── */}
        <section aria-labelledby="visit-title" className="relative overflow-hidden bg-tr-ink px-4 py-20 text-white sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-[1180px] items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-20">
            <div>
              <Heading id="visit" n={n("visit")} eyebrow="Your visit" title="What happens at" accent="the clinic" light />
              <ol className="mt-12 divide-y divide-white/10 border-y border-white/10">
                {steps.map((st, i) => (
                  <li key={st.t} className="cm-reveal grid grid-cols-[72px_minmax(0,1fr)] items-baseline gap-4 py-7 sm:grid-cols-[110px_minmax(0,1fr)]" style={delay(i * 120)}>
                    <span aria-hidden className="tr-outline text-[56px] font-bold leading-none tracking-[-0.04em] sm:text-[76px]" style={{ ["--tr-stroke" as string]: "#e7b9a5" }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="sr-only">Step {i + 1}: </span>
                      <span className="block text-[22px] font-bold tracking-[-0.02em]">{st.t}</span>
                      <span className="mt-2 block leading-relaxed text-white/65">{st.s}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <figure className="cm-reveal relative mx-auto aspect-[4/5] w-full max-w-[440px] overflow-hidden rounded-[24px] rounded-tl-[80px]">
              <Image src={photos.band.src} alt={photos.band.alt} fill sizes="(min-width: 1024px) 440px, 90vw" className="object-cover" />
              <figcaption className="absolute inset-x-4 bottom-4 rounded-[16px] bg-tr-ink/80 px-5 py-4 text-sm leading-relaxed text-white/85 backdrop-blur">
                Every routine is written down, so it is easy to follow at home.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ── Credentials: a timeline and the registration card ── */}
        {shown("credentials") && hasCredentials && (
          <Section id="credentials">
            <div className="grid gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
              <div>
                <Heading id="credentials" n={n("credentials")} eyebrow="Credentials" title="Training and" accent="memberships" />
                {reg && (
                  <div className="cm-reveal mt-10 rounded-[22px] bg-tr-ink p-6 text-white">
                    <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-tr-clay-soft">
                      <BadgeCheck aria-hidden className="size-4" /> Registration
                    </p>
                    <p className="mt-4 text-lg font-bold">{d.registration.council}</p>
                    <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-white/10 pt-4 text-sm">
                      {d.registration.number && (
                        <div>
                          <dt className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/50">Number</dt>
                          <dd className="mt-1 break-all font-semibold">{d.registration.number}</dd>
                        </div>
                      )}
                      {d.registration.year && (
                        <div>
                          <dt className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/50">Since</dt>
                          <dd className="mt-1 font-semibold">{d.registration.year}</dd>
                        </div>
                      )}
                      {d.registration.nmrId && (
                        <div className="col-span-2">
                          <dt className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/50">NMR ID</dt>
                          <dd className="mt-1 font-semibold">{d.registration.nmrId}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}
              </div>
              <div className="min-w-0">
                {d.qualifications.length > 0 && (
                  <ol className="relative ml-2 border-l border-tr-line">
                    {d.qualifications.map((q, i) => (
                      <li key={`${q.degree}-${i}`} className="cm-reveal relative pb-9 pl-8 last:pb-0" style={delay(i * 100)}>
                        <span aria-hidden className="absolute -left-[7px] top-1.5 size-3.5 rounded-full border-[3px] border-tr-stone bg-tr-clay" />
                        {q.year && <p className="text-[12px] font-bold tabular-nums tracking-[0.2em] text-tr-clay">{q.year}</p>}
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[22px] font-bold tracking-[-0.02em] text-tr-ink">
                          <GraduationCap aria-hidden className="size-5 text-tr-sage" />
                          {q.degree}
                          {q.specialization && !q.degree.includes(q.specialization) && (
                            <span className="basis-full text-[16px] font-semibold tracking-normal text-tr-muted sm:basis-auto sm:text-[17px]">
                              <span className="hidden sm:inline">· </span>
                              {q.specialization}
                            </span>
                          )}
                        </p>
                        <p className="mt-1 text-sm text-tr-muted">{q.institute}</p>
                      </li>
                    ))}
                  </ol>
                )}
                {(d.awards.length > 0 || d.memberships.length > 0 || d.publications.length > 0) && (
                  <div className={cn("grid gap-8 md:grid-cols-2", d.qualifications.length > 0 && "mt-12 border-t border-tr-line pt-10")}>
                    {d.awards.length > 0 && (
                      <div className="cm-reveal">
                        <Eyebrow>
                          <Award aria-hidden className="size-4" /> Awards
                        </Eyebrow>
                        <ul className="mt-5 space-y-4">
                          {d.awards.map((a) => (
                            <li key={`${a.title}-${a.year}`} className="flex items-start gap-4">
                              {a.photo ? (
                                <a href={a.photo.url} target="_blank" rel="noopener" className="relative block size-14 shrink-0 overflow-hidden rounded-xl ring-1 ring-tr-line">
                                  <Image src={a.photo.url} alt={a.photo.alt} fill sizes="56px" className="object-cover" />
                                </a>
                              ) : (
                                <span className="mt-0.5 shrink-0 rounded-full bg-tr-sand px-2.5 py-0.5 text-xs font-bold tabular-nums text-tr-ink">{a.year}</span>
                              )}
                              <span className="min-w-0">
                                {a.photo && <span className="mb-1 inline-block rounded-full bg-tr-sand px-2.5 py-0.5 text-xs font-bold tabular-nums text-tr-ink">{a.year}</span>}
                                <span className="block break-words font-semibold text-tr-ink">{a.title}</span>
                                <span className="block break-words text-sm text-tr-muted">{a.awardingBody}</span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {(d.memberships.length > 0 || d.publications.length > 0) && (
                      <div className="cm-reveal">
                        <Eyebrow>
                          <Users aria-hidden className="size-4" /> Memberships
                        </Eyebrow>
                        <ul className="mt-5 space-y-4">
                          {d.memberships.map((m) => (
                            <li key={m.name}>
                              <span className="block font-semibold text-tr-ink">{m.name}</span>
                              {m.since && <span className="block text-sm text-tr-muted">Member since {m.since}</span>}
                            </li>
                          ))}
                          {d.publications.map((p) => (
                            <li key={p.title}>
                              {p.url ? (
                                <a href={p.url} target="_blank" rel="noopener" className="font-semibold text-tr-ink underline-offset-4 hover:underline">
                                  {p.title}
                                </a>
                              ) : (
                                <span className="font-semibold text-tr-ink">{p.title}</span>
                              )}
                              <span className="block text-sm text-tr-muted">{[p.journal, p.year].filter(Boolean).join(", ")}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Section>
        )}

        {/* ── Clinics ── */}
        {d.clinics.length > 0 && (
          <Section id="clinics" className="bg-tr-sand/50">
            <Heading
              id="clinics"
              n={n("clinics")}
              eyebrow="Clinics"
              title="Where and"
              accent="when"
              lead={mainClinics.length > 1 ? `${drFirst} consults at ${mainClinics.length} clinics. Pick one to see its address and its week.` : "The clinic's address and its week, with today marked."}
            />
            <div className="cm-reveal mt-10">
              <ClinicWeek clinics={mainClinics} />
            </div>
            <VisitingHospitals hospitals={visiting} />
          </Section>
        )}

        {/* ── Appointment ── */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-[1180px] overflow-hidden rounded-[32px] border border-tr-line bg-white lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="min-w-0 bg-tr-ink p-6 text-white sm:p-10">
              <Heading id="appointment" n={n("appointment")} eyebrow="Appointments" title="Book" accent="a visit" lead="Send a request and the clinic will call you back to confirm a time." light />
              {clinic && (
                <div className="cm-reveal mt-10 border-t border-white/10 pt-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-tr-clay-soft">{d.clinics.length > 1 ? "Main clinic" : "Clinic"}</p>
                  <p className="mt-2 text-xl font-bold">{clinic.name}</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{clinic.fullAddress}</p>
                  {openDaysSummary(clinic.timings) && <p className="mt-3 text-sm leading-relaxed text-white/80">{openDaysSummary(clinic.timings).replace(/ \| /g, " · ")}</p>}
                  <a href={clinic.directionsUrl} target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-tr-clay-soft hover:text-white">
                    Directions <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                </div>
              )}
              <ul className="cm-reveal mt-8 space-y-2 text-sm">
                {phone && (
                  <li>
                    <a href={`tel:+${phone}`} className="flex items-center gap-3 rounded-full bg-white/5 px-5 py-3 ring-1 ring-white/10 transition hover:bg-white/10">
                      <Phone aria-hidden className="size-4 text-tr-clay-soft" /> <span className="font-semibold">{formatPhone(phone)}</span>
                    </a>
                  </li>
                )}
                {waHref && (
                  <li>
                    <a href={waHref} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full bg-white/5 px-5 py-3 ring-1 ring-white/10 transition hover:bg-white/10">
                      <MessageCircle aria-hidden className="size-4 text-[#4ade80]" /> <span className="font-semibold">WhatsApp the clinic</span>
                    </a>
                  </li>
                )}
                {d.email && (
                  <li>
                    <a href={`mailto:${d.email}`} className="flex items-center gap-3 rounded-full bg-white/5 px-5 py-3 ring-1 ring-white/10 transition hover:bg-white/10">
                      <Mail aria-hidden className="size-4 shrink-0 text-tr-clay-soft" /> <span className="truncate font-semibold">{d.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal p-6 sm:p-10">
              <h3 className="text-[28px] font-bold tracking-[-0.02em] text-tr-ink">Request an appointment</h3>
              <p className="mb-7 mt-1 text-sm text-tr-muted">Fields marked * are needed. The clinic replies during clinic hours.</p>
              <AppointmentForm doctorId={d.id} doctorName={d.fullName} clinics={formClinics} />
            </div>
          </div>
        </section>

        {/* ── Beyond medicine ── */}
        {shown("beyond") && ((d.interests.length > 0 || d.interestsPhoto || story)) && (
          <Section id="beyond" className="bg-white">
            <div className={cn("grid gap-14", d.interestsPhoto && "lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20")}>
              {d.interestsPhoto && (
                <figure className="cm-reveal cm-left mx-auto w-full max-w-[420px] lg:sticky lg:top-24 lg:self-start">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] rounded-br-[80px]">
                    <Image src={d.interestsPhoto.url} alt={d.interestsPhoto.alt} fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover" />
                  </div>
                  {d.interestsPhoto.caption && (
                    <figcaption className="mt-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-tr-muted">
                      <span aria-hidden className="h-px w-6 bg-tr-muted/60" />
                      {d.interestsPhoto.caption}
                    </figcaption>
                  )}
                </figure>
              )}
              <div className="min-w-0">
                <Heading id="beyond" n={n("beyond")} eyebrow="Beyond medicine" title={story?.title ?? "Away from the clinic"} long={(story?.title.length ?? 0) > 34} lead={`What keeps ${drFirst} going outside clinic hours.`} />
                {d.interests.length > 0 && (
                  <ul className="cm-reveal mt-6 flex flex-wrap gap-2">
                    {d.interests.map((it, i) => (
                      <li key={it} className={cn("rounded-full px-4 py-2 text-sm font-semibold", i % 2 ? "bg-tr-sage-soft text-tr-ink" : "bg-tr-sand text-tr-ink")}>
                        {it}
                      </li>
                    ))}
                  </ul>
                )}
                {story && (
                  <article aria-label={story.title} className="cm-reveal mt-8">
                    <StoryBody
                      blocks={story.blocks}
                      className="text-[17px] leading-[1.85] text-tr-text/80 [&>*+*]:mt-5 [&>h4:first-child]:!mt-0"
                      first="first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[58px] first-letter:font-bold first-letter:leading-[0.82] first-letter:text-tr-clay"
                      heading="font-bold text-tr-ink"
                      bold="font-bold text-tr-ink"
                      marker="marker:text-tr-clay"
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
            <Heading id="health-tips" n={n("health-tips")} eyebrow="Health tips" title="Good to" accent="know" lead="Short, general health information. Not a substitute for a consultation." />
            <HealthTipsSection tips={tips} />
          </Section>
        )}

        {/* ── Gallery ── */}
        {shown("gallery") && d.gallery.length > 0 && (
          <Section id="gallery" className="bg-white">
            <Heading id="gallery" n={n("gallery")} eyebrow="Photos" title="Inside the" accent="clinic" />
            <div className="cm-reveal mt-10">
              <Gallery images={d.gallery} />
            </div>
          </Section>
        )}

        {/* ── FAQ ── */}
        {shown("faq") && faq.length > 0 && (
          <Section id="faq">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
              <div className="lg:sticky lg:top-24 lg:self-start">
                <Heading id="faq" n={n("faq")} eyebrow="Questions" title="Before" accent="your visit" lead="Not answered here? Call or message the clinic." />
                {phone && (
                  <a href={`tel:+${phone}`} className="cm-reveal mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-tr-ink px-6 font-semibold text-white transition hover:bg-tr-clay">
                    <Phone aria-hidden className="size-4" /> {formatPhone(phone)}
                  </a>
                )}
              </div>
              <div className="border-t border-tr-line">
                {faq.map((f, i) => (
                  <details key={f.q} className="tr-reader cm-reveal group border-b border-tr-line [&_summary::-webkit-details-marker]:hidden" open={i === 0} style={delay((i % 3) * 60)}>
                    <summary className="flex min-h-[68px] cursor-pointer list-none items-center gap-5 py-4 text-[18px] font-bold tracking-[-0.01em] text-tr-ink">
                      <span className="w-7 shrink-0 text-xs font-bold tabular-nums text-tr-clay">{String(i + 1).padStart(2, "0")}</span>
                      <span className="flex-1">{f.q}</span>
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-tr-line transition group-open:rotate-45 group-open:border-tr-clay group-open:bg-tr-clay group-open:text-white">
                        <Plus aria-hidden className="size-4" strokeWidth={2.2} />
                      </span>
                    </summary>
                    <div className="pb-6 pl-12 pr-12 leading-relaxed text-tr-muted">{f.a}</div>
                  </details>
                ))}
              </div>
            </div>
          </Section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative overflow-hidden bg-tr-ink px-4 text-white sm:px-6">
        <div className="relative mx-auto max-w-[1180px] pt-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-2xl text-[32px]/[1.1] font-bold tracking-[-0.03em] sm:text-[46px]/[1.05]">
              Skin, hair or nails on your mind? <span className="text-tr-clay-soft">Book a visit.</span>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-tr-clay px-6 font-semibold text-white transition hover:bg-tr-clay-2">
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
              <p className="text-xl font-bold tracking-[-0.02em]">{d.fullName}</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.22em] text-tr-clay-soft">{label}</p>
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
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/45">Explore</p>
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
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/45">Clinic hours · {clinic.name}</p>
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
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/45">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {phone && (
                  <li className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-tr-clay-soft" />
                    <a href={`tel:+${phone}`} className="hover:text-white">
                      {formatPhone(phone)}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-tr-clay-soft" />
                    <a href={`mailto:${d.email}`} className="break-all hover:text-white">
                      {d.email}
                    </a>
                  </li>
                )}
                {clinic && (
                  <li className="flex gap-2.5">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-tr-clay-soft" />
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
        {/* The doctor's surname, large and faint, along the foot */}
        <p aria-hidden className="pointer-events-none -mb-6 select-none truncate text-center text-[22vw] font-bold leading-[0.8] tracking-[-0.06em] text-white/[0.04] lg:text-[240px]">
          {d.fullName.replace(/^Dr\.?\s+/i, "").split(/\s+/).at(-1)}
        </p>
      </footer>

      {waHref && (
        <a
          href={waHref}
          target="_blank"
          rel="noopener"
          aria-label={`WhatsApp ${d.fullName}'s clinic`}
          className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-tr-lg transition hover:scale-105 sm:flex"
        >
          <MessageCircle aria-hidden className="size-7" />
        </a>
      )}
    </div>
  );
}
