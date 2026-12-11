import "server-only";
import { connectToDatabase } from "@/lib/db";
import { GENDER_LABEL, PAYMENT_MODE_LABEL, STATUS_LABEL, istDay } from "@/lib/appointments/constants";
import type { Practice } from "@/lib/appointments/practice";
import { toPatientRow } from "@/lib/appointments/service";
import { buildXlsx, type Cell } from "@/lib/appointments/xlsx";
import { Appointment } from "@/models/Appointment";
import { Patient } from "@/models/Patient";

/**
 * The practice's patient data as an Excel file, for a range of visit days
 * (inclusive "YYYY-MM-DD"; no range = everything kept). Four sheets:
 * Summary, Visits, Payments and Patients. Used by the dashboard's download
 * button and the monthly / yearly / before-deletion emails.
 */

export interface PracticeExport {
  buffer: Buffer;
  filename: string;
  visits: number;
  patients: number;
}

const slug = (s: string) => s.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "practice";

export async function buildPracticeExport(practice: Practice, opts: { from?: string; to?: string; label: string }): Promise<PracticeExport> {
  await connectToDatabase();
  const range = opts.from || opts.to ? { ...(opts.from ? { $gte: opts.from } : {}), ...(opts.to ? { $lte: opts.to } : {}) } : undefined;
  const visits = await Appointment.find({ practice: practice.key, ...(range ? { day: range } : {}) })
    .sort({ day: 1, token: 1 })
    .lean();
  const patientIds = [...new Set(visits.map((v) => String(v.patientId)))];
  const patients = await Patient.find({ practice: practice.key, _id: { $in: patientIds } }).sort({ no: 1 }).lean();
  const byId = new Map(patients.map((p) => [String(p._id), toPatientRow(p)]));
  const firstVisit = new Map<string, string>();
  const visitCount = new Map<string, number>();
  for (const v of visits) {
    const k = String(v.patientId);
    if (!firstVisit.has(k)) firstVisit.set(k, v.day);
    if (v.status !== "cancelled") visitCount.set(k, (visitCount.get(k) ?? 0) + 1);
  }

  const counted = visits.filter((v) => v.status !== "cancelled");
  const fees = counted.reduce((n, v) => n + (v.fee ?? 0), 0);
  const paidOnVisits = counted.reduce((n, v) => n + (v.paid ?? 0), 0);
  const payments = visits.flatMap((v) => (v.payments ?? []).map((p) => ({ v, p }))).filter(({ p }) => !range || ((!opts.from || p.day >= opts.from) && (!opts.to || p.day <= opts.to)));
  const collected = payments.reduce((n, { p }) => n + p.amount, 0);

  const summary: Cell[][] = [
    ["Item", "Value"],
    ["Practice", practice.name],
    ["Period", opts.label],
    ["Created on", istDay()],
    ["Visits (not cancelled)", counted.length],
    ["Cancelled", visits.length - counted.length],
    ["Patients", byId.size],
    ["Fees (₹)", fees],
    ["Paid on these visits (₹)", paidOnVisits],
    ["Balance due (₹)", Math.max(0, fees - paidOnVisits)],
    ["Income received in this period (₹)", collected],
    ["Note", "Patient details only (name, age, gender, area, mobile). No medical information is kept by MediReach."],
  ];

  const visitRows: Cell[][] = [
    ["Date", "Token", "Patient no", "Name", "Age", "Gender", "Mobile", "Address", "Appointment for", ...(practice.kind === "site" ? ["Doctor"] : []), "Status", "Source", "Fee (₹)", "Paid (₹)", "Balance (₹)"],
    ...visits.map((v) => {
      const p = byId.get(String(v.patientId));
      return [
        v.day,
        v.token,
        p ? `P-${String(p.no).padStart(4, "0")}` : "",
        p?.name ?? "(removed)",
        p?.age,
        p?.gender ? GENDER_LABEL[p.gender] : "",
        p?.phone,
        p?.address,
        v.type,
        ...(practice.kind === "site" ? [v.doctorName] : []),
        STATUS_LABEL[v.status],
        v.source === "online" ? "Website" : "Desk",
        v.fee ?? 0,
        v.paid ?? 0,
        Math.max(0, (v.fee ?? 0) - (v.paid ?? 0)),
      ] as Cell[];
    }),
  ];

  const paymentRows: Cell[][] = [
    ["Date received", "Visit date", "Token", "Patient no", "Name", "Amount (₹)", "Mode", "Entered by"],
    ...payments
      .sort((a, b) => a.p.day.localeCompare(b.p.day))
      .map(({ v, p }) => {
        const pt = byId.get(String(v.patientId));
        return [p.day, v.day, v.token, pt ? `P-${String(pt.no).padStart(4, "0")}` : "", pt?.name ?? "", p.amount, PAYMENT_MODE_LABEL[p.mode], p.by] as Cell[];
      }),
  ];

  const patientRows: Cell[][] = [
    ["Patient no", "Name", "Age", "Gender", "Mobile", "Address", "First visit in period", "Visits in period"],
    ...[...byId.values()].map((p) => [`P-${String(p.no).padStart(4, "0")}`, p.name, p.age, p.gender ? GENDER_LABEL[p.gender] : "", p.phone, p.address, firstVisit.get(p.id), visitCount.get(p.id) ?? 0] as Cell[]),
  ];

  const buffer = buildXlsx([
    { name: "Summary", rows: summary, widths: [34, 60] },
    { name: "Visits", rows: visitRows, widths: [12, 7, 11, 26, 6, 9, 13, 26, 20, ...(practice.kind === "site" ? [22] : []), 11, 9, 10, 10, 11] },
    { name: "Payments", rows: paymentRows, widths: [14, 12, 7, 11, 26, 11, 9, 18] },
    { name: "Patients", rows: patientRows, widths: [11, 26, 6, 9, 13, 26, 20, 15] },
  ]);
  return { buffer, filename: `${slug(practice.name)}-patients-${slug(opts.label)}.xlsx`, visits: counted.length, patients: byId.size };
}
