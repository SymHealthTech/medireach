import { notFound } from "next/navigation";
import { SiteSelfEditor } from "@/components/account/SiteSelfEditor";
import { UidBadge } from "@/components/account/UidBadge";
import { requireAccountPage } from "@/lib/auth/doctor";
import { docToForm } from "@/lib/establishments/server";
import { getSiteSelfEditOptions } from "@/lib/self-edit-options";
import { ensureUid } from "@/lib/uid";
import { Establishment } from "@/models/Establishment";

export const dynamic = "force-dynamic";

/** A clinic or hospital owner's full self-editor for one of their sites (?tab= opens a section). */
export default async function SiteEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const me = await requireAccountPage();
  const [{ id }, { tab }] = await Promise.all([params, searchParams]);
  const site = me.sites.find((s) => String(s._id) === id);
  if (!site) notFound();
  const [options, uid] = await Promise.all([getSiteSelfEditOptions(), ensureUid(Establishment as never, site, site.kind === "hospital" ? "hospital" : "clinic")]);
  return (
    <main className="space-y-6 pb-24 pt-6 lg:pt-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Your website</h1>
          <p className="mt-1 text-body">Update anything on your {site.kind === "hospital" ? "hospital" : "clinic"} website. Changes go live when you save.</p>
        </div>
        <UidBadge uid={uid} />
      </div>
      <SiteSelfEditor key={tab ?? "basics"} initial={docToForm(site.toObject())} options={options} initialTab={tab} />
    </main>
  );
}
