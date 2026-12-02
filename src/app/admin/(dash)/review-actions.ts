"use server";

import { z } from "zod";
import { ActionError, adminAction, auditCtx } from "@/lib/admin/action";
import { ownsRecord } from "@/lib/admin/scope";
import type { CurrentAdmin } from "@/lib/auth/admin";
import { audit } from "@/lib/api/audit";
import { formatDate, toDateInput } from "@/lib/format";
import { sendEmail } from "@/lib/integrations/email";
import { displayPhone, hasPaymentDetails, paymentLines, setupPriceKey } from "@/lib/payments/upi";
import { createPreviewToken, PREVIEW_LINK_DAYS, previewUrl } from "@/lib/preview-link";
import { getSettings } from "@/lib/settings";
import { websiteUrl } from "@/lib/site";
import { ensureUid } from "@/lib/uid";
import { DoctorProfile } from "@/models/DoctorProfile";
import { Establishment } from "@/models/Establishment";
import { Payment } from "@/models/Payment";

/**
 * The Review step's helpers, shared by the doctor, clinic and hospital
 * editors: the preview link sent for approval, this site's payments, and the
 * setup/renewal dates after a payment is recorded.
 */

const target = z.object({ kind: z.enum(["doctor", "site"]), id: z.string().regex(/^[a-f0-9]{24}$/i, "Invalid id.") });
const ADMINS = ["superadmin"] as const;

