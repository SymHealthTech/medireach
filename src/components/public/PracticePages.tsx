import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight, Globe, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { ClinicHours } from "@/components/public/ClinicHours";
import { DoctorAvatar } from "@/components/public/DoctorAvatar";
import { ChipList, listingCard, ListingSection } from "@/components/public/ListingParts";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { formatPhone } from "@/lib/phone";
import { siteDoctorIntro, siteDoctorJsonLd } from "@/lib/seo/establishment";
import { withDoctorPages, type DoctorClinicPage, type SiteDoctorPage } from "@/lib/seo/pages";
import { clinicPageIntro, clinicPageJsonLd } from "@/lib/seo/profile";
import type { PublicDoctor, PublicEstablishment } from "@/templates/types";
import { getTheme, themeCssVars } from "@/themes/specialty";

/**
 * Pages of a website for a name with no website of its own (lib/seo/pages.ts):
 * a doctor on their clinic's or hospital's website, and a clinic on its
 * doctor's website. One plain layout for every design, in the site's colours.
 * Facts only, no ratings or reviews, ever (NMC).
 */

const btn = "inline-flex min-h-11 items-center gap-2 rounded-[10px] px-4 text-sm font-semibold transition";
const solid = `${btn} bg-[var(--theme-primary)] text-white hover:opacity-90`;
const outline = `${btn} border border-line bg-surface text-ink hover:border-ink/40`;

function Shell({ home, name, logo, address, style, children }: { home: string; name: string; logo?: ReactNode; address?: string; style: CSSProperties; children: ReactNode }) {
  return (
    <div style={style} className="flex min-h-dvh flex-col bg-paper">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-16 max-w-content items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <a href={home} className="flex min-w-0 items-center gap-3 font-display text-lg font-semibold leading-tight text-[var(--theme-primary)]">
            {logo}
            <span className="min-w-0">{name}</span>
          </a>
          <a href={home} className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-ink hover:underline">
            Website <ArrowUpRight aria-hidden className="size-4" />
          </a>
        </div>
      </header>
      <main className="mx-auto w-full max-w-content flex-1 space-y-8 px-4 pb-14 pt-4 sm:px-6 sm:pt-6">{children}</main>
      <footer className="bg-[var(--theme-primary)] text-white">
        <div className="mx-auto max-w-content space-y-1 px-4 py-8 text-sm sm:px-6">
          <a href={home} className="font-semibold hover:underline">
            {name}
          </a>
          {address && <p className="text-white/80">{address}</p>}
        </div>
      </footer>
    </div>
  );
}

function ContactButtons({ phone, whatsapp, directionsUrl }: { phone?: string; whatsapp?: string; directionsUrl: string }) {
  return (
    <div className="flex flex-wrap gap-2 pt-3">
      {phone && (
        <a href={`tel:+${phone}`} className={solid}>
          <Phone aria-hidden className="size-4" strokeWidth={1.9} /> {formatPhone(phone)}
        </a>
      )}
      {whatsapp && (
        <a href={`https://wa.me/${whatsapp}`} className={outline} rel="nofollow">
          <MessageCircle aria-hidden className="size-4" strokeWidth={1.9} /> WhatsApp
        </a>
      )}
      <a href={directionsUrl} className={outline} rel="nofollow">
        <Navigation aria-hidden className="size-4" strokeWidth={1.9} /> Directions
      </a>
    </div>
  );
}

function MapFrame({ src, title }: { src?: string; title: string }) {
  return src ? <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full rounded-2xl border border-line" /> : null;
}

function Place({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-1.5 font-semibold text-[var(--theme-primary)]">
      <MapPin aria-hidden className="size-4 shrink-0" strokeWidth={1.75} />
      {children}
    </p>
  );
}

const h1 = "font-display text-[30px] font-semibold leading-[1.15] text-ink sm:text-4xl";

