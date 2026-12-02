import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Eye, EyeOff, ShieldAlert } from "lucide-react";
import type { FilterQuery } from "mongoose";
import { EmptyState } from "@/components/admin/EmptyState";
import { Pagination } from "@/components/admin/ListControls";
import { Pill } from "@/components/admin/StatusBadge";
import { rolesFor } from "@/components/admin/nav";
import { auditCtx } from "@/lib/admin/action";
import { isObjectId, oneOf, pageOf, PAGE_SIZE, param, type SearchParams } from "@/lib/admin/list";
import { audit } from "@/lib/api/audit";
import { requireAdminPage } from "@/lib/auth/admin";
import { connectToDatabase } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { INQUIRY_STATUS_LABEL, INQUIRY_STATUSES, preferredLabel } from "@/lib/inquiries";
import { cn } from "@/lib/cn";
import { AuditLog } from "@/models/AuditLog";
import { DoctorProfile } from "@/models/DoctorProfile";
import { Establishment } from "@/models/Establishment";
import { Inquiry, type InquiryDoc } from "@/models/Inquiry";

export const metadata: Metadata = { title: "Appointment requests" };

/**
 * Appointment requests across all websites, for support only (super admins).
 * Patient details are hidden by default: the list shows the website, date,
 * status and preferred slot, with the patient's initials and a masked number.
 * Opening one request shows its details and writes an audit entry
 * ("inquiry.view"); recent views are listed at the bottom. The privacy policy
 * says so.
 */

const TONE = { new: "marigold", contacted: "ink", booked: "leaf", closed: "muted" } as const;
const VIEW_ACTION = "inquiry.view";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => `${w[0]!.toUpperCase()}.`)
    .join(" ");
const maskPhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.length >= 6 ? `${d.slice(0, 2)}••••••${d.slice(-2)}` : "••••";
};

