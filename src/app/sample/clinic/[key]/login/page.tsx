import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoLoginForm } from "@/components/account/DemoLoginForm";
import { DoctorLoginShell } from "@/components/account/DoctorLoginShell";
import { DEMO_CLINIC_LOGIN, DEMO_CLINICS, DEMO_PUBLIC_CLINICS } from "@/fixtures/demo-clinics";

export const metadata: Metadata = { title: { absolute: "Clinic login (demo) – Website dashboard" }, robots: { index: false, follow: false } };

export function generateStaticParams() {
  return DEMO_CLINICS.map((c) => ({ key: c.key }));
}

/** Demo login for the sample clinic dashboard: dummy email and password, shown on the page. */
export default async function DemoClinicLoginPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const s = DEMO_PUBLIC_CLINICS[key];
  if (!s) notFound();
  return (
    <DoctorLoginShell
      audience="site"
      doctor={{ name: s.name, specialty: s.category?.name ?? "Clinic", ...(s.logo ? { photo: s.logo.url } : {}), siteUrl: `/sample/clinic/${key}` }}
      footer={<p className="mt-6 text-xs text-muted-foreground">This is a demo. Real clinics log in with a one-time code sent to their email, no password needed.</p>}
    >
      <DemoLoginForm email={DEMO_CLINIC_LOGIN.email} password={DEMO_CLINIC_LOGIN.password} next={`/sample/clinic/${key}/admin`} greeting="Welcome back" />
    </DoctorLoginShell>
  );
}
