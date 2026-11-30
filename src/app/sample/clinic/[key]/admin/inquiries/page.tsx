import { notFound } from "next/navigation";
import { InquiryList } from "@/components/account/InquiryList";
import { InquiryStatusTabs, statusFilter } from "@/components/account/InquiryStatusTabs";
import { demoClinic, demoClinicInquiries } from "@/fixtures/demo-clinics";
import type { InquiryStatus } from "@/lib/inquiries";

export const dynamic = "force-dynamic";

/** Demo appointment requests for the demo clinic (same screen as a clinic owner's; nothing is saved). */
export default async function DemoClinicInquiriesPage({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ status?: string }> }) {
  const [{ key }, { status }] = await Promise.all([params, searchParams]);
  const c = demoClinic(key);
  if (!c) notFound();
  const all = demoClinicInquiries(c);
  const filter = statusFilter(status);
  const rows = filter ? all.filter((r) => r.status === filter) : all;
  const count = (s?: InquiryStatus) => (s ? all.filter((r) => r.status === s).length : all.length);
  return (
    <main className="space-y-6 pb-24 pt-6 lg:pt-0">
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink">Appointment requests</h1>
        <p className="mt-1 text-body">
          Sent from the form on your clinic&apos;s website, with the doctor the patient asked for. Each one is also emailed to you. Call or WhatsApp the patient, then mark the request so your staff know where it stands.
        </p>
      </div>
      <InquiryStatusTabs base={`/sample/clinic/${key}/admin/inquiries`} active={filter} count={count} />
      <InquiryList key={filter ?? "all"} initial={rows} demo />
    </main>
  );
}
