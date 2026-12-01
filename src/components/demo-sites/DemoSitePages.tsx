import "server-only";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LogOut } from "lucide-react";
import { AccountNav } from "@/components/account/AccountNav";
import { DemoLoginForm } from "@/components/account/DemoLoginForm";
import { DoctorDashboardHeader } from "@/components/account/DoctorDashboardHeader";
import { DoctorLoginShell } from "@/components/account/DoctorLoginShell";
import { InquiryList } from "@/components/account/InquiryList";
import { InquiryStatusTabs, statusFilter } from "@/components/account/InquiryStatusTabs";
import { SiteOverview } from "@/components/account/SiteOverview";
import { SiteSelfEditor } from "@/components/account/SiteSelfEditor";
import { UidBadge } from "@/components/account/UidBadge";
import { CardFrame } from "@/components/cards/CardFrame";
import { PatientShare } from "@/components/cards/CardShare";
import { CardPageFooter, CardPageHeader, cardPdfHref } from "@/components/cards/DigitalCardPage";
import { SiteCardOwnerView } from "@/components/cards/SiteCardOwnerView";
import { ClinicDesignSwitcher } from "@/components/public/ClinicDesignSwitcher";
import { SiteView } from "@/components/public/SiteView";
import { Toaster } from "@/components/ui/sonner";
import {
  DEMO_CLINICS,
  DEMO_PUBLIC_CLINICS,
  demoBase,
  demoClinicForm,
  demoClinicInquiries,
  demoClinicUid,
  demoKind,
  demoLogin,
  demoNoun,
  demoSiteEditorOptions,
  type DemoClinic,
} from "@/fixtures/demo-clinics";
import { CARD_FILES, resolveSiteCardTemplate, siteCardFileResponse, siteCardProps, type CardFile } from "@/lib/cards/render";
import type { InquiryStatus } from "@/lib/inquiries";
import { absUrl, subdomainUrl } from "@/lib/site";
import { CARD_SIZE } from "@/templates/types";

/**
 * The demo clinic and hospital sites and their demo dashboards, shared by
 * /sample/clinic/{key}/… and /sample/hospital/{key}/… (each route file is a
 * thin wrapper passing its kind). Fixtures only, nothing is saved; noindex.
 */

export type DemoKind = "clinic" | "hospital";
type Params = Promise<{ key: string }>;

export const demoParams = (kind: DemoKind) => DEMO_CLINICS.filter((c) => demoKind(c) === kind).map((c) => ({ key: c.key }));

async function load(kind: DemoKind, params: Params): Promise<DemoClinic> {
  const { key } = await params;
  const c = DEMO_CLINICS.find((x) => x.key === key && demoKind(x) === kind);
  if (!c) notFound();
  return c;
}

// --------------------------------------------------------------- Website

export async function demoSiteMetadata(kind: DemoKind, params: Params): Promise<Metadata> {
  const { key } = await params;
  const s = DEMO_PUBLIC_CLINICS[key];
  if (!s || s.kind !== kind) return {};
  return {
    title: { absolute: `${s.name} – ${s.category?.name ?? demoNoun(DEMO_CLINICS.find((c) => c.key === key)!)} in ${s.address.area.name}, ${s.address.city.name} (demo website)` },
    description: `${s.shortDescription ?? ""} A MediReach demo website for a fictional ${kind}.`.trim(),
    robots: { index: false, follow: true },
  };
}

export async function DemoSitePage({ kind, params }: { kind: DemoKind; params: Params }) {
  const c = await load(kind, params);
  const site = DEMO_PUBLIC_CLINICS[c.key]!;
  return (
    <>
      <div data-demo-chrome className="relative z-[60] bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">
        Demo website — {site.name}, its doctors and patients are fictional.{" "}
        <Link href="/" className="underline">
          Get a website like this
        </Link>
      </div>
      <SiteView site={site} ready={{ portfolio: [], [kind]: [site.siteTemplateId] }} jsonLd={false} />
      <ClinicDesignSwitcher current={site.siteTemplateId} kind={kind} />
    </>
  );
}

// ----------------------------------------------------------------- Login

export async function DemoLoginPage({ kind, params }: { kind: DemoKind; params: Params }) {
  const c = await load(kind, params);
  const s = DEMO_PUBLIC_CLINICS[c.key]!;
  return (
    <DoctorLoginShell
      audience={kind === "hospital" ? "hospital" : "site"}
      photo={s.coverPhoto?.url}
      doctor={{ name: s.name, specialty: s.category?.name ?? demoNoun(c), ...(s.logo ? { photo: s.logo.url } : {}), siteUrl: demoBase(c) }}
      footer={<p className="mt-6 text-xs text-muted-foreground">This is a demo. Real {kind}s log in with a one-time code sent to their email, no password needed.</p>}
    >
      <DemoLoginForm email={demoLogin(c).email} password={demoLogin(c).password} next={`${demoBase(c)}/admin`} greeting="Welcome back" />
    </DoctorLoginShell>
  );
}

