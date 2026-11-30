import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BedDouble, Building2, CalendarCheck, Clock, ExternalLink, IdCard, ImageIcon, Inbox, LayoutGrid, ListChecks, MapPin, Stethoscope, Users } from "lucide-react";
import { InquiryList, type InquiryRow } from "@/components/account/InquiryList";
import { cn } from "@/lib/cn";

/**
 * A clinic's or hospital's dashboard home (the owner's own and the demo):
 * a banner in the site's photo with its logo and address, figures (new and
 * monthly requests, doctors, departments and beds or services and photos),
 * quick links that open the editor on the right tab, the latest requests and
 * the visiting card.
 */
export interface SiteOverviewProps {
  kind: "clinic" | "hospital";
  name: string;
  /** Category, e.g. "Multi-speciality Hospital". */
  type?: string;
  logoUrl?: string;
  coverUrl?: string;
  /** "+91 …" website address to show, and the link that opens the site. */
  websiteLabel: string;
  websiteHref: string;
  uid?: string;
  live: boolean;
  counts: { new: number; month: number };
  stats: { doctors: number; departments: number; beds?: number; services: number; photos: number };
  latest: InquiryRow[];
  /** Base path of this dashboard (…/admin or /account/site/{id}). */
  base: string;
  /** The editor's path; quick links add ?tab=… */
  editorHref: string;
  cardHref?: string;
  demo?: boolean;
}

const tile = "group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-lift";

export function SiteOverview(p: SiteOverviewProps) {
  const hospital = p.kind === "hospital";
  const noun = hospital ? "hospital" : "clinic";
  const figures = [
    { label: "New requests", value: p.counts.new, icon: Inbox, href: `${p.base}/inquiries?status=new`, accent: true },
    { label: "Requests this month", value: p.counts.month, icon: CalendarCheck, href: `${p.base}/inquiries` },
    { label: "Doctors", value: p.stats.doctors, icon: Users, href: `${p.editorHref}?tab=doctors` },
    hospital
      ? { label: "Departments", value: p.stats.departments, icon: Building2, href: `${p.editorHref}?tab=extras` }
      : { label: "Services", value: p.stats.services, icon: ListChecks, href: `${p.editorHref}?tab=services` },
    ...(hospital && p.stats.beds !== undefined ? [{ label: "Beds", value: p.stats.beds, icon: BedDouble, href: `${p.editorHref}?tab=extras` }] : []),
    { label: "Photos", value: p.stats.photos, icon: ImageIcon, href: `${p.editorHref}?tab=gallery` },
  ];
  const actions = [
    { title: "Doctors", text: "Add a doctor, photo or qualification", icon: Stethoscope, tab: "doctors" },
    { title: "Timings", text: hospital ? "OPD hours and 24×7" : "Clinic hours and appointment note", icon: Clock, tab: "timings" },
    ...(hospital ? [{ title: "Departments and beds", text: "Departments, their doctors, beds, visiting hours", icon: Building2, tab: "extras" }] : []),
    { title: "Services and facilities", text: "What you offer, equipment", icon: LayoutGrid, tab: "services" },
    { title: "Photos and treatments", text: "Gallery, treatments and procedures", icon: ImageIcon, tab: "gallery" },
    { title: "Address and contact", text: "Phones, WhatsApp, map, emergency", icon: MapPin, tab: "location" },
  ];

  return (
    <main className="space-y-8 pb-24 pt-6 lg:pt-0">
      {/* Banner */}
      <section className="relative isolate overflow-hidden rounded-3xl bg-ink text-paper shadow-lift">
        {p.coverUrl && <Image src={p.coverUrl} alt="" fill sizes="(min-width:1024px) 900px, 100vw" className="-z-20 object-cover" priority />}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/90 to-ink/50" />
        <div className="flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-4">
            {p.logoUrl ? (
              <Image src={p.logoUrl} alt="" width={72} height={72} className="size-16 shrink-0 rounded-2xl bg-white object-cover ring-2 ring-white/40 sm:size-[72px]" />
            ) : (
              <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-2 ring-white/30">
                <Building2 className="size-8" />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-marigold">{p.type ?? (hospital ? "Hospital" : "Clinic")} · Website dashboard</p>
              <h1 className="mt-1 font-display text-2xl font-semibold leading-tight sm:text-3xl">{p.name}</h1>
              <p className="mt-1 break-all text-sm text-paper/75">{p.live ? p.websiteLabel : `Your ${noun}'s website isn't live yet. You can already update everything.`}</p>
              {p.uid && <p className="mt-1 font-mono text-xs text-paper/55">Website ID {p.uid}</p>}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {p.live && (
              <a href={p.websiteHref} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-paper px-4 text-sm font-semibold text-ink hover:bg-mist">
                <ExternalLink className="size-4" /> View website
              </a>
            )}
            {p.cardHref && (
              <Link href={p.cardHref} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold text-paper ring-1 ring-white/25 hover:bg-white/20">
                <IdCard className="size-4" /> Visiting card
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Figures */}
      <section aria-label="At a glance" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {figures.map((f) => (
          <Link key={f.label} href={f.href} className={cn(tile, "flex-col items-start gap-3 p-4 sm:p-5", f.accent && f.value > 0 && "border-marigold/50 bg-marigold/5")}>
            <span className={cn("flex size-10 items-center justify-center rounded-xl", f.accent && f.value > 0 ? "bg-marigold text-white" : "bg-mist text-lagoon")}>
              <f.icon className="size-5" strokeWidth={1.8} />
            </span>
            <span>
              <span className="block font-display text-3xl font-semibold text-ink">{f.value}</span>
              <span className="text-sm text-muted-foreground">{f.label}</span>
            </span>
          </Link>
        ))}
      </section>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Latest requests */}
        <section className="min-w-0 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-ink">Latest appointment requests</h2>
            <Link href={`${p.base}/inquiries`} className="inline-flex items-center gap-1 text-sm font-semibold text-lagoon hover:text-ink">
              See all <ArrowRight className="size-4" />
            </Link>
          </div>
          {p.latest.length ? (
            <InquiryList initial={p.latest} demo={p.demo} />
          ) : (
            <p className="rounded-2xl border border-dashed border-line bg-surface p-6 text-body">
              No requests yet. Patients can send one from the form on your website; you&apos;ll see it here and by email.
            </p>
          )}
        </section>

        {/* Quick links */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-ink">Update your website</h2>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {actions.map((a) => (
              <li key={a.tab}>
                <Link href={`${p.editorHref}?tab=${a.tab}`} className={cn(tile, "p-4")}>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-mist text-lagoon transition group-hover:bg-lagoon group-hover:text-white">
                    <a.icon className="size-5" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{a.title}</span>
                    <span className="block text-sm text-muted-foreground">{a.text}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-ink" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
