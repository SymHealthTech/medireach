"use server";

import { after } from "next/server";
import { headers } from "next/headers";
import { Types } from "mongoose";
import { clientIpFrom, hitRateLimit } from "@/lib/api/rate-limit";
import { connectToDatabase } from "@/lib/db";
import { formatPhone } from "@/lib/phone";
import { preferredLabel, SITE_INQUIRY_FIELDS, siteInquirySchema, type InquiryFormState } from "@/lib/inquiries";
import { sendEmail } from "@/lib/integrations/email";
import { PUBLISHED_ROUTABLE } from "@/lib/public/data";
import { absUrl } from "@/lib/site";
import { Establishment } from "@/models/Establishment";
import { Inquiry } from "@/models/Inquiry";
import { addOnlineBooking } from "@/lib/appointments/service";
import { practiceKey } from "@/lib/appointments/practice";

/**
 * Appointment form on clinic / hospital sites. Same rules as the doctor form
 * (inquiry-actions.ts): zod, honeypot, rate limits, saved as an Inquiry for
 * the owner's account (/account/site/{id}/inquiries) and emailed to the
 * owner. An email failure never loses the request.
 *
 * Demo sites send `demo-site-{key}` and are accepted without storing.
 */

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendSiteInquiryAction(_prev: InquiryFormState, formData: FormData): Promise<InquiryFormState> {
  const raw = Object.fromEntries(SITE_INQUIRY_FIELDS.map((k) => [k, formData.get(k) ?? undefined]));
  const values = Object.fromEntries(
    ["name", "phone", "email", "doctorName", "preferredDate", "preferredTime", "message"].map((k) => [k, typeof raw[k] === "string" ? raw[k].slice(0, 1000) : ""]),
  );
  const parsed = siteInquirySchema.safeParse(raw);
  if (!parsed.success) {
    // A filled honeypot gets a quiet "success" so bots learn nothing.
    if (parsed.error.issues.some((i) => i.path[0] === "website")) return { ok: true };
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { error: "Please check the highlighted fields.", fieldErrors, values };
  }
  const input = parsed.data;
  if (input.siteId.startsWith("demo-site-")) return { ok: true, demo: true };

  const ip = clientIpFrom(await headers());
  const [byIp, byPhone] = await Promise.all([
    hitRateLimit(`inquiry:ip:${ip}`, 6, 60 * 60_000),
    hitRateLimit(`inquiry:phone:${input.siteId}:${input.phone}`, 3, 24 * 60 * 60_000),
  ]);
  if (!byIp.allowed || !byPhone.allowed) {
    return { error: "Your request has already reached the clinic. They will call you back soon, or you can call the clinic directly.", values };
  }

  await connectToDatabase();
  const site = Types.ObjectId.isValid(input.siteId)
    ? await Establishment.findOne({ _id: new Types.ObjectId(input.siteId), ...PUBLISHED_ROUTABLE, renewalStatus: { $ne: "lapsed" } })
        .select({ name: 1, kind: 1, ownerEmail: 1, "contact.email": 1 })
        .lean()
    : null;
  if (!site) return { error: "This page can't take requests right now. Please call the clinic instead.", values };

  const inquiry = await Inquiry.create({
    siteId: site._id,
    name: input.name,
    phone: input.phone,
    ...(input.email ? { email: input.email } : {}),
    ...(input.doctorName ? { doctorName: input.doctorName } : {}),
    ...(input.preferredDate ? { preferredDate: input.preferredDate } : {}),
    ...(input.preferredTime ? { preferredTime: input.preferredTime } : {}),
    ...(input.message ? { message: input.message } : {}),
    status: "new",
    via: "site",
  });

  // Straight into the clinic's/hospital's appointment queue for that day.
  await addOnlineBooking({
    practice: practiceKey("site", site._id),
    inquiryId: inquiry._id,
    name: input.name,
    phone: input.phone,
    ...(input.preferredDate ? { preferredDate: input.preferredDate } : {}),
    ...(input.preferredTime ? { preferredTime: input.preferredTime } : {}),
    ...(input.doctorName ? { doctorName: input.doctorName } : {}),
  });

  const to = site.ownerEmail || site.contact?.email;
  if (to) {
    const when = preferredLabel(input.preferredDate, input.preferredTime);
    const wa = `https://wa.me/91${input.phone}?text=${encodeURIComponent(`Hello ${input.name}, this is ${site.name} about your appointment request.`)}`;
    const rows: [string, string | undefined][] = [
      ["Name", input.name],
      ["Mobile", formatPhone(`91${input.phone}`)],
      ["Email", input.email],
      ["Doctor", input.doctorName],
      ["Preferred", when || undefined],
      ["Message", input.message],
    ];
    const accountUrl = absUrl(`/account/site/${String(site._id)}/inquiries`);
    after(async () => {
      const res = await sendEmail({
        to,
        subject: `New appointment request from ${input.name}`,
        text: `${rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nCall: +91${input.phone}\nWhatsApp: ${wa}\nAll requests: ${accountUrl}`,
        html:
          `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:560px;margin:auto;color:#1c2a3a">` +
          `<div style="background:#0e2a5a;color:#fff;padding:20px 24px;border-radius:14px 14px 0 0"><div style="font-size:13px;opacity:.75;letter-spacing:.08em;text-transform:uppercase">${escapeHtml(site.name)} · website</div><div style="font-size:20px;font-weight:700;margin-top:4px">New appointment request</div></div>` +
          `<div style="border:1px solid #dfe7f1;border-top:0;padding:20px 24px;border-radius:0 0 14px 14px">` +
          `<table style="font-size:15px;border-collapse:collapse;width:100%">` +
          rows
            .filter(([, v]) => v)
            .map(([k, v]) => `<tr><td style="padding:8px 16px 8px 0;color:#5a6b80;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:8px 0;white-space:pre-wrap">${escapeHtml(v!)}</td></tr>`)
            .join("") +
          `</table>` +
          `<p style="margin:20px 0 0"><a href="tel:+91${input.phone}" style="display:inline-block;background:#1f5fbf;color:#fff;text-decoration:none;padding:10px 18px;border-radius:10px;font-weight:600">Call ${escapeHtml(input.name)}</a> ` +
          `<a href="${wa}" style="display:inline-block;background:#1f9d55;color:#fff;text-decoration:none;padding:10px 18px;border-radius:10px;font-weight:600;margin-left:6px">WhatsApp</a></p>` +
          `<p style="margin:20px 0 0;font-size:14px"><a href="${accountUrl}" style="color:#1f5fbf">See all requests in your account</a></p>` +
          `</div><p style="font-size:12px;color:#5a6b80;text-align:center">Sent from your website by MediReach. Please reply to the patient directly.</p></div>`,
      });
      if (res.ok) await Inquiry.updateOne({ _id: inquiry._id }, { $set: { emailedAt: new Date() } });
    });
  }
  return { ok: true };
}
