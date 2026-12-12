import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, IdCard, ShieldCheck, Smartphone } from "lucide-react";
import { FloatingWhatsApp } from "@/components/marketing/FloatingWhatsApp";
import { LeadForm } from "@/components/marketing/LeadForm";
import { HowItWorksCta, HowItWorksSteps } from "@/components/marketing/ProductPage";
import { Reveal } from "@/components/marketing/Reveal";
import { Eyebrow, FaqList, PricingCards, SectionTitle } from "@/components/marketing/Sections";
import { WhatsAppIcon, WhatsAppLink } from "@/components/marketing/WhatsAppLink";
import { AppointmentsShowcase } from "@/components/home/Appointments";
import { CardSpotlight } from "@/components/home/CardSpotlight";
import { DesignGallery } from "@/components/home/DesignGallery";
import { DrawUnderline } from "@/components/home/Draw";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { AudienceCards, DashboardBlock, FactsStrip, FeatureShowcase } from "@/components/home/HomeBlocks";
import { MotionRoot } from "@/components/home/MotionRoot";
import { SearchDemo } from "@/components/home/SearchDemo";
import { CardBack, CardFront } from "@/components/home/Sections";
import { DigitalCard } from "@/components/cards/DigitalCard";
import { BRAND, CARD_SPOTLIGHT, FAQ, FINAL_CTA, FOUND, HOME, HOW_IT_WORKS, NMC, PRICING, WHATSAPP_TEXT, type Audience } from "@/content/marketing";
import { SAMPLE_PUBLIC_DOCTORS } from "@/fixtures/sample-public";
import { designScreens } from "@/lib/design-screens";
import { comingSoonClinicTypes, comingSoonDoctorCategories, galleryGroups, heroSlides, homeGallery, type GalleryDesign } from "@/lib/home-gallery";
import { getPublicSiteData, rupees, whatsappHref } from "@/lib/public/site-data";
import { absUrl, PRODUCTION_HOSTNAME } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { homeJsonLd } from "@/lib/seo/home";
import { CARD_SIZE } from "@/templates/types";

/**
 * Homepage (redesigned 2026-12): real screenshots of the demo websites
 * (lib/design-screens.ts, `npm run screens`) in the hero, the audience cards,
 * the design gallery, the phone features and the dashboard; the appointment
 * app band (demo queue screenshots, components/home/Appointments.tsx); then the visiting
 * card, how it works, NMC, pricing, FAQ and the call-back form.
 * Static (ISR), with prices and contact numbers from the database.
 *
 * Motion: the H1 renders at once (LCP); the hero devices fade in and change
 * design every few seconds; sections reveal on scroll; gallery screenshots
 * scroll on hover. Everything respects prefers-reduced-motion.
 */

export const revalidate = 600;

/** What Google shows for the homepage: the words doctors search for ("website for doctors", "clinic website"), India-wide. */
const HOME_TITLE = "Websites for Doctors, Clinics & Hospitals in India – MediReach";
const HOME_DESCRIPTION =
  "Websites for doctors, clinics and small hospitals across India, with a digital visiting card in every plan. Fill one online form; ready in 24–48 hours once your details are complete.";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: absUrl("/") },
  openGraph: {
    type: "website",
    url: absUrl("/"),
    title: HOME_TITLE,
    description: `${BRAND.tagline.join(" ")} ${BRAND.line}`,
  },
  twitter: { card: "summary_large_image", title: HOME_TITLE, description: HOME_DESCRIPTION },
};

const section = "px-4 py-20 sm:px-6 lg:py-28";
/** Hero slides, in order: a mix of doctor, clinic and hospital designs. */
const HERO_ORDER: [Audience, string][] = [
  ["doctor", "t2"],
  ["clinic", "fresh-wellness"],
  ["hospital", "prime-care"],
  ["doctor", "classic"],
  ["clinic", "emerald-care"],
  ["doctor", "t5"],
  ["hospital", "serene-care"],
];
const TRUST_ICONS = [ShieldCheck, IdCard, Smartphone];

