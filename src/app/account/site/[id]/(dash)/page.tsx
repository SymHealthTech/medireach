import { notFound } from "next/navigation";
import { SiteOverview } from "@/components/account/SiteOverview";
import { TodayPanel } from "@/components/practice/pages";
import { practiceKey } from "@/lib/appointments/practice";
import type { InquiryRow } from "@/components/account/InquiryList";
import { requireAccountPage } from "@/lib/auth/doctor";
import { websiteUrl } from "@/lib/site";
import { ensureUid } from "@/lib/uid";
import { ClinicCategory } from "@/models/ClinicCategory";
import { Establishment } from "@/models/Establishment";
import { Inquiry } from "@/models/Inquiry";

export const dynamic = "force-dynamic";

/** The site dashboard's home: banner, figures, latest requests and quick links into the editor. */
export default async function SiteDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAccountPage();
  const { id } = await params;
  const site = me.sites.find((s) => String(s._id) === id);
  if (!site) notFound();
  const monthAgo = new Date(Date.now() - 30 * 86_400_000);
  const [uid, newCount, monthCount, latest, category] = await Promise.all([
    ensureUid(Establishment as never, site, site.kind === "hospital" ? "hospital" : "clinic"),
    Inquiry.countDocuments({ siteId: site._id, status: "new" }),
    Inquiry.countDocuments({ siteId: site._id, createdAt: { $gte: monthAgo } }),
    Inquiry.find({ siteId: site._id }).sort({ createdAt: -1 }).limit(3).lean(),
    site.categoryId ? ClinicCategory.findById(site.categoryId).select({ name: 1 }).lean() : null,
  ]);
  const live = Boolean(site.status === "published" && site.citySlug && site.slug);
  const url = live ? websiteUrl({ kind: site.kind, citySlug: site.citySlug!, slug: site.slug!, subdomain: site.subdomain, ownDomain: site.ownDomain }) : "";
  const rows: InquiryRow[] = latest.map((q) => ({
    id: String(q._id),
    name: q.name,
    phone: q.phone,
    ...(q.email ? { email: q.email } : {}),
    ...(q.doctorName ? { doctorName: q.doctorName } : {}),
    ...(q.preferredDate ? { preferredDate: q.preferredDate.toISOString() } : {}),
    ...(q.preferredTime ? { preferredTime: q.preferredTime } : {}),
    ...(q.message ? { message: q.message } : {}),
    status: q.status,
    ...(q.note ? { note: q.note } : {}),
    createdAt: q.createdAt.toISOString(),
  }));
  const gallery = site.gallery ?? [];
  return (
    <div className="space-y-6">
      <TodayPanel practice={practiceKey("site", site._id)} base={`/account/site/${id}`} />
      <SiteOverview
      kind={site.kind === "hospital" ? "hospital" : "clinic"}
      name={site.name}
      type={category?.name}
      logoUrl={site.logo?.url}
      coverUrl={site.coverPhoto?.url ?? gallery[0]?.url}
      websiteLabel={url.replace(/^https?:\/\//, "")}
      websiteHref={url}
      uid={uid}
      live={live}
      counts={{ new: newCount, month: monthCount }}
      stats={{
        doctors: site.doctors?.length ?? 0,
        departments: site.departments?.length ?? 0,
        ...(site.kind === "hospital" ? { beds: site.beds?.total ?? 0 } : {}),
        services: site.services?.length ?? 0,
        photos: gallery.length,
      }}
      latest={rows}
      base={`/account/site/${id}`}
      editorHref={`/account/site/${id}/website`}
      cardHref={live ? `/account/site/${id}/card` : undefined}
    />
    </div>
  );
}
