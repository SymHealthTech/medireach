import Image from "next/image";
import { ArrowRight, ArrowUpRight, Award, BadgeCheck, CalendarCheck, CalendarClock, ChevronDown, Clock, GraduationCap, IdCard, Languages, Mail, MapPin, MessageCircle, Phone, Plus, UserPlus, Users } from "lucide-react";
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
import { CARE_JOURNEY, CARE_LABEL, CARE_ORDER, careGroup, dentalArea, FIRST_VISIT, REPLACE_OPTIONS, REPLACE_ROWS, type DentalArea } from "@/templates/shared/dental";
import { dentalFaqs } from "@/templates/shared/dental-faq";
import type { PortfolioTemplateProps, PublicDoctor } from "@/templates/types";
import { ClinicCards, OpenNow } from "./ClinicCards";
import { ConcernFinder } from "./ConcernFinder";
import { Fade } from "./Fade";
import { initials, Marker, Tag, ToothGlyph } from "./Marks";
import { MythCards } from "./MythCards";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Doctor design "Mint" (slot t11), dentists' design 3. Fresh and airy: bottle
 * green ink, fresh mint and white on an ice-mint page; bold Jakarta headings
 * with one word under a mint marker stroke; glass cards and pill shapes.
 *
 * floating pill nav → hero, centred: the name, then the portrait in a tall
 * arch with two slow photo capsules either side and glass cards around it, and
 * a moving strip of treatments → about as a bento of tiles → the first visit,
 * step by step → a concern finder (search and filter) → treatment cards that
 * open to show how each one goes, and implant / bridge / denture compared
 * (when the dentist replaces teeth) → myth or fact (cards that turn over) →
 * a wide photo band → credentials as cards → clinics, each with a week
 * timetable → appointment → beyond dentistry → health tips → gallery → FAQ →
 * footer.
 *
 * Photos: always the dental set (a category design keeps its category's
 * photos), with the doctor's own in place of any they replaced; without a
 * portrait the arch shows the initials. Every section hides itself when its
 * data is empty. Presentation only: H1, intro and JSON-LD come from the
 * shared wrapper. Shared widgets from design 2 are re-coloured by `.mn-theme`.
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
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative scroll-mt-24 px-4 py-20 sm:px-6 lg:py-28", className)}>
      <div className="relative mx-auto max-w-[1180px]">{children}</div>
    </section>
  );
}

