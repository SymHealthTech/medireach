import { notFound } from "next/navigation";
import { SiteSelfEditor } from "@/components/account/SiteSelfEditor";
import { UidBadge } from "@/components/account/UidBadge";
import { demoClinic, demoClinicForm, demoSiteEditorOptions } from "@/fixtures/demo-clinics";

/** Demo of the clinic owner's full website editor (same screen as /account/site/{id}; nothing is saved). */
export default async function DemoClinicWebsitePage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const c = demoClinic(key);
  if (!c) notFound();
  const form = demoClinicForm(c);
  return (
    <main className="space-y-6 pb-24 pt-6 lg:pt-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Your website</h1>
          <p className="mt-1 text-body">Update anything: name, logo, doctors, services, timings, photos, accreditations and design. Changes go live when you save.</p>
        </div>
        <UidBadge uid={form.uid!} />
      </div>
      <SiteSelfEditor initial={form} options={demoSiteEditorOptions()} demo />
    </main>
  );
}
