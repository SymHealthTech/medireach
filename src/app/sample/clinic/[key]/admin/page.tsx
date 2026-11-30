import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarCheck, ExternalLink, IdCard, Inbox, PencilLine } from "lucide-react";
import { InquiryList } from "@/components/account/InquiryList";
import { UidBadge } from "@/components/account/UidBadge";
import { demoClinic, demoClinicInquiries, demoClinicUid } from "@/fixtures/demo-clinics";
import { subdomainUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const btn = "inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-ink/40";

/** Demo clinic dashboard overview: request counts, latest requests, the website address. */
export default async function DemoClinicOverviewPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const c = demoClinic(key);
  if (!c) notFound();
  const rows = demoClinicInquiries(c);
  const monthAgo = Date.now() - 30 * 86_400_000;
  const base = `/sample/clinic/${key}/admin`;
  const tiles = [
    { label: "New requests", value: rows.filter((r) => r.status === "new").length, icon: Inbox, href: `${base}/inquiries?status=new` },
    { label: "Requests this month", value: rows.filter((r) => Date.parse(r.createdAt) >= monthAgo).length, icon: CalendarCheck, href: `${base}/inquiries` },
  ];
  return (
    <main className="max-w-3xl space-y-6 pb-24 pt-6 lg:pt-0">
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">Hello, {c.name}</h1>
        <p className="mt-2 text-body">Keep your clinic&apos;s website up to date. Changes show straight away.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="group flex items-center gap-4 rounded-xl border border-line bg-surface p-5 shadow-soft hover:border-ink/30">
            <span className="flex size-12 items-center justify-center rounded-xl bg-mist text-lagoon">
              <t.icon className="size-6" strokeWidth={1.75} />
            </span>
            <span className="flex-1">
              <span className="block font-display text-3xl font-semibold text-ink">{t.value}</span>
              <span className="text-sm text-muted-foreground">{t.label}</span>
            </span>
            <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-ink">Latest appointment requests</h2>
          <Link href={`${base}/inquiries`} className="text-sm font-semibold text-lagoon hover:text-ink">
            See all
          </Link>
        </div>
        <InquiryList initial={rows.slice(0, 3)} demo />
      </section>
      <section className="space-y-4 rounded-xl border border-line bg-surface p-4 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-ink">Your website</h2>
          <UidBadge uid={demoClinicUid(c)} />
        </div>
        <p className="break-all text-body">
          <a href={`/sample/clinic/${key}`} target="_blank" rel="noopener" className="font-semibold text-ink underline">
            {subdomainUrl(c.subdomain).replace(/^https?:\/\//, "")}
          </a>
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={`${base}/website`} className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-ink px-4 text-sm font-semibold text-paper hover:bg-ink-700">
            <PencilLine className="size-4" strokeWidth={1.9} /> Update website
          </Link>
          <a href={`/sample/clinic/${key}`} target="_blank" rel="noopener" className={btn}>
            <ExternalLink className="size-4" strokeWidth={1.75} /> View website
          </a>
          <Link href={`/sample/clinic/${key}/card/clinic`} className={btn}>
            <IdCard className="size-4" strokeWidth={1.75} /> Visiting card: share, download, print
          </Link>
        </div>
      </section>
    </main>
  );
}