/** shreeskin.medireach.co.in/doctors/dr-neha-joshi */
export function DoctorAtSitePage({ site, page }: { site: PublicEstablishment; page: SiteDoctorPage }) {
  const s = withDoctorPages(site);
  const d = page.doctor;
  const { area, city } = s.address;
  const others = s.doctors.filter((x) => x.name !== d.name);
  const departments = s.departments.filter((dep) => dep.doctors.some((x) => x.name === d.name)).map((dep) => dep.name);
  const services = [...new Set(s.services.map((x) => x.name))].slice(0, 24);
  return (
    <Shell
      home={s.websiteUrl}
      name={s.name}
      logo={s.logo && <Image src={s.logo.url} alt="" width={44} height={44} className="size-11 shrink-0 rounded-lg object-contain" />}
      address={s.address.fullAddress}
      style={themeCssVars(getTheme(s.themeKey, s.kind)) as CSSProperties}
    >
      <JsonLd data={siteDoctorJsonLd(site, page)} />
      <Breadcrumbs crumbs={[{ name: s.name, url: s.websiteUrl }, { name: d.name, url: page.url }]} />

      <header className={`${listingCard} flex flex-col gap-5 sm:flex-row sm:items-center`}>
        <DoctorAvatar name={d.name} photo={d.photo} size={128} sizes="128px" priority />
        <div className="min-w-0 flex-1 space-y-1.5">
          <h1 className={h1}>{d.name}</h1>
          {d.qualifications && <p className="text-body">{d.qualifications}</p>}
          <Place>{[d.specialty, `${area.name}, ${city.name}`].filter(Boolean).join(" · ")}</Place>
          <ContactButtons phone={s.phones[0]} whatsapp={s.whatsapp} directionsUrl={s.directionsUrl} />
        </div>
      </header>

      <ListingSection title={`About ${d.name}`}>
        <div className="max-w-3xl space-y-3 text-body">
          <p>{siteDoctorIntro(s, d)}</p>
          {(d.role || departments.length > 0) && <p>{[d.role, departments.length ? `Department: ${departments.join(", ")}` : ""].filter(Boolean).join(". ")}.</p>}
          {d.external && d.url && (
            <a href={d.url} target="_blank" rel="noopener nofollow" className={outline}>
              <Globe aria-hidden className="size-4" strokeWidth={1.9} /> Full profile
            </a>
          )}
        </div>
      </ListingSection>

      <ListingSection title={`${s.name}: timings and address`}>
        <div className={`${listingCard} grid gap-5 md:grid-cols-2`}>
          <div className="space-y-1">
            <p className="text-body">{s.address.fullAddress}</p>
            {s.address.landmark && <p className="text-sm text-muted-foreground">Landmark: {s.address.landmark}</p>}
          </div>
          <div className="space-y-2">
            {s.is24x7 ? <p className="font-semibold text-leaf-text">Open 24 hours, all 7 days</p> : <ClinicHours timings={s.timings} expandable={false} />}
            <p className="text-sm text-muted-foreground">
              These are the {s.kind}&apos;s timings. Please call to check when {d.name} is available.
            </p>
          </div>
        </div>
        <MapFrame src={s.mapEmbedUrl} title={`Map of ${s.name}, ${area.name}, ${city.name}`} />
      </ListingSection>

      {services.length > 0 && (
        <ListingSection title={`Services at ${s.name}`}>
          <ChipList items={services} />
        </ListingSection>
      )}

      {others.length > 0 && (
        <ListingSection title={`Other doctors at ${s.name}`}>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((x) => (
              <li key={x.id ?? x.name} className={listingCard}>
                {x.url ? (
                  <a href={x.url} {...(x.external ? { rel: "noopener nofollow", target: "_blank" } : {})} className="font-display text-lg font-semibold text-ink hover:underline">
                    {x.name}
                  </a>
                ) : (
                  <p className="font-display text-lg font-semibold text-ink">{x.name}</p>
                )}
                {x.specialty && <p className="text-sm text-body">{x.specialty}</p>}
              </li>
            ))}
          </ul>
        </ListingSection>
      )}
    </Shell>
  );
}

/** amit.medireach.co.in/clinics/shah-clinic */
export function ClinicOfDoctorPage({ doctor: d, page }: { doctor: PublicDoctor; page: DoctorClinicPage }) {
  const c = page.clinic;
  const own = c.type === "own_clinic";
  const phone = c.phone ?? d.phone;
  const treats = [...new Set([...d.services.map((x) => x.name), ...d.conditionsTreated])].slice(0, 24);
  return (
    <Shell home={d.websiteUrl} name={d.fullName} address={c.fullAddress} style={{ "--theme-primary": "#0a3f3f" } as CSSProperties}>
      <JsonLd data={clinicPageJsonLd(d, page)} />
      <Breadcrumbs crumbs={[{ name: d.fullName, url: d.websiteUrl }, { name: c.name, url: page.url }]} />

      <header className={`${listingCard} space-y-1.5`}>
        <h1 className={h1}>{own ? c.name : `${d.fullName} at ${c.name}`}</h1>
        <Place>{[d.primarySpecialty?.name, `${c.area.name}, ${c.city.name}`].filter(Boolean).join(" · ")}</Place>
        <p className="max-w-3xl pt-1 text-body">{clinicPageIntro(d, c)}</p>
        <ContactButtons phone={phone} whatsapp={d.whatsapp} directionsUrl={c.directionsUrl} />
      </header>

      <ListingSection title={own ? "Timings and address" : `${d.fullName}'s timings at ${c.name}`}>
        <div className={`${listingCard} grid gap-5 md:grid-cols-2`}>
          <p className="text-body">{c.fullAddress}</p>
          <div className="space-y-2">
            <ClinicHours timings={c.timings} expandable={false} />
            {c.appointmentNote && <p className="text-sm text-muted-foreground">{c.appointmentNote}</p>}
          </div>
        </div>
        <MapFrame src={c.mapEmbedUrl} title={`Map of ${c.name}, ${c.area.name}, ${c.city.name}`} />
      </ListingSection>

      <ListingSection title="Doctor">
        <a href={d.websiteUrl} className={`${listingCard} flex items-center gap-4 hover:border-ink/40`}>
          <DoctorAvatar name={d.fullName} photo={d.photo} size={80} />
          <span className="min-w-0">
            <span className="block font-display text-lg font-semibold text-ink">{d.fullName}</span>
            {d.degreesLine && <span className="block text-sm text-body">{d.degreesLine}</span>}
            {d.primarySpecialty && <span className="block text-sm font-semibold text-[var(--theme-primary)]">{d.primarySpecialty.name}</span>}
          </span>
        </a>
      </ListingSection>

      {treats.length > 0 && (
        <ListingSection title={`Services in ${c.area.name}, ${c.city.name}`}>
          <ChipList items={treats} />
        </ListingSection>
      )}
    </Shell>
  );
}