// ------------------------------------------------------------- Dashboard

export async function DemoAdminLayout({ kind, params, children }: { kind: DemoKind; params: Params; children: React.ReactNode }) {
  const c = await load(kind, params);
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

export async function DemoOverviewPage({ kind, params }: { kind: DemoKind; params: Params }) {
  const c = await load(kind, params);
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

export async function DemoInquiriesPage({ kind, params, searchParams }: { kind: DemoKind; params: Params; searchParams: Promise<{ status?: string }> }) {
  const [c, { status }] = await Promise.all([load(kind, params), searchParams]);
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

export async function DemoWebsitePage({ kind, params, searchParams }: { kind: DemoKind; params: Params; searchParams: Promise<{ tab?: string }> }) {
  const [c, { tab }] = await Promise.all([load(kind, params), searchParams]);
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

// ---------------------------------------------------------- Visiting card

export async function DemoCardPage({ kind, params }: { kind: DemoKind; params: Params }) {
  const c = await load(kind, params);
  const s = DEMO_PUBLIC_CLINICS[c.key]!;
  const base = demoBase(c);
  const Card = resolveSiteCardTemplate(s.siteTemplateId);
  const { width, height } = CARD_SIZE.phone;
  return (
    <div className="flex min-h-dvh flex-col bg-mist">
      <div data-demo-chrome className="bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">
        Demo card — this {kind} is fictional.{" "}
        <Link href="/" className="underline">
          Get your own
        </Link>
      </div>
      <CardPageHeader backHref={base} backLabel="Back" toggle={{ current: "patient", patientHref: `${base}/card`, doctorHref: `${base}/card/${kind}`, ownerLabel: demoNoun(c) }} />
      <main className="mx-auto flex w-full max-w-[420px] flex-col gap-4 px-4 pb-4 pt-5 sm:py-12">
        <h1 className="sr-only">{s.name} – visiting card</h1>
        <CardFrame width={width} height={height} label={`${s.name} – visiting card`} className="rounded-3xl" interactive fallbackScale={0.33}>
          <Card {...siteCardProps(s, "phone", "html", { links: true })} />
        </CardFrame>
        <PatientShare url={absUrl(`${base}/card`)} title={s.name} pdfHref={cardPdfHref("card")} />
      </main>
    </div>
  );
}

export async function DemoOwnerCardPage({ kind, params }: { kind: DemoKind; params: Params }) {
  const c = await load(kind, params);
  const s = DEMO_PUBLIC_CLINICS[c.key]!;
  const base = demoBase(c);
  return (
    <div className="min-h-dvh bg-mist">
      <div data-demo-chrome className="bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">
        Demo — this is what the {kind} sees after logging in. Patients only see the card.{" "}
        <Link href="/" className="underline">
          Get your own
        </Link>
      </div>
      <CardPageHeader backHref={`${base}/admin`} backLabel="Dashboard" toggle={{ current: "doctor", patientHref: `${base}/card`, doctorHref: `${base}/card/${kind}`, ownerLabel: demoNoun(c) }} />
      <SiteCardOwnerView site={s} cardUrl={absUrl(`${base}/card`)} filesBase={`${base}/card`} version={s.updatedAt} />
      <CardPageFooter by={`the ${kind}`} />
    </div>
  );
}

/** Card downloads (phone/print PNG and PDF); the logo lives in public/, so the image renderer gets an absolute URL. */
export async function demoCardFile(kind: DemoKind, req: Request, params: Promise<{ key: string; file: string }>) {
  const { key, file } = await params;
  const c = DEMO_CLINICS.find((x) => x.key === key && demoKind(x) === kind);
  const sample = c ? DEMO_PUBLIC_CLINICS[key] : undefined;
  if (!sample || !(file in CARD_FILES)) return new Response("Not found", { status: 404 });
  const site = sample.logo?.url.startsWith("/") ? { ...sample, logo: { ...sample.logo, url: new URL(sample.logo.url, req.url).href } } : sample;
  return siteCardFileResponse(site, file as CardFile, {
    cacheControl: "public, max-age=3600, s-maxage=86400",
    download: new URL(req.url).searchParams.get("download") === "1",
  });
}
