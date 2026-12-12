import "server-only";
import { InquiryList } from "@/components/account/InquiryList";
import { InquiryStatusTabs, statusFilter } from "@/components/account/InquiryStatusTabs";
import { SiteOverview } from "@/components/account/SiteOverview";
import { DemoPracticeFrame } from "@/components/demo-sites/DemoPracticeFrame";
import { DemoTodayPanel } from "@/components/practice/DemoPractice";
import type { InquiryStatus } from "@/lib/inquiries";
import { subdomainUrl } from "@/lib/site";
import { DEMO_PUBLIC_CLINICS, demoBase, demoClinicInquiries, demoClinicUid } from "@/fixtures/demo-clinics";
import { loadDemo, type DemoKind, type DemoParams } from "./shared";

// ------------------------------------------------------------- Dashboard

export async function DemoAdminLayout({ kind, params, children }: { kind: DemoKind; params: DemoParams; children: React.ReactNode }) {
  const c = await loadDemo(kind, params);
  const base = demoBase(c);
  return (
    <DemoPracticeFrame
      kind="site"
      base={`${base}/admin`}
      brand={{ name: c.name, subtitle: c.category.name, logoUrl: c.logo.url }}
      practice={{ practice: `demo:${kind}:${c.key}`, name: c.name, slug: c.category.slug, hospital: kind === "hospital", doctors: [...new Set(c.doctors.map((d) => d.name))] }}
      newRequests={c.inquiries.filter((q) => q.status === "new").length}
      cardHref={`${base}/card/${kind}`}
      websiteHref={base}
      loginHref={`${base}/login`}
    >
      {children}
    </DemoPracticeFrame>
  );
}

export async function DemoOverviewPage({ kind, params }: { kind: DemoKind; params: DemoParams }) {
  const c = await loadDemo(kind, params);
  const s = DEMO_PUBLIC_CLINICS[c.key]!;
  const rows = demoClinicInquiries(c);
  const monthAgo = Date.now() - 30 * 86_400_000;
  const base = demoBase(c);
  return (
    <div className="space-y-6">
      <DemoTodayPanel />
      <SiteOverview
      demo
      kind={kind}
      name={s.name}
      type={s.category?.name}
      logoUrl={s.logo?.url}
      coverUrl={s.coverPhoto?.url}
      websiteLabel={subdomainUrl(c.subdomain).replace(/^https?:\/\//, "")}
      websiteHref={base}
      uid={demoClinicUid(c)}
      live
      counts={{ new: rows.filter((r) => r.status === "new").length, month: rows.filter((r) => Date.parse(r.createdAt) >= monthAgo).length }}
      stats={{
        doctors: s.doctors.length,
        departments: s.departments.length,
        ...(s.beds ? { beds: s.beds.total } : {}),
        services: s.services.length,
        photos: s.gallery.length + s.procedures.length,
      }}
      latest={rows.slice(0, 3)}
      base={`${base}/admin`}
      editorHref={`${base}/admin/website`}
      cardHref={`${base}/card/${kind}`}
      />
    </div>
  );
}

export async function DemoInquiriesPage({ kind, params, searchParams }: { kind: DemoKind; params: DemoParams; searchParams: Promise<{ status?: string }> }) {
  const [c, { status }] = await Promise.all([loadDemo(kind, params), searchParams]);
  const all = demoClinicInquiries(c);
  const filter = statusFilter(status);
  const rows = filter ? all.filter((r) => r.status === filter) : all;
  const count = (st?: InquiryStatus) => (st ? all.filter((r) => r.status === st).length : all.length);
  return (
    <main className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink">Appointment requests</h1>
        <p className="mt-1 text-body">
          Sent from the form on your {kind}&apos;s website, with the doctor the patient asked for. Each one is also emailed to you. Call or WhatsApp the patient, then mark the request so your staff
          know where it stands.
        </p>
      </div>
      <InquiryStatusTabs base={`${demoBase(c)}/admin/inquiries`} active={filter} count={count} />
      <InquiryList key={filter ?? "all"} initial={rows} demo />
    </main>
  );
}
