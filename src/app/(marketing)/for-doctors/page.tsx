import type { Metadata } from "next";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { AppointmentsShowcase } from "@/components/home/Appointments";
import { MotionRoot } from "@/components/home/MotionRoot";
import { MultiDoctorDiagram } from "@/components/home/Sections";
import { FloatingWhatsApp } from "@/components/marketing/FloatingWhatsApp";
import { HowItWorksSection, IncludedGrid, LeadPanel, PickDesignsSection, ProductHero } from "@/components/marketing/ProductPage";
import { Reveal } from "@/components/marketing/Reveal";
import { FaqList, SectionTitle } from "@/components/marketing/Sections";
import { FAQ, FOR_DOCTORS } from "@/content/marketing";
import { heroSlides, kindOrder } from "@/lib/home-gallery";
import { getPublicSiteData, rupees, whatsappHref } from "@/lib/public/site-data";
import { absUrl } from "@/lib/site";

export const revalidate = 86400; // settings/design changes clear it at once (cache tags); a short timer only re-renders for bots

export const metadata: Metadata = {
  title: { absolute: "Doctor websites in India: your own portfolio site – MediReach" },
  description:
    "A personal website for doctors anywhere in India: qualifications, registration, clinics, timings and directions, with a digital visiting card. NMC-guideline friendly.",
  alternates: { canonical: absUrl("/for-doctors") },
};

const DOCTOR_FAQ = /order and pay|NMC|appointment|every year|own domain|change timings|visiting card|owns my content/i;

export default async function ForDoctorsPage() {
  const site = await getPublicSiteData();
  const p = site.prices;
  const wa = whatsappHref(site.whatsappNumber, FOR_DOCTORS.whatsapp);

  return (
    <MotionRoot>
      <main>
        <ProductHero
          eyebrow={FOR_DOCTORS.eyebrow}
          title={FOR_DOCTORS.title}
          text={FOR_DOCTORS.text}
          price={FOR_DOCTORS.price.replace("{setup}", rupees(p.doctorSetup)).replace("{renewal}", rupees(p.renewalDoctor))}
          waHref={wa}
          waPlacement="for_doctors_hero"
          formHref="/get-started/doctor"
          primaryCta={FOR_DOCTORS.primaryCta}
          secondary={{ href: "#designs", label: FOR_DOCTORS.secondaryCta }}
          visual={<HeroShowcase slides={heroSlides(kindOrder("doctor"), "design")} />}
        />

        <IncludedGrid title={FOR_DOCTORS.includedTitle} items={FOR_DOCTORS.included} />

        <PickDesignsSection kind="doctor" waNumber={site.whatsappNumber} />

        <AppointmentsShowcase kind="doctor" />

        <Reveal as="section" aria-labelledby="linked-title" className="bg-sage px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-content items-center gap-12 lg:grid-cols-2">
            <div className="space-y-5">
              <SectionTitle id="linked-title">{FOR_DOCTORS.linkedTitle}</SectionTitle>
              <p className="text-lg text-body/85">{FOR_DOCTORS.linkedText.replace("{addon}", rupees(p.doctorAddon))}</p>
            </div>
            <div data-reveal-item>
              <MultiDoctorDiagram />
            </div>
          </div>
        </Reveal>

        <HowItWorksSection formHref="/get-started/doctor" waHref={wa} waPlacement="for_doctors_how" />

        <Reveal as="section" aria-labelledby="faq-title" className="bg-surface px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto max-w-3xl">
            <SectionTitle id="faq-title" className="mb-8 text-center">
              {FOR_DOCTORS.faqTitle}
            </SectionTitle>
            <FaqList items={FAQ.items.filter((f) => DOCTOR_FAQ.test(f.q))} />
          </div>
        </Reveal>

        <LeadPanel title={FOR_DOCTORS.formTitle} source="doctors" />
        <FloatingWhatsApp href={wa} watchId="hero-cta" />
      </main>
    </MotionRoot>
  );
}
