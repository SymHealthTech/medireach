import "server-only";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { AccountNav } from "@/components/account/AccountNav";
import { DoctorDashboardHeader } from "@/components/account/DoctorDashboardHeader";
import { InquiryList } from "@/components/account/InquiryList";
import { InquiryStatusTabs, statusFilter } from "@/components/account/InquiryStatusTabs";
import { SiteOverview } from "@/components/account/SiteOverview";
import { Toaster } from "@/components/ui/sonner";
import type { InquiryStatus } from "@/lib/inquiries";
import { subdomainUrl } from "@/lib/site";
import { DEMO_PUBLIC_CLINICS, demoBase, demoClinicInquiries, demoClinicUid } from "@/fixtures/demo-clinics";
import { loadDemo, type DemoKind, type DemoParams } from "./shared";

// ------------------------------------------------------------- Dashboard

export async function DemoAdminLayout({ kind, params, children }: { kind: DemoKind; params: DemoParams; children: React.ReactNode }) {
  const c = await loadDemo(kind, params);
  const base = demoBase(c);
  return (
    <div className="min-h-dvh bg-paper">
      <Toaster position="top-center" />
      <div data-demo-chrome className="bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">Demo dashboard — the {kind}, patients and requests are fictional. Changes are not saved.</div>
      <DoctorDashboardHeader
        name={c.name}
        subtitle={`${c.category.name} · Website dashboard`}
        badge="Demo"
        logoUrl={c.logo.url}
        actions={
          <Link href={`${base}/login`} className="inline-flex min-h-10 items-center gap-2 rounded-[10px] px-3 text-sm font-semibold text-ink hover:bg-mist">
            <LogOut className="size-4" /> Log out
          </Link>
        }
      />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 lg:pt-8">
        <AccountNav variant="site" newCount={c.inquiries.filter((q) => q.status === "new").length} pageUrl={base} base={`${base}/admin`} cardHref={`${base}/card/${kind}`} />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}

export async function DemoOverviewPage({ kind, params }: { kind: DemoKind; params: DemoParams }) {
  const c = await loadDemo(kind, params);
  const s = DEMO_PUBLIC_CLINICS[c.key]!;
  const rows = demoClinicInquiries(c);
  const monthAgo = Date.now() - 30 * 86_400_000;
  const base = demoBase(c);
  return (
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
  );
}

export async function DemoInquiriesPage({ kind, params, searchParams }: { kind: DemoKind; params: DemoParams; searchParams: Promise<{ status?: string }> }) {
  const [c, { status }] = await Promise.all([loadDemo(kind, params), searchParams]);
  const all = demoClinicInquiries(c);
  const filter = statusFilter(status);
  const rows = filter ? all.filter((r) => r.status === filter) : all;
  const count = (st?: InquiryStatus) => (st ? all.filter((r) => r.status === st).length : all.length);
  return (
    <main className="space-y-6 pb-24 pt-6 lg:pt-0">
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
