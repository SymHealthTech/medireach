import "server-only";
import { SiteSelfEditor } from "@/components/account/SiteSelfEditor";
import { UidBadge } from "@/components/account/UidBadge";
import { demoClinicForm, demoSiteEditorOptions } from "@/fixtures/demo-clinics";
import { loadDemo, type DemoKind, type DemoParams } from "./shared";

export async function DemoWebsitePage({ kind, params, searchParams }: { kind: DemoKind; params: DemoParams; searchParams: Promise<{ tab?: string }> }) {
  const [c, { tab }] = await Promise.all([loadDemo(kind, params), searchParams]);
  const form = demoClinicForm(c);
  return (
    <main className="space-y-6 pb-24 pt-6 lg:pt-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Your website</h1>
          <p className="mt-1 text-body">
            Update anything: name, logo, doctors, {kind === "hospital" ? "departments, beds, " : ""}services, timings, photos, accreditations and design. Changes go live when you save.
          </p>
        </div>
        <UidBadge uid={form.uid!} />
      </div>
      <SiteSelfEditor key={tab ?? "basics"} initial={form} options={demoSiteEditorOptions()} demo initialTab={tab} />
    </main>
  );
}
