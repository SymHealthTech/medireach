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
import type { PortfolioTemplateProps, PublicDoctor } from "@/templates/types";
import { ToothDrawing } from "./Anatomy";
import { BrushTimer } from "./BrushTimer";
import { CareTabs, type CarePanel } from "./CareTabs";
import { ClinicCards } from "./ClinicCards";
import { AREA_LABEL, CARE_LABEL, CARE_ORDER, careGroup, dentalArea, type DentalArea } from "./dental";
import { Eyebrow, initials, Smile, ToothGlyph } from "./Marks";
import { Nav, type NavLink } from "./Nav";
import { PhotoDeck } from "./PhotoDeck";
import { SmileMap } from "./SmileMap";

/**
 * Doctor design "Zest" (slot t9), dentists' design 1. Fresh and confident,
 * like a modern dental studio: near-black, a bright lime for actions and
 * highlights, chalk white; bold sans headings with a lime "smile" drawn under
 * the key word; rounded cards.
 *
 * chalk nav → hero: words on the left, the portrait rising out of a lime
 * shape on the right with a fanned deck of clinic photos on its corner
 * (portrait first on phones) → a lime band of treatments running sideways →
 * about → your teeth (a clickable chart: adult or milk teeth, each kind
 * explained) → concerns (a tooth cut in half, labelled; hovering a group
 * lights the parts it affects) → treatments (tabs by kind) → your visit
 * (near-black, four steps on a filling line) → daily care (a two-minute
 * brushing timer) → credentials → clinics (cards, today's hours, map on
 * request) → appointment → beyond medicine → health tips → gallery → FAQ →
 * footer.
 *
 * Photos: always the dental set (a category design keeps its category's
 * photos), with the doctor's own in place of any they replaced; without a
 * portrait the panels show the initials. Every section hides itself when its
 * data is empty. Presentation only: H1, intro and JSON-LD come from the
 * shared wrapper. Shared widgets from design 2 are re-coloured by `.zs-theme`.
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

/** Section heading: a pill label, then a bold title whose `accent` word gets the lime smile. */
function Heading({ id, eyebrow, title, accent, after, lead, light, long, className }: { id: string; eyebrow: string; title: string; accent?: string; after?: string; lead?: string; light?: boolean; long?: boolean; className?: string }) {
  return (
    <div className={cn("cm-reveal max-w-2xl", className)}>
      <Eyebrow light={light}>{eyebrow}</Eyebrow>
      <h2
        id={`${id}-title`}
        className={cn(
          "mt-5 break-words font-extrabold tracking-[-0.035em]",
          long ? "text-[28px]/[1.15] sm:text-[38px]/[1.1]" : "text-[36px]/[1.06] sm:text-[52px]/[1.02]",
          light ? "text-white" : "text-zs-ink",
        )}
      >
        {title}
        {accent && (
          <>
            {" "}
            <Smile>{accent}</Smile>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {lead && <p className={cn("mt-6 text-[17px] leading-relaxed", light ? "text-white/65" : "text-zs-muted")}>{lead}</p>}
    </div>
  );
}

/** The doctor's portrait, or their initials on lime. */
function Portrait({ d, sizes, priority, className, big }: { d: PublicDoctor; sizes: string; priority?: boolean; className?: string; big?: boolean }) {
  return d.photo ? (
    <Image src={d.photo.url} alt={d.photo.alt} fill priority={priority} sizes={sizes} className={cn("object-cover object-top", className)} />
  ) : (
    <span aria-hidden className={cn("flex h-full items-center justify-center bg-zs-lime font-extrabold tracking-[-0.05em] text-zs-ink/80", big ? "text-[150px]" : "text-[80px]")}>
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
      q: `Where does ${d.fullName} see patients?`,
      a: `${c.name}, ${c.fullAddress}.${
        d.clinics.length > 1
          ? ` Also at ${d.clinics
              .slice(1)
              .map((x) => (x.name.includes(x.area.name) ? x.name : `${x.name}, ${x.area.name}`))
              .join(" and ")}.`
          : ""
      }`,
    });
    if (hours) out.push({ q: "What are the clinic timings?", a: `${c.name}: ${hours}.${c.appointmentNote ? ` ${c.appointmentNote}` : ""}` });
  }
  out.push({
    q: "How do I book an appointment?",
    a: "Send a request with the form on this page and the clinic will call you back to fix a time. You can also call or WhatsApp the clinic.",
  });
  out.push({
    q: "How often should I have a dental check-up?",
    a: "Usually every six months, or as your dentist advises. Children should have their first check-up when the first tooth comes in, or by their first birthday.",
  });
  out.push({
    q: "What should I do if a tooth is knocked out?",
    a: "Pick it up by the top, not the root. If it is dirty, rinse it briefly in milk or clean water without scrubbing, and keep it in milk. Get to a dentist as soon as you can, within the hour if possible. Milk teeth are not put back.",
  });
  out.push({
    q: "What should I bring to my visit?",
    a: "Earlier X-rays and treatment papers if you have them, and a list of the medicines you take, especially blood thinners or medicines for diabetes, blood pressure or bones.",
  });
  if (c && typeof c.fee === "number")
    out.push({ q: "What is the consultation fee?", a: `The consultation fee at ${c.name} is ₹${c.fee.toLocaleString("en-IN")}. Treatment is charged separately, and the cost is explained before it starts.` });
  if (d.languages.length) out.push({ q: `Which languages does ${d.fullName} speak?`, a: `${d.languages.join(", ")}.` });
  return out;
}