const digits = (s?: string) => (s ?? "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The doctor or site, its contact and UID (sales executives: only their own). */
async function who(kind: "doctor" | "site", id: string, admin: CurrentAdmin) {
  if (kind === "doctor") {
    const d = await DoctorProfile.findById(id)
      .select({ uid: 1, title: 1, firstName: 1, lastName: 1, displayName: 1, mobile: 1, whatsapp: 1, email: 1, ownerEmail: 1, salesAdminId: 1, plan: 1, status: 1, setupPaidAt: 1 })
      .lean();
    if (!d || !ownsRecord(admin, d)) throw new ActionError("This doctor no longer exists.");
    return {
      uid: await ensureUid(DoctorProfile as never, d, "doctor"),
      name: d.displayName || `${d.title || "Dr."} ${d.firstName} ${d.lastName}`,
      what: "website",
      phone: digits(d.whatsapp) || digits(d.mobile),
      email: d.ownerEmail || d.email || "",
      priceKey: setupPriceKey("doctor", d.plan),
      /** Already paid or live: the preview asks for no payment. */
      settled: Boolean(d.setupPaidAt) || d.status === "published",
    };
  }
  const e = await Establishment.findById(id)
    .select({ uid: 1, name: 1, kind: 1, contact: 1, contactPerson: 1, ownerEmail: 1, salesAdminId: 1, status: 1, setupPaidAt: 1 })
    .lean();
  if (!e || !ownsRecord(admin, e)) throw new ActionError("This clinic or hospital no longer exists.");
  return {
    uid: await ensureUid(Establishment as never, e, e.kind === "hospital" ? "hospital" : "clinic"),
    name: e.name,
    what: e.kind === "hospital" ? "hospital website" : "clinic website",
    phone: digits(e.contact?.whatsapp) || digits(e.contactPerson?.phone) || digits(e.contact?.phones?.[0]),
    email: e.ownerEmail || e.contactPerson?.email || e.contact?.email || "",
    priceKey: setupPriceKey(e.kind === "hospital" ? "hospital" : "clinic"),
    settled: Boolean(e.setupPaidAt) || e.status === "published",
  };
}

/**
 * The preview to send: a signed link, and the setup amount it asks for. The
 * amount is the plan's setup price from Settings; super admins may change it
 * (an agreed price), sales executives can't. No payment is asked for when the
 * site is already paid or live, or no payment details are saved in Settings.
 */
async function previewFor(kind: "doctor" | "site", id: string, admin: CurrentAdmin, amount?: number) {
  const [w, settings] = await Promise.all([who(kind, id, admin), getSettings()]);
  const pay = !w.settled && hasPaymentDetails(settings);
  const standard = settings.prices[w.priceKey];
  const due = pay ? (admin.role === "superadmin" && amount ? amount : standard) : undefined;
  const url = previewUrl(await createPreviewToken({ kind, id, ...(due ? { amount: due } : {}) }));
  return { w, url, due, standard, pay, settings };
}

/**
 * The preview message: check it and ask for changes, or approve on WhatsApp
 * and pay; we publish once the payment is received. `channel` = how it is
 * sent (a WhatsApp reply goes to the chat it came in).
 */
function messageFor(p: Awaited<ReturnType<typeof previewFor>>, channel: "whatsapp" | "email"): string {
  const { w, url, due, pay, settings } = p;
  const wa = displayPhone(settings.whatsappNumber);
  const replyTo = channel === "whatsapp" ? "here" : wa ? `on WhatsApp (${wa})` : "to this email";
  const head = [`Hello ${w.name},`, "", `Here is a preview of your ${w.what} and visiting card on MediReach:`, url, ""];
  const tail = ["", `The link works for ${PREVIEW_LINK_DAYS} days.`];
  if (!pay) return [...head, `Please check it and reply ${replyTo} to approve it, or tell us what to change.`, ...tail].join("\n");
  return [
    ...head,
    `Please check it. Want something changed? Reply ${replyTo} and tell us what.`,
    "",
    `Happy with it? Reply "Approved" ${replyTo} and make the setup payment:`,
    ...paymentLines(settings, due),
    "",
    "Then send us the payment screenshot. We publish your website once the payment is received, and send you its live link and your login.",
    ...tail,
  ].join("\n");
}

const amountField = z.number().int().min(1).max(1_000_000).optional();

/** A signed preview link, with who to send it to (WhatsApp number, email) and a ready message. */
export const createPreviewLinkAction = adminAction({ schema: target.extend({ amount: amountField }) }, async ({ kind, id, amount }, admin) => {
  const p = await previewFor(kind, id, admin, amount);
  return {
    url: p.url,
    name: p.w.name,
    phone: p.w.phone.length === 10 ? p.w.phone : "",
    email: p.w.email,
    message: messageFor(p, "whatsapp"),
    days: PREVIEW_LINK_DAYS,
    /** The setup payment the preview asks for (₹), if any, and the plan's standard price. */
    amount: p.due ?? null,
    standard: p.standard,
    canSetAmount: p.pay && admin.role === "superadmin",
    /** Why no payment is asked for: already paid or live, or no payment details in Settings. */
    noPayment: p.pay ? null : p.w.settled ? ("settled" as const) : ("no_details" as const),
  };
});

/** The message as email HTML: paragraphs, with the preview link as a button. */
function messageHtml(text: string, url: string): string {
  const paras = text.split(/\n{2,}/).map((para) =>
    para === url
      ? `<p><a href="${esc(url)}" style="display:inline-block;background:#0E7C7B;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Open the preview</a></p>`
      : `<p>${para.split("\n").map((l) => (l === url ? `<a href="${esc(l)}">${esc(l)}</a>` : esc(l))).join("<br>")}</p>`,
  );
  return `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#0a3f3f">\n${paras.join("\n")}\n<p>MediReach</p></div>`;
}

/** Email the preview link (to the address typed, usually the owner's). */
export const emailPreviewLinkAction = adminAction(
  { schema: target.extend({ to: z.string().trim().toLowerCase().email("Enter a valid email address."), amount: amountField }) },
  async ({ kind, id, to, amount }, admin) => {
    const p = await previewFor(kind, id, admin, amount);
    // The URL on a line of its own becomes the button.
    const text = messageFor(p, "email");
    const html = messageHtml(text.replace(`:\n${p.url}\n`, `:\n\n${p.url}\n`), p.url);
    const res = await sendEmail({ to, subject: `Preview of your ${p.w.what} – MediReach`, html, text });
    if (!res.ok) throw new ActionError("The email couldn't be sent. Copy the link and send it on WhatsApp instead.");
    await audit(auditCtx(admin), kind === "doctor" ? "doctor.preview_link.email" : "site.preview_link.email", {
      entity: kind === "doctor" ? "DoctorProfile" : "Establishment",
      entityId: id,
      diff: { to, ...(p.due ? { amount: p.due } : {}) },
    });
    return { to };
  },
);

/** This doctor's or site's payments, newest first, and the setup/renewal dates they set. */
export const reviewPaymentsAction = adminAction({ schema: target, roles: ADMINS }, async ({ kind, id }) => {
  const filter = kind === "doctor" ? { doctorId: id } : { $or: [{ establishmentId: id }, { hospitalId: id }] };
  const [payments, doc] = await Promise.all([
    Payment.find(filter).sort({ date: -1 }).limit(20).select({ amount: 1, date: 1, purpose: 1, mode: 1, invoiceNo: 1 }).lean(),
    kind === "doctor"
      ? DoctorProfile.findById(id).select({ setupPaidAt: 1, renewalDueDate: 1, renewalStatus: 1, renewalPrice: 1 }).lean()
      : Establishment.findById(id).select({ setupPaidAt: 1, renewalDueDate: 1, renewalStatus: 1, renewalPrice: 1 }).lean(),
  ]);
  if (!doc) throw new ActionError("Not found.");
  return {
    payments: payments.map((p) => ({ id: String(p._id), amount: p.amount, date: formatDate(p.date), purpose: String(p.purpose), mode: p.mode, invoiceNo: p.invoiceNo ?? "" })),
    business: {
      setupPaidAt: toDateInput(doc.setupPaidAt),
      renewalDueDate: toDateInput(doc.renewalDueDate),
      renewalStatus: doc.renewalStatus,
      renewalPrice: doc.renewalPrice ?? undefined,
    },
  };
});

/** The live address once published: the website (own domain or subdomain), which every live site has. */
async function liveUrlOf(kind: "doctor" | "site", id: string): Promise<string> {
  const d =
    kind === "doctor"
      ? await DoctorProfile.findById(id).select({ status: 1, subdomain: 1, ownDomain: 1, slug: 1, citySlug: 1 }).lean()
      : await Establishment.findById(id).select({ status: 1, kind: 1, subdomain: 1, ownDomain: 1, slug: 1, citySlug: 1 }).lean();
  if (!d) throw new ActionError("Not found.");
  if (d.status !== "published" || !d.slug || !d.citySlug) throw new ActionError("Publish first, then send the live link.");
  const siteKind = kind === "doctor" ? "doctor" : "kind" in d && d.kind === "hospital" ? "hospital" : "clinic";
  return websiteUrl({ kind: siteKind, citySlug: d.citySlug, slug: d.slug, subdomain: d.subdomain, ownDomain: d.ownDomain });
}

const liveMessageFor = (name: string, what: string, url: string, uid: string) =>
  `Hello ${name},\n\nYour ${what} is now live on MediReach:\n${url}\n\nYour website UID: ${uid}\nPlease save it. Quote it whenever you contact us, and we can find your website at once.\n\nPlease open it and check everything. You can update everything on it yourself from your dashboard, and share this link with your patients, on WhatsApp and on social media.`;

/** The live link, with who to send it to (WhatsApp number, email) and a ready message. */
export const createLiveLinkAction = adminAction({ schema: target }, async ({ kind, id }, admin) => {
  const [w, url] = await Promise.all([who(kind, id, admin), liveUrlOf(kind, id)]);
  return { url, name: w.name, phone: w.phone.length === 10 ? w.phone : "", email: w.email, message: liveMessageFor(w.name, w.what, url, w.uid) };
});

/** Email the live link (to the address typed, usually the owner's). */
export const emailLiveLinkAction = adminAction(
  { schema: target.extend({ to: z.string().trim().toLowerCase().email("Enter a valid email address.") }) },
  async ({ kind, id, to }, admin) => {
    const [w, url] = await Promise.all([who(kind, id, admin), liveUrlOf(kind, id)]);
    const text = liveMessageFor(w.name, w.what, url, w.uid);
    const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#0a3f3f">
<p>Hello ${esc(w.name)},</p>
<p>Your ${esc(w.what)} is now live on MediReach.</p>
<p><a href="${esc(url)}" style="display:inline-block;background:#0E7C7B;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Open your ${esc(w.what)}</a></p>
<p>${esc(url)}</p>
<p style="padding:12px 16px;background:#ECF6F5;border-radius:8px">Your website UID: <strong style="font-family:monospace;font-size:16px">${esc(w.uid)}</strong><br>Please save it. Quote it whenever you contact us, and we can find your website at once.</p>
<p>Please open it and check everything. You can share this link with your patients, on WhatsApp and on social media.</p>
<p>MediReach</p></div>`;
    const res = await sendEmail({ to, subject: `Your ${w.what} is live – MediReach`, html, text });
    if (!res.ok) throw new ActionError("The email couldn't be sent. Copy the link and send it on WhatsApp instead.");
    await audit(auditCtx(admin), kind === "doctor" ? "doctor.live_link.email" : "site.live_link.email", { entity: kind === "doctor" ? "DoctorProfile" : "Establishment", entityId: id, diff: { to } });
    return { to };
  },
);
