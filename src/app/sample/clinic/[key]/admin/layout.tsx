import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LogOut } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { AccountNav } from "@/components/account/AccountNav";
import { DoctorDashboardHeader } from "@/components/account/DoctorDashboardHeader";
import { demoClinic } from "@/fixtures/demo-clinics";

export const metadata: Metadata = { title: { absolute: "Clinic website dashboard (demo)" }, robots: { index: false, follow: false } };

/**
 * Sample clinic dashboard: the same screens a clinic owner gets (appointment
 * requests, full website editor, visiting card), filled with the demo
 * clinic's data. Changes stay on screen; nothing is saved.
 */
export default async function DemoClinicAdminLayout({ children, params }: { children: React.ReactNode; params: Promise<{ key: string }> }) {
  const { key } = await params;
  const c = demoClinic(key);
  if (!c) notFound();
  return (
    <div className="min-h-dvh bg-paper">
      <Toaster position="top-center" />
      <div className="bg-marigold px-4 py-2 text-center text-sm font-semibold text-white">Demo dashboard — the clinic, patients and requests are fictional. Changes are not saved.</div>
      <DoctorDashboardHeader
        name={c.name}
        subtitle={`${c.category.name} · Website dashboard`}
        badge="Demo"
        actions={
          <Link href={`/sample/clinic/${key}/login`} className="inline-flex min-h-10 items-center gap-2 rounded-[10px] px-3 text-sm font-semibold text-ink hover:bg-mist">
            <LogOut className="size-4" /> Log out
          </Link>
        }
      />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 lg:pt-8">
        <AccountNav
          variant="site"
          newCount={c.inquiries.filter((q) => q.status === "new").length}
          pageUrl={`/sample/clinic/${key}`}
          base={`/sample/clinic/${key}/admin`}
          cardHref={`/sample/clinic/${key}/card/clinic`}
        />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