export default async function HomePage() {
  const site = await getPublicSiteData();
  const wa = whatsappHref(site.whatsappNumber, WHATSAPP_TEXT.default);
  const p = site.prices;
  const H = HOME.hero;

  const gallery = homeGallery();
  const live = (k: Audience) => gallery[k].filter((d) => d.screens);
  const find = (k: Audience, v: string): GalleryDesign | undefined => live(k).find((d) => d.value === v);

  const slides = heroSlides(HERO_ORDER);
  const firstShot = (k: Audience) => live(k)[0]?.screens?.desktop;
  const phones = [find("doctor", "t2")?.screens?.phone, find("clinic", "bright-care")?.screens?.phone].filter((x): x is string => !!x);

  const lowest = rupees(Math.min(p.doctorSetup, p.clinicSetup, p.hospitalSetup));
  const facts = { designs: live("doctor").length + live("clinic").length + live("hospital").length, card: 1, monthly: 0 };

  const finalLead = FINAL_CTA.title.split(FINAL_CTA.titleAccent);
  const gp = SAMPLE_PUBLIC_DOCTORS.gp;
  // Visiting card previews: the sample doctor's own subdomain on the live domain (never a dev URL).
  const cardDoctor = { ...gp, shareUrl: `https://draditisample.${PRODUCTION_HOSTNAME}` };

  return (
    <MotionRoot>
      <JsonLd data={homeJsonLd(p)} />
      <main className="overflow-x-clip">
        {/* Hero — pulled up under the transparent sticky header. */}
        <section aria-labelledby="hero-title" className="mr-home-hero relative -mt-16 px-4 pb-20 pt-24 sm:px-6 lg:flex lg:min-h-[min(100svh,860px)] lg:items-center lg:pb-14 lg:pt-20 short:pb-10 short:pt-[72px]">
          <div aria-hidden className="mr-home-grid pointer-events-none absolute inset-0" />
          <span id="doctor" className="absolute top-0" />
          <span id="clinic" className="absolute top-0" />
          <span id="hospital" className="absolute top-0" />
          <div className="relative mx-auto grid w-full max-w-content items-center gap-12 lg:grid-cols-[1fr_1.08fr] lg:gap-12">
            <div>
              {/* Announcement pill: the appointment app section further down. */}
              <Link
                href="#appointments"
                className="mr-enter group inline-flex max-w-full items-center gap-2 rounded-full bg-white/80 py-1 pl-1 pr-3 text-[13px] font-semibold text-ink shadow-soft ring-1 ring-lagoon/15 backdrop-blur transition hover:ring-marigold/50"
              >
                <span className="relative inline-flex shrink-0 items-center gap-1.5 rounded-full bg-marigold px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                  <span className="relative flex size-1.5">
                    <span className="mr-ping absolute inset-0 rounded-full bg-white" />
                    <span className="relative size-1.5 rounded-full bg-white" />
                  </span>
                  {H.badgeNew}
                </span>
                <span className="truncate">{H.badgeLink}</span>
                <ArrowRight aria-hidden className="size-3.5 shrink-0 text-lagoon transition-transform group-hover:translate-x-0.5" />
              </Link>
              <h1 id="hero-title" className="mt-5 font-display text-[38px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[46px] lg:text-[42px] xl:text-[46px] short:mt-4 short:text-[38px]">
                {BRAND.tagline.map((line, i) => (
                  <span key={line} className={i === BRAND.tagline.length - 1 ? "mr-text-gradient block pb-[0.14em]" : "block"}>
                    {line}
                  </span>
                ))}
                {/* Part of the H1 for search engines ("doctors, clinics and hospitals"); looks like the paragraph under it. */}
                <span className="mr-enter mt-4 block max-w-xl font-sans text-lg font-semibold leading-snug tracking-normal text-ink lg:text-[19px] short:mt-3 short:text-lg" style={{ ["--d" as string]: "60ms" }}>
                  {BRAND.line}
                </span>
              </h1>
              <p className="mr-enter mt-3 max-w-xl leading-relaxed text-body/85 lg:text-[17px]" style={{ ["--d" as string]: "100ms" }}>
                {H.sub}
              </p>
              <div id="hero-cta" className="mr-enter mt-6 flex flex-col gap-3 sm:flex-row sm:items-center short:mt-5" style={{ ["--d" as string]: "160ms" }}>
                <Link
                  href="/get-started"
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-marigold px-6 text-base font-semibold text-white shadow-[0_12px_28px_-10px_rgb(242_153_74/0.8)] transition hover:bg-marigold-700 active:scale-[.98]"
                >
                  {H.primary}
                  <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="#designs"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-base font-semibold text-ink shadow-soft ring-1 ring-ink/10 transition hover:ring-lagoon/40"
                >
                  {H.secondary}
                </Link>
              </div>
              <p className="mr-enter mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-body/80" style={{ ["--d" as string]: "200ms" }}>
                <span className="font-semibold text-ink">{H.price.replace("{price}", lowest)}</span>
                <span aria-hidden className="text-ink/30">·</span>
                <WhatsAppLink href={wa} placement="hero" className="inline-flex min-h-10 items-center gap-1.5 font-semibold text-lagoon underline-offset-4 hover:underline">
                  <WhatsAppIcon className="size-4 text-[#1f8f4e]" /> {H.whatsapp}
                </WhatsAppLink>
              </p>
              <ul className="mr-enter mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-ink/10 pt-4 short:mt-3 short:pt-3" style={{ ["--d" as string]: "260ms" }}>
                {H.trust.map((t, i) => {
                  const Icon = TRUST_ICONS[i] ?? Check;
                  return (
                    <li key={t} className="flex items-center gap-2 text-sm text-body">
                      <Icon aria-hidden className="size-4 text-lagoon" strokeWidth={2} />
                      {t}
                    </li>
                  );
                })}
              </ul>
            </div>
            {slides.length > 0 && <HeroShowcase slides={slides} />}
          </div>
        </section>

        <Reveal>
          <FactsStrip values={facts} />
        </Reveal>

        {/* Who it's for */}
        <Reveal as="section" aria-labelledby="audience-title" className={section}>
          <div className="mx-auto max-w-content">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <Eyebrow>{HOME.audiences.eyebrow}</Eyebrow>
              <SectionTitle id="audience-title">{HOME.audiences.title}</SectionTitle>
            </div>
            <AudienceCards shots={{ doctor: firstShot("doctor"), clinic: firstShot("clinic"), hospital: firstShot("hospital") }} />
          </div>
        </Reveal>

        {/* Live demo websites */}
        <section aria-labelledby="designs-title" className="relative overflow-hidden bg-mint px-4 py-20 sm:px-6 lg:py-28">
          <div aria-hidden className="mr-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(60%_50%_at_50%_30%,black,transparent)]" />
          <div id="designs" className="relative mx-auto max-w-content scroll-mt-20">
            <Reveal className="mx-auto mb-10 max-w-2xl text-center">
              <Eyebrow>{HOME.gallery.eyebrow}</Eyebrow>
              <SectionTitle id="designs-title">{HOME.gallery.title}</SectionTitle>
              <p className="mt-4 text-lg text-body/85">{HOME.gallery.text}</p>
            </Reveal>
            <DesignGallery designs={gallery} groups={galleryGroups()} soon={comingSoonClinicTypes()} doctorSoon={comingSoonDoctorCategories()} helpHref={whatsappHref(site.whatsappNumber, HOME.gallery.help.whatsappText)} />
          </div>
        </section>

        {/* Features around two phones */}
        {phones.length === 2 && (
          <Reveal as="section" aria-labelledby="features-title" className={section}>
            <div className="mx-auto max-w-content">
              <div className="mx-auto mb-14 max-w-2xl text-center">
                <Eyebrow>{HOME.features.eyebrow}</Eyebrow>
                <SectionTitle id="features-title">{HOME.features.title}</SectionTitle>
                <p className="mt-4 text-lg text-body/85">{HOME.features.text}</p>
              </div>
              <FeatureShowcase phones={[phones[0]!, phones[1]!]} />
            </div>
          </Reveal>
        )}

        {/* Appointment app (highlighted: dark band) */}
        <AppointmentsShowcase />

        {/* Get found on Google */}
        <Reveal as="section" aria-labelledby="found-title" className={`${section} bg-surface`}>
          <div className="mx-auto grid max-w-content items-center gap-12 lg:grid-cols-2">
            <div>
              <SectionTitle id="found-title">
                <span data-reveal-item className="block">
                  {FOUND.title}
                </span>
              </SectionTitle>
              <ol className="mt-8 space-y-5">
                {FOUND.points.map((pt, i) => (
                  <li key={pt.title} data-reveal-item className="flex gap-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink font-display text-lg font-semibold text-marigold">{i + 1}</span>
                    <span>
                      <span className="block text-lg font-semibold text-ink">{pt.title}</span>
                      <span className="text-body/85">{pt.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p data-reveal-item className="mt-8 text-sm text-muted-foreground">
                {FOUND.note}
              </p>
            </div>
            <div data-reveal-item className="flex justify-center lg:justify-end">
              <SearchDemo />
            </div>
          </div>
        </Reveal>

        {/* Dashboard */}
        <Reveal as="section" aria-labelledby="dashboard-title" className={`${section} bg-gradient-to-b from-mist to-white`}>
          <div className="mx-auto max-w-content">
            <DashboardBlock shot={designScreens("dashboard", "doctor")?.desktop} />
          </div>
        </Reveal>

        {/* Digital visiting card */}
        <Reveal as="section" aria-labelledby="card-title" className="bg-surface px-4 py-16 sm:px-6 lg:py-24">
          <div id="visiting-card" className="mx-auto grid max-w-content scroll-mt-20 items-center gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
            <div data-reveal-item className="relative order-2 mx-auto w-full max-w-[340px] lg:order-1">
              <div aria-hidden className="absolute -inset-x-8 inset-y-10 -z-10 rounded-[48px] bg-[radial-gradient(circle_at_50%_40%,var(--sage),var(--mint)_60%,transparent_75%)]" />
              <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-marigold px-3 py-1 text-xs font-semibold text-white shadow-soft">
                {CARD_SPOTLIGHT.digitalLabel}
              </span>
              <div inert aria-hidden className="select-none">
                <DigitalCard doctor={cardDoctor} websiteUrl={cardDoctor.shareUrl} nameAs="p" priority={false} compact className="max-w-none" />
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <Eyebrow>{CARD_SPOTLIGHT.eyebrow}</Eyebrow>
              <SectionTitle id="card-title">{CARD_SPOTLIGHT.title}</SectionTitle>
              <ul className="mt-7 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {CARD_SPOTLIGHT.points.map((pt) => (
                  <li key={pt} data-reveal-item className="flex gap-3 text-body">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-ink">
                      <Check className="size-3.5 text-marigold" strokeWidth={3} />
                    </span>
                    {pt}
                  </li>
                ))}
              </ul>
              <div data-reveal-item className="mt-8 max-w-[440px]">
                <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-lagoon">{CARD_SPOTLIGHT.printLabel}</p>
                <CardSpotlight
                  ratio={CARD_SIZE.print.width / CARD_SIZE.print.height}
                  front={<CardFront doctor={cardDoctor} fallbackScale={0.44} />}
                  back={<CardBack doctor={cardDoctor} />}
                />
                <p className="mt-3 text-center text-xs text-muted-foreground">{CARD_SPOTLIGHT.flipHint}</p>
              </div>
              <Link
                href="/visiting-cards"
                data-reveal-item
                className="group mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-ink px-6 font-semibold text-paper transition-colors hover:bg-ink-700 active:scale-[.98]"
              >
                {CARD_SPOTLIGHT.allStyles}
                <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
              </Link>
            </div>
          </div>
        </Reveal>

        {/* How it works */}
        <Reveal as="section" aria-labelledby="how-title" className={`${section} bg-mint`}>
          <div id="how-it-works" className="mx-auto max-w-content scroll-mt-20">
            <SectionTitle id="how-title" className="text-center">
              {HOW_IT_WORKS.title}
            </SectionTitle>
            <p className="mx-auto mt-3 max-w-xl text-center text-lg text-body/85">{HOW_IT_WORKS.sub}</p>
            <HowItWorksSteps cards />
            <HowItWorksCta waHref={wa} waPlacement="how_it_works" />
          </div>
        </Reveal>

        {/* Built for the NMC rules */}
        <section aria-labelledby="nmc-title" className={`${section} mr-ink-bg text-paper`}>
          <Reveal className="mx-auto max-w-content">
            <span data-reveal-item className="flex size-14 items-center justify-center rounded-2xl bg-marigold/15 ring-1 ring-marigold/40">
              <ShieldCheck className="size-8 text-marigold" strokeWidth={1.5} />
            </span>
            <SectionTitle id="nmc-title" light className="mt-5 max-w-3xl">
              {NMC.title}
            </SectionTitle>
            <ul className="mt-10 grid gap-5 md:grid-cols-3">
              {NMC.points.map((pt) => (
                <li key={pt.title} data-reveal-item className="rounded-2xl border border-paper/15 bg-paper/[.04] p-6 transition-colors hover:bg-paper/[.07]">
                  <h3 className="flex items-start gap-2.5 text-lg font-semibold">
                    <span aria-hidden className="mt-2.5 size-2 shrink-0 rounded-full bg-marigold" />
                    {pt.title}
                  </h3>
                  <p className="mt-2 text-paper/75">{pt.text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-10 text-sm text-paper/65">{NMC.note}</p>
          </Reveal>
        </section>

        {/* Pricing */}
        <Reveal as="section" aria-labelledby="pricing-title" className={`${section} mr-pricing-bg relative overflow-hidden`}>
          <div aria-hidden className="mr-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(60%_50%_at_50%_55%,black,transparent)]" />
          <div id="pricing" className="relative mx-auto max-w-content scroll-mt-20">
            <div className="mb-12 text-center">
              <SectionTitle id="pricing-title">{PRICING.title}</SectionTitle>
              <p className="mx-auto mt-3 max-w-xl text-lg text-body/80">{PRICING.sub}</p>
            </div>
            <PricingCards site={site} />
          </div>
        </Reveal>

        {/* FAQ */}
        <Reveal as="section" aria-labelledby="faq-title" className={`${section} bg-surface`}>
          <div className="mx-auto max-w-3xl">
            <SectionTitle id="faq-title" className="mb-8 text-center">
              {FAQ.title}
            </SectionTitle>
            <FaqList />
          </div>
        </Reveal>

        {/* Final call to action */}
        <Reveal as="section" aria-labelledby="final-title" className={section}>
          <div className="mr-ink-bg relative mx-auto grid max-w-content items-center gap-10 overflow-hidden rounded-3xl px-6 py-12 text-paper shadow-lift sm:px-12 lg:grid-cols-[1.1fr_1fr] lg:py-16">
            <div aria-hidden className="mr-spin-slow pointer-events-none absolute -left-24 -top-24 size-72 rounded-full border border-dashed border-white/15" />
            <div className="relative text-center lg:text-left">
              <h2 id="final-title" className="font-display text-[34px] font-semibold leading-[1.15] tracking-[-0.015em] lg:text-5xl">
                {finalLead[0]}
                <DrawUnderline>{FINAL_CTA.titleAccent}</DrawUnderline>
                {finalLead[1]}
              </h2>
              <p className="mt-5 text-lg text-paper/80">{HOME.finalSub}</p>
              <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row lg:items-center">
                <Link
                  href="/get-started"
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-marigold px-6 font-semibold text-white transition-colors hover:bg-marigold-700 active:scale-[.98]"
                >
                  {H.primary}
                  <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <WhatsAppLink
                  href={wa}
                  placement="final_cta"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] border border-paper/25 px-6 font-semibold text-paper transition-colors hover:bg-paper/10 active:scale-[.98]"
                >
                  <WhatsAppIcon className="size-5" /> {FINAL_CTA.whatsapp}
                </WhatsAppLink>
              </div>
              {site.contactPhone && (
                <a href={`tel:+${site.contactPhone}`} className="mt-4 inline-block text-paper/80 underline-offset-4 hover:underline">
                  {FINAL_CTA.call}
                </a>
              )}
            </div>
            <div className="relative rounded-2xl bg-surface p-6 text-left text-body shadow-lift">
              <LeadForm source="homepage_form" compact title={<p className="mb-4 font-semibold text-ink">{FINAL_CTA.formTitle}</p>} />
            </div>
          </div>
        </Reveal>

        <FloatingWhatsApp href={wa} watchId="hero-cta" />
      </main>
    </MotionRoot>
  );
}
