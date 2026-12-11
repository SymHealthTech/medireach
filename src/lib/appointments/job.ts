import "server-only";
import { connectToDatabase } from "@/lib/db";
import { sendEmail } from "@/lib/integrations/email";
import { RETENTION_YEARS, addMonths, istDay, monthLabel, retentionCutoffDay } from "@/lib/appointments/constants";
import { buildPracticeExport } from "@/lib/appointments/export";
import { loadPractice, type Practice } from "@/lib/appointments/practice";
import { Appointment } from "@/models/Appointment";
import { Patient } from "@/models/Patient";
import { PatientDataReport, type ReportKind } from "@/models/PatientDataReport";

/**
 * Daily patient-data job (Vercel Cron → /api/cron/patient-data):
 *
 * 1. Deletion: visits older than RETENTION_YEARS (by month) are deleted,
 *    each month only after a final Excel copy of it was emailed to the
 *    practice. If that email keeps failing, the month is deleted anyway two
 *    months later, so nothing is kept much past the limit. Patients with no
 *    visits left go too.
 * 2. Monthly: last month's visits, patients and fees as Excel.
 * 3. Yearly (January): a full copy of everything kept, with a warning about
 *    what will be deleted during the year.
 *
 * Every email is logged in PatientDataReport, so re-runs never repeat one;
 * the run stops early when its time is nearly up and carries on next day.
 */

export interface JobResult {
  practices: number;
  sent: { practice: string; kind: ReportKind; period: string; ok: boolean }[];
  deletedVisits: number;
  deletedPatients: number;
  stoppedEarly: boolean;
}

const LIMIT_MS = 45_000;

export async function runPatientDataJob(opts: { now?: Date; dryRun?: boolean; budgetMs?: number } = {}): Promise<JobResult> {
  await connectToDatabase();
  const started = Date.now();
  const today = istDay(opts.now ?? new Date());
  const thisMonth = today.slice(0, 7);
  const lastMonth = addMonths(thisMonth, -1);
  const cutoff = retentionCutoffDay(today);
  const result: JobResult = { practices: 0, sent: [], deletedVisits: 0, deletedPatients: 0, stoppedEarly: false };
  const keys = (await Appointment.distinct("practice")) as string[];
  result.practices = keys.length;

  for (const key of keys) {
    if (Date.now() - started > (opts.budgetMs ?? LIMIT_MS)) {
      result.stoppedEarly = true;
      break;
    }
    const practice = await loadPractice(key);

    // 1. Deletion of months past the retention limit.
    const oldMonths = (
      await Appointment.aggregate<{ _id: string }>([{ $match: { practice: key, day: { $lt: cutoff } } }, { $group: { _id: { $substrCP: ["$day", 0, 7] } } }, { $sort: { _id: 1 } }])
    ).map((m) => m._id);
    for (const month of oldMonths) {
      const logged = await PatientDataReport.exists({ practice: key, kind: "purge", period: month });
      let ok = Boolean(logged) || !practice?.email;
      if (!logged && practice?.email) {
        ok = await send(practice, "purge", month, { from: `${month}-01`, to: `${month}-31`, label: monthLabel(month) }, opts.dryRun, result);
      }
      const overdue = month < addMonths(cutoff.slice(0, 7), -2);
      if ((ok || overdue) && !opts.dryRun) {
        const del = await Appointment.deleteMany({ practice: key, day: { $gte: `${month}-01`, $lte: `${month}-31` } });
        result.deletedVisits += del.deletedCount;
        if (!logged && !practice?.email) await log(key, "purge", month, undefined, del.deletedCount);
      }
    }
    if (oldMonths.length && !opts.dryRun) {
      const stale = await Patient.find({ practice: key, $or: [{ lastVisitDay: { $lt: cutoff } }, { lastVisitDay: { $exists: false } }] }).select({ _id: 1 }).lean();
      const ids = stale.map((p) => p._id);
      const still = new Set((await Appointment.distinct("patientId", { practice: key, patientId: { $in: ids } })).map(String));
      const gone = ids.filter((id) => !still.has(String(id)));
      if (gone.length) result.deletedPatients += (await Patient.deleteMany({ practice: key, _id: { $in: gone } })).deletedCount;
    }

    if (!practice?.email) continue;

    // 2. Last month's report.
    if (!(await PatientDataReport.exists({ practice: key, kind: "monthly", period: lastMonth }))) {
      const visits = await Appointment.countDocuments({ practice: key, day: { $gte: `${lastMonth}-01`, $lte: `${lastMonth}-31` } });
      if (visits > 0) await send(practice, "monthly", lastMonth, { from: `${lastMonth}-01`, to: `${lastMonth}-31`, label: monthLabel(lastMonth) }, opts.dryRun, result);
    }

    // 3. January: full copy of everything kept.
    const lastYear = String(Number(today.slice(0, 4)) - 1);
    if (thisMonth.endsWith("-01") && !(await PatientDataReport.exists({ practice: key, kind: "yearly", period: lastYear }))) {
      if (await Appointment.exists({ practice: key })) await send(practice, "yearly", lastYear, { label: `All records to ${lastYear}` }, opts.dryRun, result);
    }
  }
  return result;
}

