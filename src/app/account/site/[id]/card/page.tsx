import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CardViewToggle } from "@/components/cards/DigitalCardPage";
import { SiteCardOwnerView } from "@/components/cards/SiteCardOwnerView";
import { requireAccountPage } from "@/lib/auth/doctor";
import { getLiveEstablishment } from "@/lib/public/establishments";
import { siteCardPageUrl } from "@/lib/public/site-card-route";
import { sitePath } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * A clinic or hospital owner's visiting card tools (/account/site/{id}/card):
 * share link, WhatsApp image, full-card and print-ready PDFs. "Patient
 * preview" opens the public card page, exactly as patients see it.
 */
export default async function SiteCardPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAccountPage();
  const { id } = await params;
  const doc = me.sites.find((x) => String(x._id) === id);
  if (!doc) notFound();
  const kind = doc.kind === "hospital" ? "hospital" : "clinic";
  const s = doc.status === "published" && doc.citySlug && doc.slug ? await getLiveEstablishment(kind, doc.citySlug, doc.slug) : null;
  const back = (
    <Link href={`/account/site/${id}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink hover:text-lagoon">
      <ArrowLeft className="size-4" strokeWidth={2} /> Dashboard
    </Link>
  );
  if (!s) {
    return (
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-8 sm:px-6">
        {back}
        <p className="rounded-xl border border-line bg-surface p-5 text-body">Your visiting card will be ready here as soon as your website is live.</p>
      </main>
    );
  }
  const path = sitePath({ kind, citySlug: s.citySlug, slug: s.slug });
  return (
    <div className="min-h-dvh bg-mist">
      <div className="border-b border-line bg-paper/90">
        <div className="mx-auto flex h-16 max-w-content items-center justify-between gap-3 px-4 sm:px-6">
          {back}
          <CardViewToggle current="doctor" patientHref={siteCardPageUrl(s)} doctorHref={`/account/site/${id}/card`} ownerLabel={kind === "hospital" ? "Hospital" : "Clinic"} />
        </div>
      </div>
      <SiteCardOwnerView site={s} cardUrl={siteCardPageUrl(s)} filesBase={`${path}/card`} version={s.updatedAt} />
    </div>
  );
}
