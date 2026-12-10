import { SITE_STOCK, pickAboutPhoto, stockHero, stockPhoto } from "@/templates/design-photos";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarCheck,
  Car,
  Check,
  Clock,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Siren,
  Stethoscope,
} from "lucide-react";
import { Gallery } from "@/components/public/Gallery";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { absUrl } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { facilityIcon, initials, LINK_LABELS, serviceGroups } from "@/templates/clinic/helpers";
import { BackToTop, BookDoctor, OpenNow, WeekBoard } from "@/templates/clinic/t2/Interactive";
import { SiteAppointmentForm } from "@/templates/clinic/t2/SiteAppointmentForm";
import { ShowAfter } from "@/templates/portfolio/classic/ShowAfter";
import { CountUp, RevealObserver } from "@/templates/portfolio/t2/Motion";
import type { PublicSiteDoctor, SiteTemplateProps } from "@/templates/types";
import { GuideCarousel, HeroFrames, TreatmentFilter } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Dental clinic design 2 — "Frost" (clinic slot t9; Design 2 in the Dental
 * clinic picker). A cool, modern dental studio: graphite, fresh mint and icy
 * white; crisp small corners, hairlines, uppercase labels, numbered sections
 * and tiles.
 *
 * Hero split in two: name, tagline, buttons and figures on the left; on the
 * right the clinic's photos wipe in one after another under a mint scan line,
 * with a frosted card for hours, dentists and location (below the photo on
 * phones); about beside a photo in a mint frame; every treatment as a tile
 * with filter chips by group; treatment guides (the clinic's own treatment
 * photos with a name and a few paragraphs, lib/procedures.ts) as a carousel
 * with a reader; dentists as wide profile cards; technology and hygiene on
 * graphite (facilities and numbered equipment); the first visit as four
 * outlined steps along a line that fills; timings with a dental-pain note;
 * registration and insurance; gallery; appointment on mint; map; quick facts;
 * graphite footer with the clinic login.
 *
 * Every section hides itself when empty. Presentation only: H1, intro, quick
 * facts and JSON-LD come from SiteView. NMC: no ratings, reviews,
 * testimonials, before/after photos or outcome claims. Shared parts (open
 * badge, week table, form, back to top) come from Bright Care, re-coloured
 * by `.fr-theme`.
 */

const STOCK = SITE_STOCK["frost"]!;
const pad = (n: number) => String(n).padStart(2, "0");

/** A small uppercase label with a mint square (and the section's number). */
function Label({ children, n, light }: { children: React.ReactNode; n?: string; light?: boolean }) {
  return (
    <p className={cn("inline-flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.16em]", light ? "text-white/70" : "text-fr-muted")}>
      <span aria-hidden className="size-2 rounded-[2px] bg-fr-mint" />
      {n && <span className={cn("tabular-nums", light ? "text-fr-mint" : "text-fr-mint-2")}>{n}</span>}
      {n && <span aria-hidden className={light ? "text-white/30" : "text-fr-line"}>/</span>}
      {children}
    </p>
  );
}

function SectionHead({ n, label, title, bar, intro, id, light }: { n?: string; label: string; title: string; bar?: string; intro?: string; id: string; light?: boolean }) {
  return (
    <div className="cm-reveal mb-12 grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16">
      <div>
        <Label n={n} light={light}>
          {label}
        </Label>
        <h2 id={id} className={cn("mt-5 text-[34px] font-bold leading-[1.08] tracking-[-0.03em] sm:text-[48px]", light ? "text-white" : "text-fr-ink")}>
          {title}
          {bar && (
            <>
              {" "}
              <span className="fr-bar">{bar}</span>
            </>
          )}
        </h2>
      </div>
      {intro && <p className={cn("text-[17px] leading-relaxed lg:pb-2", light ? "text-white/65" : "text-fr-muted")}>{intro}</p>}
    </div>
  );
}