async function log(practice: string, kind: ReportKind, period: string, to: string | undefined, visits: number) {
  await PatientDataReport.updateOne({ practice, kind, period }, { $setOnInsert: { practice, kind, period, ...(to ? { to } : {}), visits, sentAt: new Date() } }, { upsert: true });
}

async function send(practice: Practice, kind: ReportKind, period: string, range: { from?: string; to?: string; label: string }, dryRun: boolean | undefined, result: JobResult): Promise<boolean> {
  if (dryRun) {
    result.sent.push({ practice: practice.key, kind, period, ok: true });
    return false;
  }
  const file = await buildPracticeExport(practice, range);
  const msg = reportEmail(practice, kind, period, file.visits, file.patients);
  const res = await sendEmail({ to: practice.email!, ...msg, attachments: [{ filename: file.filename, content: file.buffer }] });
  result.sent.push({ practice: practice.key, kind, period, ok: res.ok });
  if (res.ok) await log(practice.key, kind, period, practice.email, file.visits);
  return res.ok;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** The three report emails. Exported for tests. */
export function reportEmail(practice: Pick<Practice, "name">, kind: ReportKind, period: string, visits: number, patients: number): { subject: string; html: string; text: string } {
  const counts = `${visits} visit${visits === 1 ? "" : "s"}, ${patients} patient${patients === 1 ? "" : "s"}`;
  let subject: string;
  let lines: string[];
  let warning = "";
  if (kind === "monthly") {
    subject = `Your patients for ${monthLabel(period)} (Excel)`;
    lines = [`Attached is ${monthLabel(period)} from your MediReach appointment system: ${counts}, with fees and payments.`, "Please save it with your clinic records."];
  } else if (kind === "yearly") {
    const nextYear = Number(period) + 1;
    subject = `Please download: full copy of your patient records (${period})`;
    lines = [`Attached is a full copy of every patient record we keep for you (${counts}), with fees and payments.`];
    warning = `We keep records for ${RETENTION_YEARS} years only. During ${nextYear}, records from ${nextYear - RETENTION_YEARS} will be deleted month by month. Please download this file and keep it safe: we can't recover deleted records.`;
  } else {
    subject = `Final copy: patient records from ${monthLabel(period)} are being deleted`;
    lines = [`Records from ${monthLabel(period)} are now ${RETENTION_YEARS} years old and are being deleted from MediReach, as our privacy policy says.`, `This is your final copy (${counts}).`];
    warning = "Please download the attached file now and keep it with your clinic records. After deletion we can't send it again.";
  }
  const text = [`Hello ${practice.name},`, "", ...lines, ...(warning ? ["", `IMPORTANT: ${warning}`] : []), "", "The file has names, age, gender, area, mobile, visit type and fees only. Keep it private.", "", "MediReach"].join("\n");
  const html =
    `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:560px;margin:auto;color:#1f2933">` +
    `<div style="background:#0a3f3f;color:#fff;padding:20px 24px;border-radius:14px 14px 0 0"><div style="font-size:12px;opacity:.75;letter-spacing:.08em;text-transform:uppercase">Appointment system</div><div style="font-size:20px;font-weight:700;margin-top:4px">${esc(subject)}</div></div>` +
    `<div style="border:1px solid #e5e7eb;border-top:0;padding:20px 24px;border-radius:0 0 14px 14px">` +
    `<p>Hello ${esc(practice.name)},</p>` +
    lines.map((l) => `<p>${esc(l)}</p>`).join("") +
    (warning ? `<p style="background:#fff4e8;border:1px solid #f2994a;border-radius:10px;padding:12px 14px;color:#1f2933"><strong>Important:</strong> ${esc(warning)}</p>` : "") +
    `<p style="font-size:13px;color:#5b6573">The file has names, age, gender, area, mobile, visit type and fees only. Keep it private.</p>` +
    `</div><p style="font-size:12px;color:#5b6573;text-align:center">MediReach · medireach.co.in</p></div>`;
  return { subject, html, text };
}
