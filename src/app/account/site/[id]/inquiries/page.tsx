import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { InquiryList, type InquiryRow } from "@/components/account/InquiryList";
import { InquiryStatusTabs, statusFilter } from "@/components/account/InquiryStatusTabs";
import { requireAccountPage } from "@/lib/auth/doctor";
import type { InquiryStatus } from "@/lib/inquiries";
import { Inquiry } from "@/models/Inquiry";

export const dynamic = "force-dynamic";

/** Appointment requests sent from a clinic's or hospital's website (owner only), newest first. */
export default async function SiteInquiriesPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ status?: string }> }) {
  const me = await requireAccountPage();
  const [{ id }, { status }] = await Promise.all([params, searchParams]);
  const site = me.sites.find((s) => String(s._id) === id);
  if (!site) notFound();
  const filter = statusFilter(status);
  const [rows, counts] = await Promise.all([
    Inquiry.find({ siteId: site._id, ...(filter ? { status: filter } : {}) })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean(),
    Inquiry.aggregate<{ _id: InquiryStatus; n: number }>([{ $match: { siteId: site._id } }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);
  const count = (s?: InquiryStatus) => (s ? (counts.find((c) => c._id === s)?.n ?? 0) : counts.reduce((a, c) => a + c.n, 0));
  const initial: InquiryRow[] = rows.map((q) => ({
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

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 pb-24 pt-8 sm:px-6">
      <Link href="/account" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-ink hover:text-lagoon">
        <ArrowLeft className="size-4" /> My account
      </Link>
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink">Appointment requests</h1>
        <p className="mt-1 text-body">
          Sent from the form on the {site.name} website. Each one is also emailed to you. Call or WhatsApp the patient, then mark the request so your staff know where it stands.
        </p>
      </div>
      <InquiryStatusTabs base={`/account/site/${id}/inquiries`} active={filter} count={count} />
      <InquiryList key={filter ?? "all"} initial={initial} />
    </main>
  );
}