function DoctorCard({ d, i, wide }: { d: PublicSiteDoctor; i: number; wide?: boolean }) {
  return (
    <li className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 2) * 120}ms` }}>
      <article className={cn("fr-card grid h-full overflow-hidden rounded-xl bg-white ring-1 ring-fr-line sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]", wide && "lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]")}>
        <div className="relative aspect-square overflow-hidden bg-fr-ice sm:aspect-auto sm:min-h-[300px]">
          {d.photo ? (
            <Image src={d.photo.url} alt={d.photo.alt} fill sizes="(min-width:1024px) 300px, (min-width:640px) 40vw, 92vw" className="object-cover object-top" />
          ) : (
            <span aria-hidden className="flex size-full items-center justify-center text-6xl font-bold text-fr-mint-2">
              {initials(d.name)}
            </span>
          )}
          <span className="absolute left-3 top-3 rounded bg-fr-ink/85 px-2 py-1 text-[11px] font-bold tabular-nums text-fr-mint backdrop-blur">{pad(i + 1)}</span>
        </div>
        <div className="flex flex-col p-6 sm:p-7">
          {d.role && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-fr-mint-2">{d.role}</p>}
          <h3 className={cn("text-2xl font-bold tracking-tight text-fr-ink", d.role && "mt-2")}>{d.name}</h3>
          {d.specialty && <p className="mt-1 font-semibold text-fr-muted">{d.specialty}</p>}
          {d.qualifications && <p className="mt-4 flex-1 border-t border-fr-line pt-4 text-sm leading-relaxed text-fr-muted">{d.qualifications}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-fr-mint-soft px-4 py-2.5">
              <BookDoctor name={d.name} className="!text-fr-ink hover:!text-fr-mint-2" />
            </span>
            {d.url && (
              <a
                href={d.url}
                {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
                className="inline-flex items-center gap-1 rounded-md px-4 py-2.5 text-sm font-bold text-fr-ink ring-1 ring-fr-line hover:ring-fr-ink"
              >
                Profile <ArrowUpRight aria-hidden className="size-4" />
              </a>
            )}
          </div>
        </div>
      </article>
    </li>
  );
}

export default function ClinicFrost({ site: s, seo }: SiteTemplateProps) {
  const typeName = s.category?.name ?? "Dental Clinic";
  const area = s.address.area.name;
  const city = s.address.city.name;
  const phone = s.phones[0];
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hello ${s.name}, I would like to book a visit.`)}` : undefined;
  const thisYear = new Date().getFullYear();
  const years = s.yearStarted && s.yearStarted < thisYear ? thisYear - s.yearStarted : undefined;
  const hasTimings = s.is24x7 || s.timings.some((t) => t.slots.length > 0);
  const hourLines =
    s.is24x7 || !hasTimings
      ? []
      : openDaysSummary(s.timings)
          .split(" | ")
          .map((line) => ({ days: line.split(" · ")[0]!, hours: line.split(" · ")[1] ?? "" }));
  const groups = serviceGroups(s);
  const slides = [...(s.coverPhoto ? [{ src: s.coverPhoto.url, alt: s.coverPhoto.alt }] : []), ...stockHero(STOCK.hero, s.designPhotos)].slice(0, 4);
  const aboutPhoto = pickAboutPhoto("about", s.designPhotos, s.gallery[0], STOCK.about!);
  const withPhotos = s.doctors.filter((d) => d.photo).slice(0, 3);
  const insurance = s.insurance && (s.insurance.cashless || s.insurance.providers.length > 0) ? s.insurance : undefined;

  // Sections are numbered in the order they appear (01 About, 02 Treatments…).
  let count = 0;
  const next = () => pad(++count);

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(s.hiddenSections);
  const nav: NavLink[] = visibleLinks(s.hiddenSections, [
    { label: "About", href: "#about" },
    ...(groups.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(s.procedures.length ? [{ label: "Guides", href: "#guides" }] : []),
    ...(s.doctors.length ? [{ label: s.doctors.length === 1 ? "Dentist" : "Dentists", href: "#doctors" }] : []),
    ...(hasTimings ? [{ label: "Timings", href: "#timings" }] : []),
    { label: "Contact", href: "#contact" },
    ...(s.cardUrl ? [{ label: "Visiting card", href: s.cardUrl }] : []),
  ]);
  const footerLinks: NavLink[] = visibleLinks(s.hiddenSections, [
    ...nav.filter((l) => l.href.startsWith("#")),
    ...(s.gallery.length ? [{ label: "Gallery", href: "#gallery" }] : []),
    ...(s.facilities.length || s.equipment.length ? [{ label: "Technology", href: "#facilities" }] : []),
  ]);
  const figures = [
    ...(years ? [{ value: years, suffix: "+", label: "Years" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Dentist" : "Dentists" }] : []),
    ...(s.services.length ? [{ value: s.services.length, suffix: "", label: "Treatments" }] : []),
  ];
  const steps = [
    { title: "Book", text: "Call, WhatsApp or send the form; the clinic confirms a time that suits you." },
    { title: "Examine", text: "A full examination of the teeth, gums and bite, with X-rays or photos only when needed." },
    { title: "Plan", text: "Your options explained on screen, with the number of visits and the cost of each step in writing." },
    { title: "Treat and review", text: "Treatment at a pace that suits you, then a reminder for your next check-up." },
  ];

  return (
    <div id="top" className="fr-theme overflow-x-clip bg-fr-frost font-sans text-fr-text">
      <RevealObserver rootId="top" />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative lg:grid lg:min-h-[min(860px,calc(100svh-108px))] lg:grid-cols-[minmax(0,46fr)_minmax(0,54fr)]">
          <div className="flex flex-col justify-center px-4 pb-10 pt-8 sm:px-6 sm:pt-12 lg:py-14 lg:pl-[max(1.5rem,calc((100vw-1320px)/2+1.5rem))] lg:pr-12 short:lg:py-8">
            <div className="cm-rise">
              <Label>
                {typeName} · {area}
                {s.yearStarted ? ` · Est. ${s.yearStarted}` : ""}
              </Label>
            </div>
            <div
              className="cm-rise mt-6 short:mt-4 [&_h1]:!font-sans [&_h1]:!text-[44px] [&_h1]:!font-bold [&_h1]:!leading-[1.02] [&_h1]:!tracking-[-0.04em] [&_h1]:!text-fr-ink sm:[&_h1]:!text-[60px] xl:[&_h1]:!text-[72px] short:[&_h1]:!text-[54px] [&_p]:!mt-4 [&_p]:!text-[13px] [&_p]:!font-bold [&_p]:!uppercase [&_p]:!tracking-[0.12em] [&_p]:!text-fr-muted [&_svg]:!text-fr-mint-2"
              style={{ ["--cm-delay" as string]: "100ms" }}
            >
              {seo.heading}
            </div>
            {s.tagline && (
              <p className="cm-rise mt-6 max-w-lg text-xl leading-snug text-fr-text/80 sm:text-[22px] short:mt-4" style={{ ["--cm-delay" as string]: "180ms" }}>
                {s.tagline}
              </p>
            )}
            <div id="hero-actions" className="cm-rise mt-8 grid max-w-md grid-cols-2 gap-3 sm:flex sm:max-w-none short:mt-6" style={{ ["--cm-delay" as string]: "260ms" }}>
              <a
                href="#appointment"
                className="col-span-2 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-md bg-fr-mint px-7 font-bold text-fr-ink transition hover:bg-fr-ink hover:text-fr-mint"
              >
                <CalendarCheck aria-hidden className="size-5" strokeWidth={2} /> Book a visit
              </a>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener"
                  className={cn(
                    "inline-flex min-h-[54px] items-center justify-center gap-2 rounded-md px-6 font-bold text-fr-ink ring-1 ring-fr-ink/25 transition hover:ring-fr-ink",
                    !phone && "col-span-2",
                  )}
                >
                  <MessageCircle aria-hidden className="size-5 text-fr-mint-2" strokeWidth={2} /> WhatsApp
                </a>
              )}
              {phone && (
                <a
                  href={`tel:+${phone}`}
                  className={cn("inline-flex min-h-[54px] items-center justify-center gap-2 rounded-md px-6 font-bold text-fr-ink ring-1 ring-fr-ink/25 sm:hidden", !wa && "col-span-2")}
                >
                  <Phone aria-hidden className="size-5 text-fr-mint-2" strokeWidth={2} /> Call
                </a>
              )}
            </div>
            {figures.length > 0 && (
              <dl className="cm-rise mt-10 grid max-w-lg grid-cols-3 border-t border-fr-line pt-6 short:mt-6 short:pt-4" style={{ ["--cm-delay" as string]: "340ms" }}>
                {figures.map((f, i) => (
                  <div key={f.label} className={cn(i > 0 && "border-l border-fr-line pl-5")}>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-fr-muted">{f.label}</dt>
                    <dd className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-fr-ink sm:text-4xl">
                      {f.value}
                      {f.suffix}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {/* Photos with the scan line, and the frosted status card. */}
          <div className="cm-rise relative px-4 pb-10 sm:px-6 lg:p-0" style={{ ["--cm-delay" as string]: "160ms" }}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-fr-ice lg:absolute lg:inset-0 lg:aspect-auto lg:rounded-none lg:rounded-bl-[28px]">
              <HeroFrames slides={slides} />
              <span aria-hidden className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
                <span className="fr-scan absolute inset-x-0 top-0 block h-[2px] bg-fr-mint shadow-[0_0_18px_4px_rgb(52_213_163/0.55)]" />
              </span>
            </div>
            <div className="relative z-10 mt-4 grid gap-px overflow-hidden rounded-xl bg-fr-line ring-1 ring-fr-line sm:grid-cols-[1.4fr_1fr_1fr] lg:absolute lg:bottom-8 lg:left-8 lg:right-8 lg:mt-0 lg:bg-white/40 lg:shadow-fr-lg lg:ring-white/60 lg:backdrop-blur-xl xl:right-auto xl:w-[660px]">
              <div className="bg-white p-4 lg:bg-white/80">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-fr-muted">
                  <Clock aria-hidden className="size-3.5 text-fr-mint-2" /> Hours
                </p>
                <p className="mt-1.5 text-[15px] font-bold leading-snug text-fr-ink">
                  {s.is24x7 ? "Open 24 hours, all 7 days" : hourLines[0] ? `${hourLines[0].days} · ${hourLines[0].hours}` : "Please call for timings"}
                </p>
                {hasTimings && (
                  <span className="mt-2 block [&>span]:!px-2.5 [&>span]:!py-1 [&>span]:!text-xs">
                    <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                  </span>
                )}
              </div>
              {shown("doctors") && s.doctors.length > 0 && (
                <a href="#doctors" className="group bg-white p-4 transition hover:bg-fr-frost lg:bg-white/80">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-fr-muted">
                    <Stethoscope aria-hidden className="size-3.5 text-fr-mint-2" /> {s.doctors.length === 1 ? "Dentist" : "Dentists"}
                  </p>
                  {withPhotos.length > 0 && (
                    <span className="mt-2 flex -space-x-2">
                      {withPhotos.map((d) => (
                        <Image key={d.name} src={d.photo!.url} alt="" width={34} height={34} className="size-[34px] rounded-md object-cover object-top ring-2 ring-white" />
                      ))}
                    </span>
                  )}
                  <p className="mt-1.5 text-[15px] font-bold leading-snug text-fr-ink">
                    {s.doctors.length === 1 ? s.doctors[0]!.name : `${s.doctors.length} dentists`} <ArrowRight aria-hidden className="inline size-4 text-fr-mint-2 transition group-hover:translate-x-0.5" />
                  </p>
                </a>
              )}
              <a href={s.directionsUrl} target="_blank" rel="noopener" className="group bg-white p-4 transition hover:bg-fr-frost lg:bg-white/80">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-fr-muted">
                  <MapPin aria-hidden className="size-3.5 text-fr-mint-2" /> Location
                </p>
                <p className="mt-1.5 text-[15px] font-bold leading-snug text-fr-ink">
                  {area}, {city} <ArrowUpRight aria-hidden className="inline size-4 text-fr-mint-2" />
                </p>
                {s.address.landmark && <p className="mt-1 line-clamp-2 text-xs text-fr-muted">{s.address.landmark}</p>}
              </a>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 border-t border-fr-line bg-white px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1260px] items-center gap-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20">
            <div className="min-w-0">
              <div className="cm-reveal">
                <Label n={next()}>About the clinic</Label>
                <h2 id="about-title" className="mt-5 text-[34px] font-bold leading-[1.08] tracking-[-0.03em] text-fr-ink sm:text-[48px]">
                  {s.yearStarted ? (
                    <>
                      Dentistry in {area}, <span className="fr-bar">since {s.yearStarted}</span>
                    </>
                  ) : (
                    <>
                      Welcome to <span className="fr-bar">{s.name}</span>
                    </>
                  )}
                </h2>
              </div>
              <div className="cm-reveal mt-8 space-y-4 text-[17px] leading-relaxed text-fr-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="text-xl font-semibold leading-relaxed text-fr-ink">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              <dl className="cm-reveal mt-9 grid gap-x-8 gap-y-3 border-t border-fr-line pt-6 text-sm sm:grid-cols-2" style={{ ["--cm-delay" as string]: "180ms" }}>
                {s.languages.length > 0 && (
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-fr-muted">Languages</dt>
                    <dd className="mt-1 font-semibold text-fr-ink">{s.languages.join(", ")}</dd>
                  </div>
                )}
                {s.registration?.number && (
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-fr-muted">Registration</dt>
                    <dd className="mt-1 inline-flex items-center gap-1.5 font-semibold text-fr-ink">
                      <BadgeCheck aria-hidden className="size-4 text-fr-mint-2" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
            <div className="cm-reveal cm-right relative mx-auto w-full max-w-[460px]">
              <span aria-hidden className="absolute -right-3 -top-3 h-full w-full rounded-xl border-2 border-fr-mint sm:-right-5 sm:-top-5" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-fr-ice shadow-fr-lg">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 460px, 90vw" className="object-cover" />
              </div>
              {s.logo ? (
                <span className="absolute -bottom-6 -left-4 flex size-28 items-center justify-center rounded-xl bg-white p-2 shadow-fr-lg sm:-left-8 sm:size-32">
                  <Image src={s.logo.url} alt={s.logo.alt} width={128} height={128} className="size-full rounded-lg object-cover" />
                </span>
              ) : (
                years && (
                  <span className="absolute -bottom-6 -left-4 flex size-28 flex-col items-center justify-center rounded-xl bg-fr-ink text-center text-white shadow-fr-lg sm:-left-8">
                    <span className="text-4xl font-bold tabular-nums text-fr-mint">
                      <CountUp value={years} suffix="+" />
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em]">years</span>
                  </span>
                )
              )}
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------------------ Treatments */}
        {shown("treatments") && groups.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1260px]">
              <SectionHead
                n={next()}
                id="treatments-title"
                label="Treatments"
                title="Everything for"
                bar="your teeth"
                intro={`Treatments at ${s.name}. Choose a group to narrow the list, or see them all.`}
              />
              <div className="cm-reveal">
                <TreatmentFilter groups={groups} />
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------ Treatment guides */}
        {shown("guides") && s.procedures.length > 0 && (
          <section id="guides" aria-labelledby="guides-title" className="scroll-mt-24 border-y border-fr-line bg-white px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1260px]">
              <SectionHead
                n={next()}
                id="guides-title"
                label="Treatment guides"
                title="Before you"
                bar="decide"
                intro="Guides written by the clinic: what each treatment involves, how many visits it takes and how to look after your teeth afterwards."
              />
              <GuideCarousel items={s.procedures} clinic={s.name} />
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1260px]">
              <SectionHead n={next()} id="doctors-title" label={s.doctors.length === 1 ? "Your dentist" : "Our dentists"} title="The people behind" bar="your care" />
              <ul className={cn("grid gap-6", s.doctors.length === 1 ? "mx-auto max-w-4xl" : "lg:grid-cols-2")}>
                {s.doctors.map((d, i) => (
                  <DoctorCard key={d.id ?? d.name} d={d} i={i} wide={s.doctors.length === 1} />
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ------------------------------------------ Technology and hygiene */}
        {shown("facilities") && ((s.facilities.length > 0 || s.equipment.length > 0)) && (
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 bg-fr-ink px-4 py-20 text-white sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1260px]">
              <SectionHead
                light
                n={next()}
                id="facilities-title"
                label="Technology and hygiene"
                title="Modern tools,"
                bar="clean hands"
                intro="The equipment the clinic works with, and how it keeps every instrument and surface clean."
              />
              <div className="cm-reveal relative mb-12 aspect-[16/7] overflow-hidden rounded-xl sm:aspect-[21/6]">
                <Image src={stockPhoto(STOCK.band!, "band", s.designPhotos).src} alt="" fill sizes="(min-width:1280px) 1260px, 100vw" className="object-cover object-[50%_40%]" />
              </div>
              <div className={cn("grid gap-12", s.facilities.length > 0 && s.equipment.length > 0 && "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16")}>
                {s.facilities.length > 0 && (
                  <ul className="divide-y divide-white/10 border-y border-white/10">
                    {s.facilities.map((f, i) => {
                      const Icon = facilityIcon(f.name);
                      return (
                        <li key={f.name} className="cm-reveal flex gap-4 py-5" style={{ ["--cm-delay" as string]: `${Math.min(i, 5) * 70}ms` }}>
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-fr-mint/15 text-fr-mint">
                            <Icon aria-hidden className="size-5" strokeWidth={1.8} />
                          </span>
                          <span>
                            <span className="block font-bold">{f.name}</span>
                            {f.description && <span className="mt-1 block text-[15px] leading-relaxed text-white/60">{f.description}</span>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {s.equipment.length > 0 && (
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-fr-mint">Equipment</p>
                    <ol className="mt-4 grid gap-3 sm:grid-cols-2">
                      {s.equipment.map((e, i) => (
                        <li
                          key={e.name}
                          className="cm-reveal flex items-center gap-4 rounded-lg bg-white/[0.05] px-4 py-4 ring-1 ring-white/10 transition hover:bg-white/10"
                          style={{ ["--cm-delay" as string]: `${Math.min(i, 7) * 50}ms` }}
                        >
                          <span className="text-sm font-bold tabular-nums text-fr-mint">{pad(i + 1)}</span>
                          <span className="font-semibold text-white/90">{e.name}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------------------------ First visit */}
        <section aria-labelledby="visit-title" className="px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1260px]">
            <SectionHead n={next()} id="visit-title" label="Your first visit" title="Four steps," bar="no surprises" intro="You know what is being done, why, and what it costs before any treatment starts." />
            <div className="cm-reveal relative">
              <div aria-hidden className="absolute inset-x-0 top-0 hidden h-[3px] rounded-full bg-fr-line lg:block">
                <span className="fr-fill block h-full rounded-full bg-fr-mint" />
              </div>
              <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                {steps.map((st, i) => (
                  <li key={st.title} className="cm-reveal relative lg:pt-10" style={{ ["--cm-delay" as string]: `${i * 140}ms` }}>
                    <span aria-hidden className="absolute -top-[6px] left-0 hidden size-[15px] rounded-full border-[3px] border-fr-frost bg-fr-mint lg:block" />
                    <span className="fr-outline block text-[64px] font-bold leading-none tracking-tight">{pad(i + 1)}</span>
                    <h3 className="mt-4 text-xl font-bold text-fr-ink">{st.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-fr-muted">{st.text}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="cm-reveal mt-14 flex flex-col items-start gap-4 rounded-xl bg-fr-ice p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <p className="max-w-2xl text-lg font-semibold leading-snug text-fr-ink">Due for a check-up? Most people need one every six months, along with a cleaning.</p>
              <a href="#appointment" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-md bg-fr-ink px-6 font-bold text-white transition hover:bg-fr-mint hover:text-fr-ink">
                Book a check-up <ArrowRight aria-hidden className="size-4" />
              </a>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- Timings */}
        {hasTimings && (
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 border-t border-fr-line bg-white px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto grid max-w-[1260px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div className="cm-reveal cm-left">
                <Label n={next()}>Timings</Label>
                <h2 id="timings-title" className="mt-5 text-[34px] font-bold leading-[1.08] tracking-[-0.03em] text-fr-ink sm:text-[48px]">
                  When we&apos;re <span className="fr-bar">open</span>
                </h2>
                <div className="mt-8">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </div>
                {s.appointmentNote && <p className="mt-6 border-l-[3px] border-fr-mint pl-5 text-[17px] font-semibold leading-relaxed text-fr-ink">{s.appointmentNote}</p>}
                <div className="mt-7 rounded-xl bg-fr-ink p-6 text-white">
                  <p className="flex items-center gap-2 font-bold">
                    <Siren aria-hidden className="size-5 text-fr-mint" /> Dental pain, swelling or a broken tooth?
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/65">Call the clinic and describe what happened; you will be told how soon you can be seen.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {phone && (
                      <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-fr-mint px-5 text-sm font-bold text-fr-ink transition hover:bg-white">
                        <Phone aria-hidden className="size-4" /> Call the clinic
                      </a>
                    )}
                    {s.emergencyPhone && (
                      <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-11 items-center gap-2 rounded-md px-5 text-sm font-bold text-white ring-1 ring-white/25 hover:bg-white/10">
                        Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <div className="cm-reveal cm-right rounded-xl bg-fr-frost p-3 ring-1 ring-fr-line sm:p-5">
                <div className="flex items-center justify-between border-b border-fr-line px-3 pb-4 pt-2">
                  <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-fr-ink">This week</p>
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-fr-muted">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center text-3xl font-bold text-fr-mint-2">Open 24 hours, all 7 days</p>
                ) : (
                  <div className="pt-2">
                    <WeekBoard timings={s.timings} />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------- Accreditations and insurance */}
        {(s.awards.length > 0 || insurance) && (
          <section aria-labelledby="trust-title" className="border-t border-fr-line px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1260px]">
              <SectionHead
                n={next()}
                id="trust-title"
                label={s.awards.length && insurance ? "Registration and insurance" : s.awards.length ? "Registration" : "Insurance"}
                title={s.awards.length ? "Registered and" : "Insurance and"}
                bar={s.awards.length ? "accredited" : "cashless care"}
              />
              {s.awards.length > 0 && (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {s.awards.map((a, i) => (
                    <li
                      key={`${a.title}-${i}`}
                      className="cm-reveal flex items-center gap-4 rounded-xl bg-white p-5 ring-1 ring-fr-line"
                      style={{ ["--cm-delay" as string]: `${i * 100}ms` }}
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-fr-mint-soft text-fr-mint-2">
                        <Award aria-hidden className="size-5" strokeWidth={1.7} />
                      </span>
                      <span>
                        <span className="block font-bold leading-snug text-fr-ink">{a.title}</span>
                        {(a.awardingBody || a.year) && <span className="mt-0.5 block text-sm text-fr-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {insurance && (
                <div className={cn("cm-reveal rounded-xl bg-white p-6 ring-1 ring-fr-line", s.awards.length > 0 && "mt-6")}>
                  {insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-md bg-fr-mint-soft px-3 py-1.5 font-bold text-fr-ink">
                      <ShieldCheck aria-hidden className="size-5 text-fr-mint-2" /> Cashless treatment available
                    </p>
                  )}
                  {insurance.providers.length > 0 && (
                    <>
                      <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-fr-muted">Insurers and TPAs</p>
                      <p className="mt-2 text-lg font-semibold leading-relaxed text-fr-ink">{insurance.providers.join("  ·  ")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-24 border-t border-fr-line bg-white px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1260px]">
              <SectionHead n={next()} id="gallery-title" label="Gallery" title="Inside the" bar="studio" />
              <div className="cm-reveal [&_button]:!rounded-xl">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1260px] gap-10 overflow-hidden rounded-2xl bg-fr-mint-soft p-5 ring-1 ring-fr-mint/30 sm:p-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-12 lg:p-14">
            <div className="cm-reveal cm-left px-2 pt-2 sm:px-0 sm:pt-0">
              <Label n={next()}>Appointments</Label>
              <h2 id="appointment-title" className="mt-5 text-[34px] font-bold leading-[1.08] tracking-[-0.03em] text-fr-ink sm:text-[44px]">
                Book a <span className="fr-bar">visit</span>
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-fr-text/75">Send a request and the clinic will call you back to confirm a time. For pain or anything urgent, please call.</p>
              <ul className="mt-8 divide-y divide-fr-mint/25 border-y border-fr-mint/25">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="flex min-h-14 items-center gap-3 font-bold text-fr-ink transition hover:text-fr-mint-2">
                      <Phone aria-hidden className="size-5 text-fr-mint-2" />
                      <span className="tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="flex min-h-14 items-center gap-3 font-bold text-fr-ink transition hover:text-fr-mint-2">
                      <MessageCircle aria-hidden className="size-5 text-fr-mint-2" /> WhatsApp the clinic
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="flex min-h-14 items-center gap-3 font-bold text-fr-ink transition hover:text-fr-mint-2">
                      <Mail aria-hidden className="size-5 shrink-0 text-fr-mint-2" />
                      <span className="min-w-0 break-all">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right rounded-xl bg-white p-5 shadow-fr-lg sm:p-9">
              <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-[1260px]">
            <SectionHead n={next()} id="contact-title" label="Location" title="Find the" bar="studio" />
            <div className="grid overflow-hidden rounded-xl bg-white ring-1 ring-fr-line lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 p-7 sm:p-10">
                <p className="text-2xl font-bold tracking-tight text-fr-ink">{s.name}</p>
                <address className="flex gap-3 not-italic text-fr-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-fr-mint-2" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-fr-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-fr-mint-2" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-fr-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-fr-mint-2" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-fr-ink px-5 text-sm font-bold text-white hover:bg-fr-mint hover:text-fr-ink">
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-md px-5 text-sm font-bold text-fr-ink ring-1 ring-fr-line hover:ring-fr-ink">
                      <Phone aria-hidden className="size-4" /> Call
                    </a>
                  )}
                </div>
              </div>
              <iframe
                title={`Map showing ${s.name}`}
                src={s.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[340px] w-full border-0 sm:h-[440px] lg:h-full lg:min-h-[440px]"
              />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Quick facts */}
        {shown("quick-facts") && (
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 border-t border-fr-line bg-white px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1260px]">
            <SectionHead n={next()} id="faq-title" label="Quick facts" title="Good to" bar="know" />
            <div className="cm-reveal [&_dd]:!text-fr-muted [&_dl>div]:!rounded-xl [&_dl>div]:!bg-fr-frost [&_dl>div]:!shadow-none [&_dl>div]:!ring-fr-line [&_dt]:!text-lg [&_dt]:!font-bold [&_dt]:!text-fr-ink">
              {seo.quickFacts}
            </div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="bg-fr-ink px-4 text-white sm:px-6">
        <div className="mx-auto max-w-[1260px]">
          <div className="flex flex-col gap-6 border-b border-white/10 py-14 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Label light>Dental care in {area}</Label>
              <p className="mt-4 max-w-2xl text-[32px] font-bold leading-tight tracking-[-0.03em] sm:text-[44px]">
                Ready for your <span className="text-fr-mint">check-up?</span>
              </p>
            </div>
            <a href="#appointment" className="inline-flex min-h-[54px] items-center gap-2 self-start rounded-md bg-fr-mint px-7 font-bold text-fr-ink transition hover:bg-white lg:self-auto">
              <CalendarCheck aria-hidden className="size-5" /> Book a visit
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={48} height={48} className="size-12 rounded-lg object-cover ring-1 ring-white/15" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-lg bg-fr-mint text-lg font-bold text-fr-ink">{initials(s.name)}</span>
                )}
                <span>
                  <span className="block text-lg font-bold leading-tight">{s.name}</span>
                  <span className="block text-sm text-white/55">
                    {typeName} · {area}, {city}
                  </span>
                </span>
              </div>
              {s.shortDescription && <p className="max-w-sm text-sm leading-relaxed text-white/60">{s.shortDescription}</p>}
              {Object.keys(s.links).length > 0 && (
                <ul className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(s.links).map(([key, href]) => (
                    <li key={key}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener me"
                        className="inline-flex items-center gap-1 rounded-md bg-white/[0.07] px-3 py-1.5 text-sm text-white/80 ring-1 ring-white/10 transition hover:bg-fr-mint hover:text-fr-ink"
                      >
                        {LINK_LABELS[key] ?? key}
                        <ArrowUpRight aria-hidden className="size-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <nav aria-label="Footer">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-fr-mint">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/70 transition hover:text-fr-mint">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/70 transition hover:text-fr-mint">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-fr-mint">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/75">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-fr-mint" />
                    <a href={`tel:+${p}`} className="hover:text-fr-mint">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-fr-mint" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-fr-mint">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-fr-mint" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-fr-mint">Clinic hours</p>
              {s.is24x7 ? (
                <p className="mt-4 text-sm text-white/75">Open 24 hours, all 7 days</p>
              ) : hourLines.length ? (
                <ul className="mt-4 space-y-2 text-sm text-white/75">
                  {hourLines.map((h) => (
                    <li key={h.days} className="flex gap-2">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-fr-mint" />
                      <span>
                        <span className="font-bold text-white">{h.days}</span> · {h.hours}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-white/75">Please call for timings.</p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {thisYear} {s.name}. Information provided by the clinic.
            </p>
            <p className="flex flex-wrap gap-x-4 gap-y-1">
              <span>
                Website by{" "}
                <a href={absUrl("/")} className="underline underline-offset-2 hover:text-white">
                  MediReach
                </a>
              </span>
              <a href={s.loginUrl ?? absUrl(`/doctor-login?s=${s.id}`)} rel="nofollow" className="underline underline-offset-2 hover:text-white">
                {s.kind === "hospital" ? "Hospital login" : "Clinic login"}
              </a>
            </p>
          </div>
        </div>
        <div aria-hidden className="h-20 sm:hidden" />
      </footer>

      <BackToTop raised={s.id.startsWith("demo-")} />

      <ShowAfter targetId="hero-actions">
        <nav
          aria-label="Contact"
          className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 rounded-lg bg-fr-ink/95 p-1.5 shadow-fr-lg backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-[150%] sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-1.5">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-md text-sm font-bold text-white">
                  <Phone aria-hidden className="size-4 text-fr-mint" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-center gap-1.5 rounded-md text-sm font-bold text-white">
                  <MessageCircle aria-hidden className="size-4 text-fr-mint" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 items-center justify-center gap-1.5 rounded-md bg-fr-mint text-sm font-bold text-fr-ink">
                <CalendarCheck aria-hidden className="size-4" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