/** Section heading: a pill label, then a bold title whose `accent` word sits on a mint marker stroke. */
function Heading({ id, tag, title, accent, after, lead, light, center, long, className }: { id: string; tag: string; title: string; accent?: string; after?: string; lead?: string; light?: boolean; center?: boolean; long?: boolean; className?: string }) {
  return (
    <div className={cn("cm-reveal max-w-2xl", center && "mx-auto text-center", className)}>
      <Tag light={light}>{tag}</Tag>
      <h2
        id={`${id}-title`}
        className={cn("mt-5 break-words font-extrabold tracking-[-0.04em]", long ? "text-[30px]/[1.12] sm:text-[40px]/[1.08]" : "text-[38px]/[1.05] sm:text-[56px]/[1.02]", light ? "text-white" : "text-mn-ink")}
      >
        {title}
        {accent && (
          <>
            {" "}
            <Marker light={light}>{accent}</Marker>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {lead && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/70" : "text-mn-muted")}>{lead}</p>}
    </div>
  );
}

/** The doctor's portrait, or their initials on mint. */
function Portrait({ d, sizes, priority, className, big }: { d: PublicDoctor; sizes: string; priority?: boolean; className?: string; big?: boolean }) {
  return d.photo ? (
    <Image src={d.photo.url} alt={d.photo.alt} fill priority={priority} sizes={sizes} className={cn("object-cover object-top", className)} />
  ) : (
    <span aria-hidden className={cn("flex h-full items-center justify-center bg-mn-mint-soft font-extrabold tracking-[-0.04em] text-mn-ink/80", big ? "text-[120px]" : "text-[40px]")}>
      {initials(d.fullName)}
    </span>
  );
}

export default function MintPortfolio({ doctor: d, seo }: PortfolioTemplateProps) {
  const photos = withDesignPhotos(PHOTO_SETS.dental, d.designPhotos);
  const { main: mainClinics, visiting } = splitClinics(d.clinics);
  const clinic = d.clinics[0];
  const phone = d.phone ?? clinic?.phone;
  const cardHref = d.cardUrl ?? `${d.url}/card`;
  const firstName = d.fullName.replace(/^Dr\.?\s+/i, "").split(/\s+/)[0];
  const drFirst = firstName ? `Dr. ${firstName}` : d.fullName;
  const years = d.practiceSinceYear ? new Date().getFullYear() - d.practiceSinceYear : undefined;
  const tips = d.healthTips ?? [];
  const story = d.interestsStory;
  const waHref = d.whatsapp ? `https://wa.me/${d.whatsapp}?text=${encodeURIComponent(`Hello ${d.fullName}, I would like to book an appointment.`)}` : undefined;
  const faq = dentalFaqs(d);
  const formClinics = d.clinics.map((c) => ({ id: c.id, name: c.name, area: c.area.name }));
  const specialties = [d.primarySpecialty, ...d.secondarySpecialties].filter(Boolean).map((s) => s!.name);
  const label = d.primarySpecialty?.name ?? "Dentist";
  const hero = photos.hero.slice(0, 4);

  // Treatments in the order of their kind (check-ups first), concerns by where they sit.
  const services = d.services
    .map((s, i) => ({ name: s.name, text: describeService(s.name, s.description).text, group: careGroup(s.name), rank: CARE_ORDER.indexOf(careGroup(s.name)) * 100 + i }))
    .sort((a, b) => a.rank - b.rank);
  const replaces = services.some((s) => s.group === "replace");
  const areas = (["teeth", "gums", "bite", "mouth"] as DentalArea[])
    .map((a) => ({ area: a, items: d.conditionsTreated.filter((c) => dentalArea(c) === a) }))
    .filter((a) => a.items.length);
  const hasCredentials = d.qualifications.length > 0 || !!d.registration.council || d.memberships.length > 0 || d.awards.length > 0 || d.publications.length > 0;

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(d.hiddenSections);
  const nav: NavLink[] = visibleLinks(d.hiddenSections, [
    { label: "About", href: "#about" },
    { label: "First visit", href: "#first-visit" },
    ...(services.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    { label: "Myths", href: "#myths" },
    ...(d.clinics.length ? [{ label: "Clinics", href: "#clinics" }] : []),
    { label: "Visiting card", href: cardHref },
    { label: "Contact", href: "#appointment" },
  ]);

  return (
    <div id="mn-top" className="mn-theme overflow-x-clip bg-mn-ice font-sans text-mn-text">
      <RevealObserver rootId="mn-top" />
      <Nav name={d.fullName} label={label} links={nav} phone={phone} />

      <main>
        {/* ── Hero: centred words, then the portrait arch between two photo capsules ── */}
        <section id="top" aria-label="Introduction" className="relative -mt-[76px] overflow-hidden pt-[76px]">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <span className="mn-blob absolute -left-[12%] top-[8%] size-[520px] rounded-full bg-mn-mint/35 blur-[90px]" />
            <span className="mn-blob absolute -right-[10%] top-[30%] size-[460px] rounded-full bg-mn-mint-soft blur-[80px]" style={{ animationDelay: "-6s" }} />
          </div>
          <div className="relative mx-auto max-w-[1240px] px-4 pt-12 text-center sm:px-6 lg:pt-16">
            <Tag className="cm-rise">{years && years > 0 ? `${years}+ years in practice` : label}</Tag>
            <div
              className="cm-rise mx-auto mt-6 max-w-4xl [&_h1]:!text-[46px] [&_h1]:!font-sans [&_h1]:!font-extrabold [&_h1]:!leading-[0.98] [&_h1]:!tracking-[-0.05em] [&_h1]:!text-mn-ink sm:[&_h1]:!text-[72px] xl:[&_h1]:!text-[92px] [&_p:first-of-type]:!mt-4 [&_p:first-of-type]:!text-[18px] [&_p:first-of-type]:!font-bold [&_p:first-of-type]:!text-mn-leaf [&_p]:justify-center [&_p]:!text-mn-muted [&_svg]:!text-mn-leaf"
              style={delay(100)}
            >
              {seo.heading}
            </div>
            {d.degreesLine && (
              <p className="cm-rise mx-auto mt-5 max-w-2xl text-[17px] font-semibold text-mn-ink" style={delay(180)}>
                {d.degreesLine}
              </p>
            )}
            {d.shortBio && (
              <p className="cm-rise mx-auto mt-3 max-w-2xl text-[17px] leading-relaxed text-mn-muted" style={delay(240)}>
                {d.shortBio}
              </p>
            )}
            <div className="cm-rise mt-8 flex flex-wrap justify-center gap-3" style={delay(320)}>
              <a href="#appointment" className="group inline-flex min-h-[56px] items-center gap-2 rounded-full bg-mn-ink pl-6 pr-2 font-bold text-white shadow-mn-lg transition hover:bg-mn-ink-2">
                <CalendarCheck aria-hidden className="size-5 text-mn-mint" /> Book a visit
                <span className="ml-2 flex size-10 items-center justify-center rounded-full bg-mn-mint text-mn-ink transition group-hover:translate-x-0.5">
                  <ArrowRight aria-hidden className="size-4" />
                </span>
              </a>
              {phone && (
                <a href={`tel:+${phone}`} className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-white px-6 font-semibold text-mn-ink ring-1 ring-mn-line transition hover:ring-mn-leaf">
                  <Phone aria-hidden className="size-5 text-mn-leaf" /> {formatPhone(phone)}
                </a>
              )}
              {waHref && (
                <a href={waHref} target="_blank" rel="noopener" aria-label="WhatsApp" className="inline-flex size-[56px] items-center justify-center rounded-full bg-[#25D366] text-white transition hover:-translate-y-0.5">
                  <MessageCircle aria-hidden className="size-6" />
                </a>
              )}
            </div>

            {/* The stage: photo capsule, portrait arch, photo capsule; glass cards around them */}
            <div className="relative mx-auto mt-14 flex max-w-[1040px] items-end justify-center gap-4 sm:gap-6">
              {hero.length > 0 && (
                <Fade
                  photos={hero.filter((_, i) => i % 2 === 0)}
                  sizes="240px"
                  className="relative mb-12 hidden aspect-[3/5] w-[21%] rounded-full bg-mn-mint-soft shadow-mn ring-[6px] ring-white sm:block"
                />
              )}
              <div className="mn-rise relative aspect-[3/4] w-[80%] max-w-[420px] overflow-hidden rounded-b-[56px] rounded-t-[999px] bg-mn-mint-soft shadow-mn-lg ring-[8px] ring-white sm:w-[42%]">
                <Portrait d={d} sizes="(min-width: 640px) 420px, 80vw" priority big />
              </div>
              {hero.length > 1 && (
                <Fade
                  photos={hero.filter((_, i) => i % 2 === 1)}
                  sizes="240px"
                  offset={3500}
                  className="relative mb-24 hidden aspect-[3/5] w-[21%] rounded-full bg-mn-mint-soft shadow-mn ring-[6px] ring-white sm:block"
                />
              )}

              {clinic && clinic.timings.length > 0 && (
                <div className="cm-rise mn-float absolute left-0 top-[8%] rounded-[20px] bg-white/80 px-4 py-3 text-left shadow-mn-lg ring-1 ring-white backdrop-blur-xl sm:left-[14%] sm:top-[14%]" style={delay(700)}>
                  <OpenNow clinic={clinic} />
                </div>
              )}
              {d.registration.council && (
                <div className="cm-rise mn-float absolute bottom-[6%] right-0 flex max-w-[66%] items-center gap-3 rounded-[20px] bg-mn-ink/90 p-2.5 pr-4 text-left text-white shadow-mn-lg backdrop-blur-xl sm:bottom-[16%] sm:right-[12%] sm:max-w-[280px]" style={{ ...delay(850), animationDelay: "1.2s" }}>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-mn-mint text-mn-ink">
                    <BadgeCheck aria-hidden className="size-5" />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-mn-mint sm:text-[11px]">Registered dentist</span>
                    <span className="mt-0.5 block text-[12px] font-semibold sm:text-[13px]">{d.registration.council}</span>
                  </span>
                </div>
              )}
              {d.languages.length > 0 && (
                <div className="cm-rise mn-float absolute bottom-[34%] left-[2%] hidden items-center gap-2.5 rounded-full bg-white/80 py-2 pl-2 pr-4 shadow-mn-lg ring-1 ring-white backdrop-blur-xl md:flex" style={{ ...delay(1000), animationDelay: "2.4s" }}>
                  <span className="flex size-8 items-center justify-center rounded-full bg-mn-mint-soft text-mn-leaf">
                    <Languages aria-hidden className="size-4" />
                  </span>
                  <span className="text-sm font-semibold text-mn-ink">{d.languages.slice(0, 3).join(" · ")}</span>
                </div>
              )}
            </div>
          </div>

          {/* A moving strip of treatments */}
          {services.length > 0 && (
            <div className="mn-marquee-wrap relative mt-14 overflow-hidden bg-mn-ink py-5 text-white">
              <div className="mn-marquee flex w-max">
                {[0, 1].map((copy) => (
                  <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
                    {services.map((s) => (
                      <li key={s.name} className="flex items-center gap-5 whitespace-nowrap px-5 text-[18px] font-bold tracking-[-0.01em] sm:text-[20px]">
                        <ToothGlyph className="size-5 text-mn-mint" />
                        {s.name}
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ── About, as a bento of tiles ── */}
        {shown("about") && (
        <Section id="about">
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="cm-reveal rounded-[32px] bg-white p-7 shadow-mn ring-1 ring-mn-line sm:p-10 lg:col-span-7 lg:row-span-2">
              <Heading id="about" tag="About" title="Meet" accent={drFirst} className="!max-w-none" />
              <div className="mt-7 text-[21px] font-bold leading-snug tracking-[-0.01em] text-mn-ink sm:text-[24px]">{seo.intro}</div>
              {d.fullBioHtml && (
                <div
                  className="prose-bio mt-5 text-[17px] leading-[1.8] text-mn-text/80 [&_li]:flex [&_li]:items-center [&_li]:gap-2.5 [&_li]:rounded-full [&_li]:bg-mn-ice [&_li]:px-4 [&_li]:py-2 [&_li]:text-[15px] [&_li]:font-semibold [&_li]:text-mn-ink [&_li]:ring-1 [&_li]:ring-mn-line [&_li]:before:size-2 [&_li]:before:shrink-0 [&_li]:before:rounded-full [&_li]:before:bg-mn-mint-2 [&_li]:before:content-[''] [&_ul]:mt-6 [&_ul]:flex [&_ul]:!list-none [&_ul]:flex-wrap [&_ul]:gap-2 [&_ul]:!pl-0"
                  dangerouslySetInnerHTML={{ __html: d.fullBioHtml }}
                />
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-mn-ink px-6 font-bold text-white transition hover:bg-mn-ink-2">
                  Book a visit <ArrowRight aria-hidden className="size-4 text-mn-mint" />
                </a>
                <a href={cardHref} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-mn-ink ring-1 ring-mn-line transition hover:ring-mn-leaf">
                  <IdCard aria-hidden className="size-5 text-mn-leaf" /> Digital visiting card
                </a>
              </div>
            </div>
            <div className="cm-reveal relative min-h-[280px] overflow-hidden rounded-[32px] bg-mn-mint-soft lg:col-span-5" style={delay(80)}>
              <Image src={photos.feature.src} alt={photos.feature.alt} fill sizes="(min-width: 1024px) 480px, 100vw" className="object-cover" />
              <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-full bg-white/85 p-1.5 pr-5 shadow-mn backdrop-blur-xl">
                <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-mn-mint-soft">
                  <Portrait d={d} sizes="44px" />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-[15px] font-extrabold text-mn-ink">{d.fullName}</span>
                  <span className="block truncate text-xs text-mn-muted">{specialties.join(", ") || label}</span>
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:col-span-5">
              {d.practiceSinceYear ? (
                <div className="cm-reveal flex flex-col justify-between rounded-[28px] bg-mn-mint p-5 text-mn-ink sm:p-6" style={delay(120)}>
                  <CalendarClock aria-hidden className="size-6" />
                  <p className="mt-6">
                    <span className="block text-[12px] font-bold uppercase tracking-[0.14em]">In practice since</span>
                    <span className="mt-1 block text-[36px] font-extrabold leading-none tracking-[-0.04em]">{d.practiceSinceYear}</span>
                  </p>
                </div>
              ) : null}
              {d.clinics.length > 0 && (
                <div className="cm-reveal flex flex-col justify-between rounded-[28px] bg-white p-5 ring-1 ring-mn-line sm:p-6" style={delay(160)}>
                  <MapPin aria-hidden className="size-6 text-mn-leaf" />
                  <p className="mt-6">
                    <span className="block text-[12px] font-bold uppercase tracking-[0.14em] text-mn-muted">{d.clinics.length > 1 ? "Clinics" : "Clinic"}</span>
                    <span className="mt-1 block text-[20px] font-extrabold leading-tight tracking-[-0.02em] text-mn-ink">{d.clinics.map((c) => c.area.name).slice(0, 3).join(" · ")}</span>
                  </p>
                </div>
              )}
              {years && years > 0 ? (
                <div className="cm-reveal flex flex-col justify-between rounded-[28px] bg-white p-5 ring-1 ring-mn-line sm:p-6" style={delay(200)}>
                  <Clock aria-hidden className="size-6 text-mn-leaf" />
                  <p className="mt-6">
                    <span className="block text-[36px] font-extrabold leading-none tracking-[-0.04em] text-mn-ink">
                      <CountUp value={years} suffix="+" />
                    </span>
                    <span className="mt-1 block text-[12px] font-bold uppercase tracking-[0.14em] text-mn-muted">Years of practice</span>
                  </p>
                </div>
              ) : null}
              {d.languages.length > 0 && (
                <div className="cm-reveal flex flex-col justify-between rounded-[28px] bg-mn-ink p-5 text-white sm:p-6" style={delay(240)}>
                  <Languages aria-hidden className="size-6 text-mn-mint" />
                  <p className="mt-6">
                    <span className="block text-[12px] font-bold uppercase tracking-[0.14em] text-mn-mint">Speaks</span>
                    <span className="mt-1 block text-[16px] font-bold leading-snug">{d.languages.join(", ")}</span>
                  </p>
                </div>
              )}
            </div>
            {(d.degreesLine || specialties.length > 0) && (
              <div className="cm-reveal grid gap-4 rounded-[28px] bg-white p-6 ring-1 ring-mn-line sm:grid-cols-2 sm:p-7 lg:col-span-12" style={delay(120)}>
                {specialties.length > 0 && (
                  <p>
                    <span className="block text-[12px] font-bold uppercase tracking-[0.14em] text-mn-leaf">Specialty</span>
                    <span className="mt-1 block font-semibold text-mn-ink">{specialties.join(", ")}</span>
                  </p>
                )}
                {d.degreesLine && (
                  <p>
                    <span className="block text-[12px] font-bold uppercase tracking-[0.14em] text-mn-leaf">Qualifications</span>
                    <span className="mt-1 block font-semibold text-mn-ink">{d.degreesLine}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        </Section>
        )}

        {/* ── The first visit, step by step ── */}
        {shown("first-visit") && (
        <Section id="first-visit" className="bg-white">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Heading id="first-visit" tag="First visit" title="Your first visit," accent="step by step" />
            <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-mn-muted lg:pb-2">New to the clinic? This is what usually happens, so nothing comes as a surprise.</p>
          </div>
          <div className="cm-reveal relative mt-14">
            <span aria-hidden className="absolute left-6 right-6 top-6 hidden h-1 rounded-full bg-mn-ice lg:block" />
            <span aria-hidden className="mn-fill-x absolute left-6 right-6 top-6 hidden h-1 rounded-full bg-mn-mint-2 lg:block" />
            <ol className="mn-scroll -mx-4 flex scroll-px-4 snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0">
              {FIRST_VISIT.map((s, i) => (
                <li key={s.title} className="relative w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-auto">
                  <span className={cn("relative z-[1] flex size-12 items-center justify-center rounded-full text-[15px] font-extrabold ring-[6px] ring-white", i === FIRST_VISIT.length - 1 ? "bg-mn-ink text-mn-mint" : "bg-mn-mint text-mn-ink")}>{String(i + 1).padStart(2, "0")}</span>
                  <div className="mt-5 h-[calc(100%-68px)] rounded-[24px] bg-mn-ice p-5 ring-1 ring-mn-line">
                    <h3 className="text-[18px] font-extrabold tracking-[-0.02em] text-mn-ink">{s.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-mn-muted">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Section>
        )}

        {/* ── Concerns: search and filter ── */}
        {shown("concerns") && areas.length > 0 && (
          <Section id="concerns">
            <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-14">
              <Heading id="concerns" tag="Concerns" title="What brings" accent="people in?" lead="Problems seen at the clinic. Search for yours, or filter by where it is." />
              <div className="cm-reveal relative hidden h-56 overflow-hidden rounded-[999px] shadow-mn lg:block">
                <Image src={photos.side.src} alt={photos.side.alt} fill sizes="460px" className="object-cover" />
              </div>
            </div>
            <div className="cm-reveal mt-10">
              <ConcernFinder areas={areas} phone={phone} />
            </div>
          </Section>
        )}

        {/* ── Treatments: cards that open, and the ways to replace a tooth ── */}
        {shown("treatments") && services.length > 0 && (
          <Section id="treatments" className="bg-white">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="treatments" tag="Treatments" title="Care," accent="explained" />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-mn-muted lg:pb-2">What each treatment is, how many visits it usually takes and how it goes. Open a card to see the steps.</p>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {services.map((s, i) => {
                const j = CARE_JOURNEY[s.group];
                return (
                  <article key={s.name} className="cm-reveal flex flex-col rounded-[28px] bg-mn-ice p-6 ring-1 ring-mn-line" style={delay((i % 3) * 70)}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-mn-leaf ring-1 ring-mn-line">{CARE_LABEL[s.group]}</span>
                      <span aria-hidden className="text-[13px] font-extrabold tabular-nums text-mn-muted/70">{String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <h3 className="mt-5 text-[21px]/[1.2] font-extrabold tracking-[-0.02em] text-mn-ink">{s.name}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-mn-muted">{s.text}</p>
                    <details className="mn-open group mt-auto pt-5 [&_summary::-webkit-details-marker]:hidden">
                      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-full bg-white px-4 text-sm font-bold text-mn-ink ring-1 ring-mn-line transition hover:ring-mn-leaf">
                        <span className="flex items-center gap-2">
                          <CalendarClock aria-hidden className="size-4 text-mn-leaf" /> {j.visits}
                        </span>
                        <ChevronDown aria-hidden className="size-4 transition group-open:rotate-180" />
                      </summary>
                      <div>
                        <p className="mt-4 text-[12px] font-bold uppercase tracking-[0.14em] text-mn-leaf">How it usually goes</p>
                        <ol className="mt-3 space-y-2.5">
                          {j.steps.map((step, k) => (
                            <li key={step} className="flex gap-3 text-[15px] text-mn-text">
                              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-mn-mint text-[12px] font-extrabold text-mn-ink">{k + 1}</span>
                              {step}
                            </li>
                          ))}
                        </ol>
                        <p className="mt-4 text-xs text-mn-muted">The visits and steps are decided with you at the check-up.</p>
                      </div>
                    </details>
                  </article>
                );
              })}
            </div>

            {replaces && (
              <div className="cm-reveal mt-16 overflow-hidden rounded-[32px] bg-mn-ink text-white">
                <div className="p-7 sm:p-10">
                  <Tag light>Missing a tooth?</Tag>
                  <h3 className="mt-4 text-[30px]/[1.1] font-extrabold tracking-[-0.03em] sm:text-[40px]/[1.05]">
                    Three ways to <Marker light>fill the gap</Marker>
                  </h3>
                  <p className="mt-3 max-w-2xl text-white/70">An implant, a bridge or a denture, side by side. Which one suits you depends on your gums, bone and the teeth around the gap; it is talked through at the check-up.</p>
                </div>
                <div className="mn-scroll overflow-x-auto px-4 pb-7 sm:px-10 sm:pb-10">
                  <table className="w-full min-w-[680px] border-separate border-spacing-0 text-left text-[15px]">
                    <caption className="sr-only">Implant, bridge and denture compared</caption>
                    <thead>
                      <tr>
                        <th scope="col" className="w-[22%] pb-4" />
                        {REPLACE_OPTIONS.map((o) => (
                          <th key={o.key} scope="col" className="px-3 pb-4 align-top font-normal">
                            <span className="block text-[20px] font-extrabold text-mn-mint">{o.title}</span>
                            <span className="mt-1 block text-sm text-white/65">{o.text}</span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {REPLACE_ROWS.map((r) => (
                        <tr key={r.label}>
                          <th scope="row" className="border-t border-white/10 py-4 pr-3 align-top text-[12px] font-bold uppercase tracking-[0.12em] text-white/55">
                            {r.label}
                          </th>
                          {REPLACE_OPTIONS.map((o) => (
                            <td key={o.key} className="border-t border-white/10 px-3 py-4 align-top font-semibold">
                              {r.values[o.key]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </Section>
        )}

        {/* ── Myth or fact ── */}
        {shown("myths") && (
        <section id="myths" aria-labelledby="myths-title" className="relative scroll-mt-24 overflow-hidden bg-mn-ink px-4 py-20 text-white sm:px-6 lg:py-28">
          <span aria-hidden className="mn-blob pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-mn-mint/10 blur-[60px]" />
          <div className="relative mx-auto max-w-[1180px]">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="myths" tag="Myth or fact" title="Things people" accent="believe" after="about teeth" light />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-white/65 lg:pb-2">Common beliefs, with short answers. Guess first, then turn the card over.</p>
            </div>
            <div className="cm-reveal mt-12">
              <MythCards />
            </div>
          </div>
        </section>
        )}

        {/* ── A wide photo band ── */}
        <div className="px-4 pt-20 sm:px-6 lg:pt-24">
          <figure className="cm-reveal relative mx-auto h-72 max-w-[1180px] overflow-hidden rounded-[40px] sm:h-[420px]">
            <Image src={photos.band.src} alt={photos.band.alt} fill sizes="(min-width: 1180px) 1180px, 100vw" className="object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-mn-ink/85 via-mn-ink/25 to-transparent" />
            <figcaption className="absolute bottom-7 left-7 right-7 max-w-xl text-[26px]/[1.15] font-extrabold tracking-[-0.03em] text-white sm:bottom-12 sm:left-12 sm:text-[40px]/[1.08]">
              Your plan, shown on your own X-rays, <span className="text-mn-mint">before anything starts.</span>
            </figcaption>
          </figure>
        </div>

        {/* ── Credentials, as cards ── */}
        {shown("credentials") && hasCredentials && (
          <Section id="credentials">
            <Heading id="credentials" tag="Credentials" title="Training and" accent="registration" lead={`Where ${drFirst} studied, the council that registers the practice, and the societies ${drFirst} belongs to.`} />
            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {d.qualifications.map((q, i) => (
                <div key={`${q.degree}-${i}`} className="cm-reveal relative overflow-hidden rounded-[28px] bg-white p-6 ring-1 ring-mn-line sm:p-7" style={delay(i * 70)}>
                  <span aria-hidden className="absolute -right-6 -top-6 size-24 rounded-full bg-mn-mint-soft" />
                  <GraduationCap aria-hidden className="relative size-7 text-mn-leaf" />
                  <p className="relative mt-6 text-[30px] font-extrabold leading-none tracking-[-0.04em] text-mn-ink">{q.degree}</p>
                  {q.specialization && !q.degree.includes(q.specialization) && <p className="mt-2 font-semibold text-mn-ink">{q.specialization}</p>}
                  {q.institute && <p className="mt-2 text-[15px] text-mn-muted">{q.institute}</p>}
                  {q.year && <p className="mt-5 inline-flex rounded-full bg-mn-ice px-3 py-1 text-sm font-bold tabular-nums text-mn-leaf ring-1 ring-mn-line">{q.year}</p>}
                </div>
              ))}
              {d.registration.council && (
                <div className="cm-reveal rounded-[28px] bg-mn-ink p-6 text-white sm:p-7" style={delay(140)}>
                  <BadgeCheck aria-hidden className="size-7 text-mn-mint" />
                  <p className="mt-6 text-[12px] font-bold uppercase tracking-[0.14em] text-mn-mint">Registered with</p>
                  <p className="mt-1 text-[22px] font-extrabold leading-tight tracking-[-0.02em]">{d.registration.council}</p>
                  {d.registration.number && <p className="mt-3 text-[15px] text-white/70">Registration no. {d.registration.number}</p>}
                  {d.registration.year && <p className="text-[15px] text-white/70">Since {d.registration.year}</p>}
                  {d.registration.nmrId && <p className="text-[15px] text-white/70">NMR ID {d.registration.nmrId}</p>}
                </div>
              )}
              {d.memberships.length > 0 && (
                <div className="cm-reveal rounded-[28px] bg-white p-6 ring-1 ring-mn-line sm:p-7" style={delay(200)}>
                  <Users aria-hidden className="size-7 text-mn-leaf" />
                  <p className="mt-6 text-[12px] font-bold uppercase tracking-[0.14em] text-mn-leaf">Member of</p>
                  <ul className="mt-3 space-y-3">
                    {d.memberships.map((m) => (
                      <li key={m.name} className="flex items-baseline justify-between gap-3 border-b border-mn-line pb-3 last:border-0 last:pb-0">
                        <span className="font-semibold text-mn-ink">{m.name}</span>
                        {m.since && <span className="shrink-0 text-sm tabular-nums text-mn-muted">since {m.since}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {d.awards.length > 0 && (
                <div className="cm-reveal rounded-[28px] bg-mn-mint-soft p-6 sm:p-7" style={delay(260)}>
                  <Award aria-hidden className="size-7 text-mn-leaf" />
                  <p className="mt-6 text-[12px] font-bold uppercase tracking-[0.14em] text-mn-leaf">Awards</p>
                  <ul className="mt-3 space-y-3">
                    {d.awards.map((a) => (
                      <li key={a.title}>
                        <span className="block font-semibold text-mn-ink">{a.title}</span>
                        <span className="block text-sm text-mn-muted">{[a.awardingBody, a.year].filter(Boolean).join(", ")}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {d.publications.length > 0 && (
              <div className="cm-reveal mt-10">
                <h3 className="text-[12px] font-bold uppercase tracking-[0.16em] text-mn-leaf">Publications</h3>
                <ul className="mt-3 divide-y divide-mn-line border-y border-mn-line">
                  {d.publications.map((p) => (
                    <li key={p.title} className="py-4">
                      {p.url ? (
                        <a href={p.url} target="_blank" rel="noopener" className="font-semibold text-mn-ink underline-offset-4 hover:underline">
                          {p.title}
                        </a>
                      ) : (
                        <span className="font-semibold text-mn-ink">{p.title}</span>
                      )}
                      <span className="block text-sm text-mn-muted">{[p.journal, p.year].filter(Boolean).join(", ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Section>
        )}

        {/* ── Clinics ── */}
        {d.clinics.length > 0 && (
          <Section id="clinics" className="bg-white">
            <Heading id="clinics" tag="Clinics" title="Where to" accent="find us" lead={mainClinics.length > 1 ? `${drFirst} sees patients at ${mainClinics.length} clinics. Each card shows its week at a glance.` : "The clinic's address, with its week at a glance."} />
            <div className="cm-reveal mt-10">
              <ClinicCards clinics={mainClinics} />
            </div>
            <VisitingHospitals hospitals={visiting} />
          </Section>
        )}

        {/* ── Appointment ── */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative scroll-mt-24 px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-[1180px] gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="cm-reveal relative overflow-hidden rounded-[36px] bg-mn-mint p-7 text-mn-ink sm:p-10">
              <ToothGlyph className="pointer-events-none absolute -bottom-10 -right-10 size-[260px] text-mn-ink/[0.06]" />
              <p className="inline-flex items-center gap-2 rounded-full bg-mn-ink px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-mn-mint">Appointments</p>
              <h2 id="appointment-title" className="mt-5 text-[40px]/[1.02] font-extrabold tracking-[-0.04em] sm:text-[56px]/[1]">
                Book a visit
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-mn-ink/80">Send a request and the clinic will call you back to confirm a time. In pain? Call the clinic directly.</p>
              {clinic && (
                <div className="relative mt-8 rounded-[24px] bg-white/60 p-5 backdrop-blur">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-mn-leaf">{d.clinics.length > 1 ? "Main clinic" : "Clinic"}</p>
                  <p className="mt-1.5 text-[19px] font-extrabold tracking-[-0.02em]">{clinic.name}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-mn-ink/75">{clinic.fullAddress}</p>
                  {openDaysSummary(clinic.timings) && (
                    <p className="mt-3 flex gap-2 text-sm leading-relaxed">
                      <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-mn-leaf" />
                      {openDaysSummary(clinic.timings).replace(/ \| /g, " · ")}
                    </p>
                  )}
                  <a href={clinic.directionsUrl} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-mn-leaf underline-offset-4 hover:underline">
                    Directions <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                </div>
              )}
              <ul className="relative mt-5 space-y-2 text-sm">
                {phone && (
                  <li>
                    <a href={`tel:+${phone}`} className="flex items-center gap-3 rounded-full bg-mn-ink px-5 py-3 text-white transition hover:bg-mn-ink-2">
                      <Phone aria-hidden className="size-4 text-mn-mint" /> <span className="font-bold">{formatPhone(phone)}</span>
                    </a>
                  </li>
                )}
                {waHref && (
                  <li>
                    <a href={waHref} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full bg-white/70 px-5 py-3 transition hover:bg-white">
                      <MessageCircle aria-hidden className="size-4 text-[#128c4a]" /> <span className="font-semibold">WhatsApp the clinic</span>
                    </a>
                  </li>
                )}
                {d.email && (
                  <li>
                    <a href={`mailto:${d.email}`} className="flex items-center gap-3 rounded-full bg-white/70 px-5 py-3 transition hover:bg-white">
                      <Mail aria-hidden className="size-4 shrink-0" /> <span className="truncate font-semibold">{d.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal rounded-[36px] bg-white p-6 shadow-mn ring-1 ring-mn-line sm:p-10" style={delay(80)}>
              <h3 className="text-[28px] font-extrabold tracking-[-0.03em] text-mn-ink">Request an appointment</h3>
              <p className="mb-7 mt-1 text-sm text-mn-muted">Fields marked * are needed. The clinic replies during clinic hours.</p>
              <AppointmentForm doctorId={d.id} doctorName={d.fullName} clinics={formClinics} />
            </div>
          </div>
        </section>

        {/* ── Beyond dentistry ── */}
        {shown("beyond") && ((d.interests.length > 0 || d.interestsPhoto || story)) && (
          <Section id="beyond" className="bg-white">
            <div className={cn("grid items-start gap-14", d.interestsPhoto && "lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20")}>
              {d.interestsPhoto && (
                <figure className="cm-reveal mx-auto w-full max-w-[380px] lg:sticky lg:top-28">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-[48px] bg-mn-mint-soft shadow-mn-lg ring-[8px] ring-mn-ice">
                    <Image src={d.interestsPhoto.url} alt={d.interestsPhoto.alt} fill sizes="(min-width: 1024px) 380px, 90vw" className="object-cover" />
                  </div>
                  {d.interestsPhoto.caption && <figcaption className="mt-4 text-center text-sm font-semibold text-mn-muted">{d.interestsPhoto.caption}</figcaption>}
                </figure>
              )}
              <div className="min-w-0">
                <Heading id="beyond" tag="Beyond dentistry" title={story?.title ?? "Away from the clinic"} long={(story?.title.length ?? 0) > 26} lead={`What keeps ${drFirst} going outside clinic hours.`} />
                {d.interests.length > 0 && (
                  <ul className="cm-reveal mt-6 flex flex-wrap gap-2">
                    {d.interests.map((it, i) => (
                      <li key={it} className={cn("rounded-full px-4 py-2 text-sm font-bold", i % 2 ? "bg-mn-ice text-mn-ink ring-1 ring-mn-line" : "bg-mn-mint text-mn-ink")}>
                        {it}
                      </li>
                    ))}
                  </ul>
                )}
                {story && (
                  <article aria-label={story.title} className="cm-reveal mt-8">
                    <StoryBody
                      blocks={story.blocks}
                      className="text-[17px] leading-[1.85] text-mn-text/80 [&>*+*]:mt-5 [&>h4:first-child]:!mt-0"
                      first="text-[19px] font-semibold leading-relaxed text-mn-ink"
                      heading="font-extrabold tracking-[-0.02em] text-mn-ink"
                      bold="font-bold text-mn-ink"
                      marker="marker:text-mn-leaf"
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
          <Section id="gallery" className="bg-white">
            <Heading id="gallery" tag="Photos" title="Inside the" accent="clinic" />
            <div className="cm-reveal mt-10">
              <Gallery images={d.gallery} />
            </div>
          </Section>
        )}

        {/* ── FAQ ── */}
        {shown("faq") && faq.length > 0 && (
          <Section id="faq">
            <Heading id="faq" tag="Questions" title="Before" accent="you come" lead="Not answered here? Call or message the clinic." center />
            <div className="mx-auto mt-12 grid max-w-[1000px] items-start gap-3 md:grid-cols-2">
              {faq.map((f, i) => (
                <details key={f.q} className="mn-open cm-reveal group rounded-[24px] bg-white ring-1 ring-mn-line transition open:shadow-mn [&_summary::-webkit-details-marker]:hidden" open={i === 0} style={delay((i % 2) * 60)}>
                  <summary className="flex min-h-[64px] cursor-pointer list-none items-center gap-4 px-5 py-4 text-[17px] font-bold text-mn-ink">
                    <span className="flex-1">{f.q}</span>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mn-ice text-mn-ink transition group-open:rotate-45 group-open:bg-mn-mint">
                      <Plus aria-hidden className="size-4" strokeWidth={2.6} />
                    </span>
                  </summary>
                  <div className="px-5 pb-5 leading-relaxed text-mn-text/80">{f.a}</div>
                </details>
              ))}
            </div>
            {phone && (
              <div className="cm-reveal mt-10 text-center">
                <a href={`tel:+${phone}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-mn-ink px-6 font-bold text-white transition hover:bg-mn-ink-2">
                  <Phone aria-hidden className="size-4 text-mn-mint" /> {formatPhone(phone)}
                </a>
              </div>
            )}
          </Section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative overflow-hidden rounded-t-[40px] bg-mn-ink px-4 text-white sm:px-6">
        <span aria-hidden className="pointer-events-none absolute -left-32 -top-32 size-[420px] rounded-full bg-mn-mint/10 blur-[70px]" />
        <div className="relative mx-auto max-w-[1180px] pt-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-2xl text-[36px]/[1.05] font-extrabold tracking-[-0.04em] sm:text-[54px]/[1]">
              Due for a check-up? <span className="text-mn-mint">Book a visit.</span>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-mn-mint px-6 font-bold text-mn-ink transition hover:bg-mn-mint-2">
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
              <p className="flex items-center gap-2.5 text-[20px] font-extrabold tracking-[-0.02em]">
                <span className="flex size-9 items-center justify-center rounded-full bg-mn-mint text-mn-ink">
                  <ToothGlyph className="size-4" />
                </span>
                {d.fullName}
              </p>
              <p className="mt-2 text-[12px] font-bold uppercase tracking-[0.16em] text-mn-mint">{label}</p>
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
                    <Phone aria-hidden className="size-4 text-mn-mint" />
                    <a href={`tel:+${phone}`} className="hover:text-white">
                      {formatPhone(phone)}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-mn-mint" />
                    <a href={`mailto:${d.email}`} className="break-all hover:text-white">
                      {d.email}
                    </a>
                  </li>
                )}
                {clinic && (
                  <li className="flex gap-2.5">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-mn-mint" />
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
          className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-mn-lg transition hover:scale-105 sm:flex"
        >
          <MessageCircle aria-hidden className="size-7" />
        </a>
      )}
    </div>
  );
}