export default function ZestPortfolio({ doctor: d, seo }: PortfolioTemplateProps) {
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
  const faq = faqs(d);
  const services = d.services.map((s) => ({ name: s.name, text: describeService(s.name, s.description).text }));
  const formClinics = d.clinics.map((c) => ({ id: c.id, name: c.name, area: c.area.name }));
  const hasCredentials = d.qualifications.length > 0 || d.awards.length > 0 || d.memberships.length > 0 || d.publications.length > 0;
  const specialties = [d.primarySpecialty, ...d.secondarySpecialties].filter(Boolean).map((s) => s!.name);
  const label = d.primarySpecialty?.name ?? "Dentist";

  // Concerns by where they sit; treatments by kind.
  const areas = (["teeth", "gums", "bite", "mouth"] as DentalArea[])
    .map((a) => ({ area: a, items: d.conditionsTreated.filter((c) => dentalArea(c) === a) }))
    .filter((a) => a.items.length);
  const care: CarePanel[] = CARE_ORDER.map((g) => ({ key: g, label: CARE_LABEL[g], items: services.filter((s) => careGroup(s.name) === g) })).filter((g) => g.items.length);

  const nav: NavLink[] = [
    { label: "About", href: "#about" },
    { label: "Your teeth", href: "#teeth" },
    ...(areas.length ? [{ label: "Concerns", href: "#concerns" }] : []),
    ...(services.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(d.clinics.length ? [{ label: "Clinics", href: "#clinics" }] : []),
    { label: "Visiting card", href: cardHref },
    { label: "Contact", href: "#appointment" },
  ];

  const facts = [
    specialties.length ? { label: "Specialty", value: specialties.join(", ") } : null,
    d.degreesLine ? { label: "Qualifications", value: d.degreesLine } : null,
    reg ? { label: "Registration", value: reg } : null,
    d.languages.length ? { label: "Languages", value: d.languages.join(", ") } : null,
    d.clinics.length ? { label: d.clinics.length > 1 ? "Clinics" : "Clinic", value: d.clinics.map((c) => `${c.name.includes(c.area.name) ? c.name : `${c.name}, ${c.area.name}`}`).join(" · ") } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  const steps = [
    { t: "Tell us what's wrong", s: "Pain, sensitivity, a broken tooth or just a check-up, the medicines you take and any treatment you had before." },
    { t: "A careful check", s: "Teeth, gums and bite examined in good light. X-rays only when they are needed to see what the eye cannot." },
    { t: "Your options, with costs", s: "What each choice involves, how many visits it takes and what it costs, explained before anything starts." },
    { t: "Treatment at your pace", s: "The area is numbed for anything that could hurt, and you can raise a hand to pause at any time." },
  ];

  const habits = [
    { t: "Twice a day, two minutes", s: "Brush in the morning and last thing at night, with a soft brush and a pea-sized amount of fluoride toothpaste." },
    { t: "Between the teeth, once a day", s: "Floss or small interdental brushes reach where a toothbrush cannot." },
    { t: "Spit, don't rinse", s: "After brushing, spit out the toothpaste but leave a little behind: the fluoride keeps working." },
    { t: "Sweet things with meals", s: "Sugar a few times a day with meals does less harm than sipping and snacking all day long." },
  ];

  const marquee = services.length ? services.map((s) => s.name) : ["Check-ups", "Cleaning", "Fillings", "Root canals", "Crowns", "Children's teeth"];

  return (
    <div id="zs-top" className="zs-theme overflow-x-clip bg-zs-chalk font-sans text-zs-text">
      <RevealObserver rootId="zs-top" />
      <Nav name={d.fullName} label={label} links={nav} phone={phone} />

      <main>
        {/* ── Hero: words on the left, the portrait rising out of a lime shape on the right ── */}
        <section id="top" aria-label="Introduction" className="relative">
          <div className="mx-auto grid max-w-[1240px] items-center gap-10 px-4 pb-16 pt-6 sm:px-6 lg:min-h-[calc(100svh-72px)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14 lg:py-12">
            <div className="order-2 min-w-0 lg:order-1">
              <Eyebrow className="cm-rise">
                {label}
                {clinic ? ` · ${clinic.area.name}` : ""}
              </Eyebrow>
              <div
                className="cm-rise mt-6 [&_h1]:!font-sans [&_h1]:!text-[46px] [&_h1]:!font-extrabold [&_h1]:!leading-[0.98] [&_h1]:!tracking-[-0.05em] [&_h1]:!text-zs-ink sm:[&_h1]:!text-[68px] xl:[&_h1]:!text-[84px] [&_p:first-of-type]:!mt-5 [&_p:first-of-type]:!text-[17px] [&_p:first-of-type]:!font-bold [&_p:first-of-type]:!text-zs-leaf [&_p]:!text-zs-muted [&_svg]:!text-zs-leaf"
                style={delay(100)}
              >
                {seo.heading}
              </div>
              {/* A smile under the name */}
              <svg aria-hidden viewBox="0 0 300 30" className="zs-smile zs-smile-now mt-3 h-6 w-48 sm:w-64">
                <path d="M6 6 C 80 34, 220 34, 294 6" pathLength={1} fill="none" stroke="#c8f04a" strokeWidth={9} strokeLinecap="round" />
              </svg>
              {d.degreesLine && (
                <p className="cm-rise mt-5 text-lg font-bold text-zs-ink" style={delay(180)}>
                  {d.degreesLine}
                </p>
              )}
              {d.shortBio && (
                <p className="cm-rise mt-3 max-w-xl text-[17px] leading-relaxed text-zs-muted" style={delay(240)}>
                  {d.shortBio}
                </p>
              )}
              <div className="cm-rise mt-8 flex flex-wrap gap-3" style={delay(320)}>
                <a href="#appointment" className="group inline-flex min-h-[54px] items-center gap-2 rounded-full bg-zs-lime px-7 font-bold text-zs-ink shadow-[0_10px_30px_-12px_rgb(150_190_40/0.8)] transition hover:bg-zs-lime-2">
                  <CalendarCheck aria-hidden className="size-5" /> Book a visit
                  <ArrowRight aria-hidden className="size-4 transition group-hover:translate-x-0.5" />
                </a>
                {phone && (
                  <a href={`tel:+${phone}`} className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-white px-6 font-semibold text-zs-ink ring-1 ring-zs-line transition hover:ring-zs-ink">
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
                <dl className="cm-rise mt-10 flex flex-wrap gap-2.5" style={delay(400)}>
                  {years && years > 0 ? (
                    <div className="rounded-[20px] bg-white px-5 py-3 ring-1 ring-zs-line">
                      <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-zs-muted">In practice</dt>
                      <dd className="text-[26px] font-extrabold tracking-[-0.03em] text-zs-ink">
                        <CountUp value={years} suffix="+" /> <span className="text-sm font-semibold tracking-normal text-zs-muted">years</span>
                      </dd>
                    </div>
                  ) : null}
                  {d.clinics.length > 0 && (
                    <div className="rounded-[20px] bg-white px-5 py-3 ring-1 ring-zs-line">
                      <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-zs-muted">{d.clinics.length > 1 ? "Clinics" : "Clinic"}</dt>
                      <dd className="text-[26px] font-extrabold tracking-[-0.03em] text-zs-ink">{d.clinics.length > 1 ? d.clinics.length : <span className="block pt-1.5 text-base tracking-normal">{clinic!.area.name}</span>}</dd>
                    </div>
                  )}
                  {d.languages.length > 0 && (
                    <div className="rounded-[20px] bg-zs-ink px-5 py-3 text-white">
                      <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-zs-lime">Speaks</dt>
                      <dd className="pt-1.5 text-base font-semibold">{d.languages.slice(0, 4).join(" · ")}</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>

            {/* The portrait (first on phones) */}
            <div className="relative order-1 mx-auto w-full max-w-[520px] lg:order-2">
              <div aria-hidden className="zs-blob absolute inset-x-[6%] bottom-0 top-[8%] bg-zs-lime" />
              <div className="zs-reveal relative mx-auto aspect-[4/5] w-[86%] overflow-hidden rounded-[40px] rounded-tl-[120px] bg-zs-mist">
                <Portrait d={d} sizes="(min-width: 1024px) 440px, 86vw" priority big />
              </div>
              {/* Registration, as a badge */}
              <div className="cm-rise absolute -bottom-7 left-0 flex max-w-[54%] items-center gap-2.5 rounded-[18px] bg-white p-2 pr-3 shadow-zs-lg sm:bottom-auto sm:-left-4 sm:top-[14%] sm:max-w-[250px] sm:p-3 sm:pr-4" style={delay(700)}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-zs-ink text-zs-lime sm:size-10">
                  <BadgeCheck aria-hidden className="size-5" />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-zs-leaf sm:text-[11px] sm:tracking-[0.14em]">{d.registration.council ? "Registered dentist" : label}</span>
                  <span className="mt-0.5 block text-[12px] font-semibold text-zs-ink sm:text-[13px]">{d.registration.council ?? d.fullName}</span>
                </span>
              </div>
              {photos.hero.length > 0 && (
                <PhotoDeck photos={photos.hero.slice(0, 4)} className="cm-rise absolute -bottom-6 right-3 w-[38%] max-w-[210px] sm:-right-4" />
              )}
            </div>
          </div>
        </section>

        {/* ── A band of treatments running sideways ── */}
        <div aria-hidden className="zs-marquee-wrap relative overflow-hidden bg-zs-lime py-4 text-zs-ink">
          <div className="zs-marquee flex w-max">
            {[0, 1].map((k) => (
              <ul key={k} className="flex shrink-0 items-center">
                {[...marquee, ...marquee].map((m, i) => (
                  <li key={`${k}-${i}`} className="flex items-center gap-6 whitespace-nowrap pr-6 text-[20px] font-extrabold tracking-[-0.02em]">
                    {m}
                    <ToothGlyph className="size-5 opacity-70" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* ── About ── */}
        <Section id="about">
          <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
            <div className="cm-reveal cm-left relative mx-auto w-full max-w-[440px] lg:sticky lg:top-24">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] bg-zs-mist">
                <Image src={photos.feature.src} alt={photos.feature.alt} fill sizes="(min-width: 1024px) 440px, 90vw" className="object-cover" />
              </div>
              {years && years > 0 ? (
                <div className="absolute -right-2 -top-5 flex size-28 flex-col items-center justify-center rounded-full bg-zs-lime text-center text-zs-ink shadow-zs-lg sm:-right-6">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em]">Since</span>
                  <span className="text-[26px] font-extrabold leading-none tracking-[-0.03em]">{d.practiceSinceYear}</span>
                </div>
              ) : null}
              <div className="absolute -bottom-6 left-5 right-5 flex items-center gap-4 rounded-[22px] bg-zs-ink p-3 text-white shadow-zs-lg">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-[16px] bg-zs-lime">
                  <Portrait d={d} sizes="56px" />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate font-bold">{d.fullName}</span>
                  <span className="block truncate text-sm text-white/60">{specialties.join(", ") || label}</span>
                </span>
              </div>
            </div>
            <div className="min-w-0 pt-6 lg:pt-0">
              <Heading id="about" eyebrow="About" title="Meet" accent={drFirst} />
              <div className="cm-reveal mt-8 text-[21px] font-semibold leading-snug tracking-[-0.01em] text-zs-ink sm:text-[24px]">{seo.intro}</div>
              {d.fullBioHtml && (
                <div
                  className="cm-reveal prose-bio mt-6 text-[17px] leading-[1.8] text-zs-text/80 [&_li]:flex [&_li]:items-center [&_li]:gap-3 [&_li]:rounded-[16px] [&_li]:bg-white [&_li]:px-4 [&_li]:py-3 [&_li]:font-semibold [&_li]:text-zs-ink [&_li]:ring-1 [&_li]:ring-zs-line [&_li]:before:size-2.5 [&_li]:before:shrink-0 [&_li]:before:rounded-full [&_li]:before:bg-zs-lime [&_li]:before:content-[''] [&_ul]:mt-5 [&_ul]:grid [&_ul]:!list-none [&_ul]:gap-2 [&_ul]:!pl-0 sm:[&_ul]:grid-cols-2"
                  dangerouslySetInnerHTML={{ __html: d.fullBioHtml }}
                />
              )}
              {facts.length > 0 && (
                <dl className="cm-reveal mt-10 grid gap-2 sm:grid-cols-2">
                  {facts.map((f, i) => (
                    <div key={f.label} className={cn("rounded-[20px] bg-white p-5 ring-1 ring-zs-line", i === 0 && facts.length % 2 === 1 && "sm:col-span-2")}>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-zs-leaf">{f.label}</dt>
                      <dd className="mt-1.5 break-words font-semibold text-zs-ink">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="cm-reveal mt-8 flex flex-wrap gap-3">
                <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-zs-ink px-6 font-bold text-zs-lime transition hover:bg-zs-ink-2">
                  Book a visit <ArrowRight aria-hidden className="size-4" />
                </a>
                <a href={cardHref} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-zs-ink ring-1 ring-zs-line transition hover:ring-zs-ink">
                  <IdCard aria-hidden className="size-5" /> Digital visiting card
                </a>
              </div>
            </div>
          </div>
        </Section>

        {/* ── Your teeth: a clickable chart ── */}
        <Section id="teeth" className="bg-white">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Heading id="teeth" eyebrow="Your teeth" title="Know your" accent="teeth" />
            <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-zs-muted lg:pb-2">Thirty-two adult teeth, twenty milk teeth, and each kind does a different job. Pick one to see what it does and what to watch for.</p>
          </div>
          <div className="cm-reveal mt-12">
            <SmileMap />
          </div>
        </Section>

        {/* ── Concerns: a tooth cut in half, and the concerns by where they sit ── */}
        {areas.length > 0 && (
          <Section id="concerns" className="zs-concerns">
            <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
              <div className="cm-reveal rounded-[32px] bg-white p-5 ring-1 ring-zs-line sm:p-8 lg:sticky lg:top-24">
                <ToothDrawing />
              </div>
              <div className="min-w-0">
                <Heading id="concerns" eyebrow="Concerns" title="What brings" accent="people in" lead="Problems seen at the clinic, by where they sit. Point at a group to see the parts of a tooth it affects. Ask the clinic if yours is not listed." long />
                <div className="mt-10 space-y-3">
                  {areas.map((a, i) => (
                    <div key={a.area} data-zone={a.area} className="cm-reveal group rounded-[24px] bg-white p-6 ring-1 ring-zs-line transition hover:ring-2 hover:ring-zs-ink" style={delay(i * 80)}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-[22px] font-extrabold tracking-[-0.02em] text-zs-ink">{AREA_LABEL[a.area].title}</h3>
                          <p className="mt-1 text-[15px] leading-relaxed text-zs-muted">{AREA_LABEL[a.area].text}</p>
                        </div>
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-zs-chalk text-sm font-bold tabular-nums text-zs-ink transition group-hover:bg-zs-lime">{a.items.length}</span>
                      </div>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {a.items.map((c) => (
                          <li key={c} className="rounded-full bg-zs-chalk px-3.5 py-1.5 text-sm font-semibold text-zs-ink">
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Section>
        )}

        {/* ── Treatments: tabs by kind ── */}
        {services.length > 0 && (
          <Section id="treatments" className="bg-white">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <Heading id="treatments" eyebrow="Treatments" title="Treatments," accent="explained" />
              <p className="cm-reveal max-w-sm text-[16px] leading-relaxed text-zs-muted lg:pb-2">What each treatment involves. Your plan is decided with you at the visit, after a check-up.</p>
            </div>
            <div className="cm-reveal mt-12">
              <CareTabs groups={care} />
            </div>
          </Section>
        )}

        {/* ── Your visit ── */}
        <section aria-labelledby="visit-title" className="relative overflow-hidden bg-zs-ink px-4 py-20 text-white sm:px-6 lg:py-28">
          <div className="mx-auto max-w-[1180px]">
            <Heading id="visit" eyebrow="Your visit" title="What happens in" accent="the chair" light />
            <ol className="cm-reveal relative mt-14 grid gap-8 md:grid-cols-4 md:gap-6">
              {/* The line the steps sit on */}
              <span aria-hidden className="absolute left-[22px] top-2 h-[calc(100%-1rem)] w-0.5 bg-white/10 md:left-0 md:top-[22px] md:h-0.5 md:w-full" />
              <span aria-hidden className="zs-fill-y absolute left-[22px] top-2 h-[calc(100%-1rem)] w-0.5 bg-zs-lime md:hidden" />
              <span aria-hidden className="zs-fill absolute left-0 top-[22px] hidden h-0.5 w-full bg-zs-lime md:block" />
              {steps.map((st, i) => (
                <li key={st.t} className="relative grid grid-cols-[46px_minmax(0,1fr)] gap-4 md:block">
                  <span aria-hidden className="relative z-[1] flex size-[46px] items-center justify-center rounded-full bg-zs-lime text-[17px] font-extrabold text-zs-ink ring-[6px] ring-zs-ink">
                    {i + 1}
                  </span>
                  <span className="md:mt-6 md:block">
                    <span className="sr-only">Step {i + 1}: </span>
                    <span className="block text-[21px] font-extrabold tracking-[-0.02em]">{st.t}</span>
                    <span className="mt-2 block leading-relaxed text-white/65">{st.s}</span>
                  </span>
                </li>
              ))}
            </ol>
            <figure className="cm-reveal relative mt-16 h-64 overflow-hidden rounded-[32px] sm:h-80">
              <Image src={photos.band.src} alt={photos.band.alt} fill sizes="(min-width: 1180px) 1180px, 100vw" className="object-cover" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-zs-ink/85 via-zs-ink/30 to-transparent" />
              <figcaption className="absolute bottom-6 left-6 max-w-sm text-[22px] font-extrabold leading-snug tracking-[-0.02em] sm:bottom-10 sm:left-10 sm:text-[28px]">
                Every step explained <span className="text-zs-lime">before it starts.</span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ── Daily care: the brushing timer ── */}
        <Section id="care">
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
            <div className="min-w-0">
              <Heading id="care" eyebrow="Daily care" title="Two minutes," accent="twice a day" lead="Most of the care your teeth get happens at home. Try the timer tonight: it takes you round the mouth a quarter at a time." />
              <div className="cm-reveal mt-10">
                <BrushTimer />
              </div>
            </div>
            <div className="min-w-0">
              <div className="cm-reveal relative aspect-[4/3] overflow-hidden rounded-[32px] rounded-tr-[100px]">
                <Image src={photos.side.src} alt={photos.side.alt} fill sizes="(min-width: 1024px) 460px, 90vw" className="object-cover" />
              </div>
              <ul className="mt-6 space-y-2.5">
                {habits.map((h, i) => (
                  <li key={h.t} className="cm-reveal flex gap-4 rounded-[22px] bg-white p-5 ring-1 ring-zs-line" style={delay(i * 70)}>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-zs-lime text-zs-ink">
                      <ToothGlyph className="size-4" />
                    </span>
                    <span>
                      <span className="block font-extrabold tracking-[-0.01em] text-zs-ink">{h.t}</span>
                      <span className="mt-1 block text-[15px] leading-relaxed text-zs-muted">{h.s}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        {/* ── Credentials ── */}
        {hasCredentials && (
          <Section id="credentials" className="bg-white">
            <Heading id="credentials" eyebrow="Credentials" title="Training and" accent="memberships" />
            <div className="mt-12 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {d.qualifications.map((q, i) => (
                <article key={`${q.degree}-${i}`} className="cm-reveal flex flex-col rounded-[26px] bg-zs-chalk p-6 ring-1 ring-zs-line" style={delay(i * 90)}>
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-full bg-white text-zs-leaf ring-1 ring-zs-line">
                      <GraduationCap aria-hidden className="size-5" />
                    </span>
                    {q.year && <span className="text-[28px] font-extrabold tabular-nums tracking-[-0.03em] text-zs-ink/25">{q.year}</span>}
                  </div>
                  <p className="mt-6 text-[26px] font-extrabold tracking-[-0.03em] text-zs-ink">{q.degree}</p>
                  {q.specialization && !q.degree.includes(q.specialization) && <p className="mt-1 font-semibold text-zs-ink/80">{q.specialization}</p>}
                  <p className="mt-2 text-sm text-zs-muted">{q.institute}</p>
                </article>
              ))}
              {reg && (
                <article className="cm-reveal flex flex-col rounded-[26px] bg-zs-lime p-6 text-zs-ink" style={delay(d.qualifications.length * 90)}>
                  <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em]">
                    <BadgeCheck aria-hidden className="size-4" /> Registration
                  </p>
                  <p className="mt-4 text-[20px] font-extrabold leading-snug tracking-[-0.02em]">{d.registration.council}</p>
                  <dl className="mt-auto grid grid-cols-2 gap-4 border-t border-zs-ink/15 pt-4 text-sm">
                    {d.registration.number && (
                      <div>
                        <dt className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-zs-ink/60">Number</dt>
                        <dd className="mt-1 break-all font-bold">{d.registration.number}</dd>
                      </div>
                    )}
                    {d.registration.year && (
                      <div>
                        <dt className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-zs-ink/60">Since</dt>
                        <dd className="mt-1 font-bold">{d.registration.year}</dd>
                      </div>
                    )}
                    {d.registration.nmrId && (
                      <div className="col-span-2">
                        <dt className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-zs-ink/60">NMR ID</dt>
                        <dd className="mt-1 font-bold">{d.registration.nmrId}</dd>
                      </div>
                    )}
                  </dl>
                </article>
              )}
            </div>
            {(d.awards.length > 0 || d.memberships.length > 0 || d.publications.length > 0) && (
              <div className="mt-10 grid gap-10 md:grid-cols-2">
                {d.awards.length > 0 && (
                  <div className="cm-reveal">
                    <h3 className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.16em] text-zs-leaf">
                      <Award aria-hidden className="size-4" /> Awards
                    </h3>
                    <ul className="mt-4 divide-y divide-zs-line border-y border-zs-line">
                      {d.awards.map((a) => (
                        <li key={`${a.title}-${a.year}`} className="flex items-start gap-4 py-4">
                          {a.photo ? (
                            <a href={a.photo.url} target="_blank" rel="noopener" className="relative block size-14 shrink-0 overflow-hidden rounded-xl ring-1 ring-zs-line">
                              <Image src={a.photo.url} alt={a.photo.alt} fill sizes="56px" className="object-cover" />
                            </a>
                          ) : (
                            <span className="mt-0.5 shrink-0 rounded-full bg-zs-ink px-2.5 py-0.5 text-xs font-bold tabular-nums text-zs-lime">{a.year}</span>
                          )}
                          <span className="min-w-0">
                            {a.photo && <span className="mb-1 inline-block rounded-full bg-zs-ink px-2.5 py-0.5 text-xs font-bold tabular-nums text-zs-lime">{a.year}</span>}
                            <span className="block break-words font-bold text-zs-ink">{a.title}</span>
                            <span className="block break-words text-sm text-zs-muted">{a.awardingBody}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {(d.memberships.length > 0 || d.publications.length > 0) && (
                  <div className="cm-reveal">
                    <h3 className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.16em] text-zs-leaf">
                      <Users aria-hidden className="size-4" /> Memberships
                    </h3>
                    <ul className="mt-4 divide-y divide-zs-line border-y border-zs-line">
                      {d.memberships.map((m) => (
                        <li key={m.name} className="py-4">
                          <span className="block font-bold text-zs-ink">{m.name}</span>
                          {m.since && <span className="block text-sm text-zs-muted">Member since {m.since}</span>}
                        </li>
                      ))}
                      {d.publications.map((p) => (
                        <li key={p.title} className="py-4">
                          {p.url ? (
                            <a href={p.url} target="_blank" rel="noopener" className="font-bold text-zs-ink underline-offset-4 hover:underline">
                              {p.title}
                            </a>
                          ) : (
                            <span className="font-bold text-zs-ink">{p.title}</span>
                          )}
                          <span className="block text-sm text-zs-muted">{[p.journal, p.year].filter(Boolean).join(", ")}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </Section>
        )}

        {/* ── Clinics ── */}
        {d.clinics.length > 0 && (
          <Section id="clinics">
            <Heading
              id="clinics"
              eyebrow="Clinics"
              title="Where and"
              accent="when"
              lead={mainClinics.length > 1 ? `${drFirst} sees patients at ${mainClinics.length} clinics. Today's hours are on each card.` : "The clinic's address and hours, with today marked."}
            />
            <div className="cm-reveal mt-10">
              <ClinicCards clinics={mainClinics} />
            </div>
            <VisitingHospitals hospitals={visiting} />
          </Section>
        )}

        {/* ── Appointment ── */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative scroll-mt-20 px-4 pb-20 sm:px-6 lg:pb-28">
          <div className="mx-auto grid max-w-[1180px] gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="min-w-0 rounded-[32px] bg-zs-lime p-6 text-zs-ink sm:p-10">
              <div className="cm-reveal">
                <p className="inline-flex items-center gap-2 rounded-full bg-zs-ink px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-zs-lime">Appointments</p>
                <h2 id="appointment-title" className="mt-5 text-[36px]/[1.06] font-extrabold tracking-[-0.035em] sm:text-[52px]/[1.02]">
                  Book a visit
                </h2>
                <p className="mt-5 text-[17px] leading-relaxed text-zs-ink/75">Send a request and the clinic will call you back to confirm a time. In pain? Call the clinic directly.</p>
              </div>
              {clinic && (
                <div className="cm-reveal mt-8 border-t border-zs-ink/15 pt-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zs-ink/60">{d.clinics.length > 1 ? "Main clinic" : "Clinic"}</p>
                  <p className="mt-2 text-xl font-extrabold">{clinic.name}</p>
                  <p className="mt-2 text-sm leading-relaxed text-zs-ink/70">{clinic.fullAddress}</p>
                  {openDaysSummary(clinic.timings) && (
                    <p className="mt-3 flex gap-2 text-sm leading-relaxed">
                      <Clock aria-hidden className="mt-0.5 size-4 shrink-0" />
                      {openDaysSummary(clinic.timings).replace(/ \| /g, " · ")}
                    </p>
                  )}
                  <a href={clinic.directionsUrl} target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline">
                    Directions <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                </div>
              )}
              <ul className="cm-reveal mt-8 space-y-2 text-sm">
                {phone && (
                  <li>
                    <a href={`tel:+${phone}`} className="flex items-center gap-3 rounded-full bg-zs-ink px-5 py-3 text-white transition hover:bg-zs-ink-2">
                      <Phone aria-hidden className="size-4 text-zs-lime" /> <span className="font-semibold">{formatPhone(phone)}</span>
                    </a>
                  </li>
                )}
                {waHref && (
                  <li>
                    <a href={waHref} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full bg-white/60 px-5 py-3 transition hover:bg-white">
                      <MessageCircle aria-hidden className="size-4 text-[#128C4B]" /> <span className="font-semibold">WhatsApp the clinic</span>
                    </a>
                  </li>
                )}
                {d.email && (
                  <li>
                    <a href={`mailto:${d.email}`} className="flex items-center gap-3 rounded-full bg-white/60 px-5 py-3 transition hover:bg-white">
                      <Mail aria-hidden className="size-4 shrink-0" /> <span className="truncate font-semibold">{d.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal rounded-[32px] bg-white p-6 ring-1 ring-zs-line sm:p-10">
              <h3 className="text-[28px] font-extrabold tracking-[-0.02em] text-zs-ink">Request an appointment</h3>
              <p className="mb-7 mt-1 text-sm text-zs-muted">Fields marked * are needed. The clinic replies during clinic hours.</p>
              <AppointmentForm doctorId={d.id} doctorName={d.fullName} clinics={formClinics} />
            </div>
          </div>
        </section>

        {/* ── Beyond medicine ── */}
        {(d.interests.length > 0 || d.interestsPhoto || story) && (
          <Section id="beyond" className="bg-white">
            <div className={cn("grid gap-14", d.interestsPhoto && "lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20")}>
              {d.interestsPhoto && (
                <figure className="cm-reveal cm-left mx-auto w-full max-w-[420px] lg:sticky lg:top-24 lg:self-start">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] rounded-bl-[110px]">
                    <Image src={d.interestsPhoto.url} alt={d.interestsPhoto.alt} fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover" />
                  </div>
                  {d.interestsPhoto.caption && <figcaption className="mt-4 inline-flex rounded-full bg-zs-chalk px-4 py-2 text-sm font-semibold text-zs-ink">{d.interestsPhoto.caption}</figcaption>}
                </figure>
              )}
              <div className="min-w-0">
                <Heading id="beyond" eyebrow="Beyond medicine" title={story?.title ?? "Away from the clinic"} long={(story?.title.length ?? 0) > 34} lead={`What keeps ${drFirst} going outside clinic hours.`} />
                {d.interests.length > 0 && (
                  <ul className="cm-reveal mt-6 flex flex-wrap gap-2">
                    {d.interests.map((it, i) => (
                      <li key={it} className={cn("rounded-full px-4 py-2 text-sm font-bold", i % 2 ? "bg-zs-lime text-zs-ink" : "bg-zs-ink text-white")}>
                        {it}
                      </li>
                    ))}
                  </ul>
                )}
                {story && (
                  <article aria-label={story.title} className="cm-reveal mt-8">
                    <StoryBody
                      blocks={story.blocks}
                      className="text-[17px] leading-[1.85] text-zs-text/80 [&>*+*]:mt-5 [&>h4:first-child]:!mt-0"
                      first="first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[60px] first-letter:font-extrabold first-letter:leading-[0.8] first-letter:text-zs-leaf"
                      heading="font-extrabold text-zs-ink"
                      bold="font-bold text-zs-ink"
                      marker="marker:text-zs-leaf"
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
        {d.gallery.length > 0 && (
          <Section id="gallery" className="bg-white">
            <Heading id="gallery" eyebrow="Photos" title="Inside the" accent="clinic" />
            <div className="cm-reveal mt-10">
              <Gallery images={d.gallery} />
            </div>
          </Section>
        )}

        {/* ── FAQ ── */}
        {faq.length > 0 && (
          <Section id="faq">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
              <div className="lg:sticky lg:top-24 lg:self-start">
                <Heading id="faq" eyebrow="Questions" title="Before" accent="your visit" lead="Not answered here? Call or message the clinic." />
                {phone && (
                  <a href={`tel:+${phone}`} className="cm-reveal mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-zs-ink px-6 font-bold text-zs-lime transition hover:bg-zs-ink-2">
                    <Phone aria-hidden className="size-4" /> {formatPhone(phone)}
                  </a>
                )}
              </div>
              <div className="space-y-2.5">
                {faq.map((f, i) => (
                  <details key={f.q} className="zs-reader cm-reveal group rounded-[22px] bg-white ring-1 ring-zs-line open:ring-2 open:ring-zs-ink [&_summary::-webkit-details-marker]:hidden" open={i === 0} style={delay((i % 3) * 60)}>
                    <summary className="flex min-h-[64px] cursor-pointer list-none items-center gap-4 px-5 py-4 text-[17px] font-extrabold tracking-[-0.01em] text-zs-ink sm:px-6">
                      <span className="flex-1">{f.q}</span>
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-zs-chalk transition group-open:rotate-45 group-open:bg-zs-lime">
                        <Plus aria-hidden className="size-4" strokeWidth={2.4} />
                      </span>
                    </summary>
                    <div className="px-5 pb-6 leading-relaxed text-zs-muted sm:px-6">{f.a}</div>
                  </details>
                ))}
              </div>
            </div>
          </Section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="relative overflow-hidden bg-zs-ink px-4 text-white sm:px-6">
        <ToothGlyph className="pointer-events-none absolute -right-20 -top-10 size-[420px] text-white/[0.03]" />
        <div className="relative mx-auto max-w-[1180px] pt-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-2xl text-[34px]/[1.08] font-extrabold tracking-[-0.035em] sm:text-[50px]/[1.02]">
              Time for a check-up? <span className="text-zs-lime">Book a visit.</span>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#appointment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-zs-lime px-6 font-bold text-zs-ink transition hover:bg-zs-lime-2">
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
              <p className="flex items-center gap-2.5 text-xl font-extrabold tracking-[-0.02em]">
                <span className="flex size-9 items-center justify-center rounded-[12px] bg-zs-lime text-zs-ink">
                  <ToothGlyph className="size-4" />
                </span>
                {d.fullName}
              </p>
              <p className="mt-2 text-[12px] font-bold uppercase tracking-[0.16em] text-zs-lime">{label}</p>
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
                    <Phone aria-hidden className="size-4 text-zs-lime" />
                    <a href={`tel:+${phone}`} className="hover:text-white">
                      {formatPhone(phone)}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-zs-lime" />
                    <a href={`mailto:${d.email}`} className="break-all hover:text-white">
                      {d.email}
                    </a>
                  </li>
                )}
                {clinic && (
                  <li className="flex gap-2.5">
                    <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-zs-lime" />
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
          className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-zs-lg transition hover:scale-105 sm:flex"
        >
          <MessageCircle aria-hidden className="size-7" />
        </a>
      )}
    </div>
  );
}