export default async function RequestsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requireAdminPage(rolesFor("/admin/requests"));
  await connectToDatabase();
  const sp = await searchParams;

  const filter: FilterQuery<InquiryDoc> = {};
  const status = oneOf(param(sp, "status"), INQUIRY_STATUSES);
  if (status) filter.status = status;
  const doctor = param(sp, "doctor");
  const site = param(sp, "site");
  if (isObjectId(doctor)) filter.doctorId = doctor;
  else if (isObjectId(site)) filter.siteId = site;
  const page = pageOf(sp);
  const openId = param(sp, "open");

  const [total, rows, opened] = await Promise.all([
    Inquiry.countDocuments(filter),
    Inquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .select({ doctorId: 1, siteId: 1, name: 1, phone: 1, preferredDate: 1, preferredTime: 1, status: 1, createdAt: 1 })
      .lean(),
    isObjectId(openId) ? Inquiry.findById(openId).lean() : Promise.resolve(null),
  ]);
  if (opened) {
    await audit(auditCtx(admin), VIEW_ACTION, { entity: "Inquiry", entityId: opened._id, diff: { doctorId: opened.doctorId, siteId: opened.siteId } });
  }

  // Website names for the rows on this page (and the opened one).
  const all = opened ? [...rows, opened] : rows;
  const doctorIds = [...new Set(all.map((r) => r.doctorId).filter(Boolean).map(String))];
  const siteIds = [...new Set(all.map((r) => r.siteId).filter(Boolean).map(String))];
  const [doctors, sites, views] = await Promise.all([
    doctorIds.length ? DoctorProfile.find({ _id: { $in: doctorIds } }).select({ title: 1, firstName: 1, lastName: 1, displayName: 1 }).lean() : [],
    siteIds.length ? Establishment.find({ _id: { $in: siteIds } }).select({ name: 1 }).lean() : [],
    AuditLog.find({ action: VIEW_ACTION }).sort({ at: -1 }).limit(10).select({ actor: 1, at: 1, entityId: 1 }).lean(),
  ]);
  const names = new Map<string, string>([
    ...doctors.map((d) => [String(d._id), d.displayName || `${d.title || "Dr."} ${d.firstName} ${d.lastName}`] as [string, string]),
    ...sites.map((s) => [String(s._id), s.name] as [string, string]),
  ]);
  const websiteOf = (r: { doctorId?: unknown; siteId?: unknown }) => {
    const id = String(r.doctorId ?? r.siteId ?? "");
    return { name: names.get(id) ?? "Deleted website", href: r.doctorId ? `/admin/requests?doctor=${id}` : `/admin/requests?site=${id}` };
  };

  const href = (extra: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const keep = { status, doctor: isObjectId(doctor) ? doctor : undefined, site: isObjectId(site) ? site : undefined, page: page > 1 ? String(page) : undefined, ...extra };
    for (const [k, v] of Object.entries(keep)) if (v) next.set(k, v);
    return `/admin/requests?${next.toString()}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-xl border border-marigold/40 bg-marigold/10 p-4 text-sm text-ink">
        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-marigold" aria-hidden />
        <p>
          Patient data. Appointment requests belong to each doctor, clinic or hospital, who sees them in their own dashboard. Open a request only to
          resolve a support or technical issue for that website. Every opened request is logged with your name. Requests are deleted automatically
          12 months after they are sent.
        </p>
      </div>

      <nav aria-label="Status" className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        {[undefined, ...INQUIRY_STATUSES].map((s) => (
          <Link
            key={s ?? "all"}
            href={href({ status: s, page: undefined, open: undefined })}
            className={cn("shrink-0 rounded-xl border px-4 py-2 text-sm", status === s ? "border-ink bg-card font-semibold" : "border-line bg-card text-muted-foreground")}
          >
            {s ? INQUIRY_STATUS_LABEL[s] : "All"}
          </Link>
        ))}
        {(isObjectId(doctor) || isObjectId(site)) && (
          <Link href="/admin/requests" className="shrink-0 rounded-xl border border-line bg-card px-4 py-2 text-sm text-muted-foreground">
            All websites
          </Link>
        )}
      </nav>

      {opened && (
        <section aria-labelledby="opened-title" className="rounded-xl border border-ink/20 bg-card p-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="opened-title" className="font-display text-lg font-semibold text-ink">
              Request to {websiteOf(opened).name}
            </h2>
            <Link href={href({ open: undefined })} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-ink">
              <EyeOff className="size-4" aria-hidden /> Hide details
            </Link>
          </div>
          <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {(
              [
                ["Patient", opened.name],
                ["Phone", opened.phone],
                ["Email", opened.email],
                ["Doctor asked for", opened.doctorName],
                ["Clinic", opened.clinicName],
                ["Preferred", preferredLabel(opened.preferredDate, opened.preferredTime)],
                ["Sent", formatDateTime(opened.createdAt)],
                ["Status", INQUIRY_STATUS_LABEL[opened.status]],
              ] as [string, string | undefined][]
            )
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium text-ink">{v}</dd>
                </div>
              ))}
          </dl>
          {opened.message && <p className="mt-3 rounded-lg bg-paper p-3 text-sm text-body">{opened.message}</p>}
          <p className="mt-3 text-xs text-muted-foreground">This view was logged.</p>
        </section>
      )}

      {rows.length === 0 ? (
        <EmptyState icon={CalendarCheck} title={status || doctor || site ? "No requests match" : "No appointment requests yet"} description="Requests sent from doctor, clinic and hospital websites appear here." />
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-card shadow-soft">
          {rows.map((r) => {
            const w = websiteOf(r);
            return (
              <li key={String(r._id)} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                    <Link href={w.href} className="hover:underline">
                      {w.name}
                    </Link>
                    <Pill tone={TONE[r.status]}>{INQUIRY_STATUS_LABEL[r.status]}</Pill>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {[initials(r.name), maskPhone(r.phone), preferredLabel(r.preferredDate, r.preferredTime), formatDateTime(r.createdAt)].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <Link
                  prefetch={false}
                  href={href({ open: String(r._id) })}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-semibold text-ink hover:border-ink"
                >
                  <Eye className="size-4" aria-hidden /> Open (logged)
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <Pagination page={page} pageCount={Math.ceil(total / PAGE_SIZE)} total={total} />

      <section aria-labelledby="views-title" className="space-y-2">
        <h2 id="views-title" className="text-sm font-semibold text-ink">
          Recently opened requests
        </h2>
        {views.length === 0 ? (
          <p className="text-sm text-muted-foreground">No request has been opened yet.</p>
        ) : (
          <ul className="text-sm text-muted-foreground">
            {views.map((v) => (
              <li key={String(v._id)}>
                {v.actor?.name ?? "Someone"} · {formatDateTime(v.at)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
