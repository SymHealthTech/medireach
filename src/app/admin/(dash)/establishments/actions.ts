"use server";

import type { Types } from "mongoose";
import type { OwnDomainLike } from "@/lib/site";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { syncIntakeForSite, welcomeSiteFor } from "@/lib/intake/site-status";
import { releaseOwnDomain } from "@/lib/domains/server";
import { ActionError, adminAction, auditCtx, fieldErrorsOf } from "@/lib/admin/action";
import { audit, shallowDiff } from "@/lib/api/audit";
import { assignSalesOwner } from "@/lib/admin/ownership";
import { clearEditUnlocks } from "@/lib/admin/edit-unlock";
import { assertPaidOrConfirmed } from "@/lib/admin/payment-gate";
import { assertCanDelete, assertCanEdit, assertOwned, isSales } from "@/lib/admin/scope";
import { hitRateLimit } from "@/lib/api/rate-limit";
import { sendLoginLink } from "@/lib/auth/login-link";
import { ESTABLISHMENT_KINDS, type AdminRole } from "@/lib/constants";
import { sectionPayload, sectionSchemas, STEPS, type EstablishmentForm, type StepKey } from "@/lib/establishments/form";
import { syncDoctorLinksFromEstablishment } from "@/lib/establishments/links";
import { applySection, docToForm, ensureSubdomain, ensureUrlKeys, publishProblems, scanEstablishment, urlKeyAvailable } from "@/lib/establishments/server";
import { CACHE_TAGS } from "@/lib/public/tags";
import { getSettings } from "@/lib/settings";
import { SLUG_RE, subdomainError } from "@/lib/slug";
import { sitePath } from "@/lib/site";
import { RESERVED_SUBDOMAINS } from "@/config/reserved";
import { DoctorProfile } from "@/models/DoctorProfile";
import { Establishment } from "@/models/Establishment";
import { Inquiry } from "@/models/Inquiry";
import { deletePracticeData } from "@/lib/appointments/service";
import { practiceKey } from "@/lib/appointments/practice";
import { ensureUid } from "@/lib/uid";
import { DEFAULT_CLINIC_THEME, DEFAULT_HOSPITAL_THEME } from "@/themes/specialty";

const id = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid id.");
const stepKeys = STEPS.map((s) => s.key) as [StepKey, ...StepKey[]];

async function load(establishmentId: string) {
  const doc = await Establishment.findById(establishmentId);
  if (!doc) throw new ActionError("Clinic or hospital not found.");
  return doc;
}

type Route = { kind: "clinic" | "hospital"; citySlug?: string; slug?: string };

/** The site pages (old address too, if it changed), anything listing clinics/hospitals, and doctor pages ("Practises at"). */
function revalidatePublic(...routes: Route[]) {
  revalidateTag(CACHE_TAGS.establishments);
  revalidateTag(CACHE_TAGS.doctors);
  for (const r of routes) {
    if (!r.citySlug || !r.slug) continue;
    const path = sitePath({ kind: r.kind, citySlug: r.citySlug, slug: r.slug });
    revalidatePath(path); // the MediReach listing
    revalidatePath(`${path}/website`); // the website on the subdomain
  }
}

const linkedDoctorIds = (f: EstablishmentForm) => f.doctors.map((d) => d.doctorProfileId).filter(Boolean);

export interface EstablishmentSaveResult {
  id: string;
  form: EstablishmentForm;
  savedAt: string;
}

/** Autosave one step. Creates the draft on the first save of "basics". */
export const saveEstablishmentSectionAction = adminAction(
  {
    schema: z.object({
      id: id.optional(),
      kind: z.enum(ESTABLISHMENT_KINDS).optional(),
      step: z.enum(stepKeys),
      data: z.unknown(),
    }),
  },
  async ({ id: establishmentId, kind, step, data }, admin): Promise<EstablishmentSaveResult> => {
    const parsed = sectionSchemas[step].safeParse(data);
    if (!parsed.success) {
      const fieldErrors = fieldErrorsOf(parsed.error);
      throw new ActionError(Object.values(fieldErrors)[0] ?? "Please check this step.", fieldErrors);
    }

    let doc;
    if (establishmentId) {
      doc = await load(establishmentId);
      // Sales executives: only their own sites; a live site needs the owner's code first.
      await assertCanEdit(admin, doc, "site");
    } else {
      if (step !== "basics") throw new ActionError("Start with the name.");
      const k = kind ?? "clinic";
      doc = new Establishment({ kind: k, plan: k, name: "x", status: "draft", themeKey: k === "hospital" ? DEFAULT_HOSPITAL_THEME : DEFAULT_CLINIC_THEME });
    }

    const before = docToForm(doc.toObject());
    const oldRoute: Route = { kind: doc.kind, citySlug: doc.citySlug, slug: doc.slug };
    await applySection(doc, step, parsed.data as never, admin);
    if (isSales(admin) || step === "business") await assignSalesOwner(doc, admin);
    await ensureUrlKeys(doc);
    const settings = await getSettings();
    const issues = scanEstablishment(doc, settings.bannedPhrases);
    if (doc.status === "published") {
      const problems = publishProblems(doc, issues);
      if (problems.length > 0) {
        const fieldErrors = Object.fromEntries(issues.map((i) => [i.field, `Not allowed: "${i.phrase}"`]));
        throw new ActionError(`Not saved — this site is live and the change would break the rules: ${problems.join("; ")}.`, fieldErrors);
      }
    }
    doc.compliance.issues = issues;
    doc.compliance.lastScanAt = new Date();
    await doc.save();

    const after = docToForm(doc.toObject());
    const isNew = !establishmentId;
    await audit(auditCtx(admin), isNew ? `${doc.kind}.create` : `${doc.kind}.update.${step}`, {
      entity: "Establishment",
      entityId: doc._id,
      diff: isNew
        ? { name: after.name }
        : shallowDiff((sectionPayload(step, before) ?? {}) as Record<string, unknown>, (sectionPayload(step, after) ?? {}) as Record<string, unknown>),
    });
    if (step === "doctors") await syncDoctorLinksFromEstablishment(doc._id, linkedDoctorIds(before), linkedDoctorIds(after));
    if (doc.status === "published") revalidatePublic(oldRoute, { kind: doc.kind, citySlug: doc.citySlug, slug: doc.slug });

    return { id: String(doc._id), form: after, savedAt: new Date().toISOString() };
  },
);

/** Live availability check for the SEO step. */
export const checkEstablishmentUrlKeyAction = adminAction(
  {
    schema: z.object({
      id: id.optional(),
      kind: z.enum(["slug", "shortSlug", "subdomain"]),
      value: z.string().trim().toLowerCase().max(100),
      citySlug: z.string().max(60).optional(),
    }),
  },
  async ({ id: establishmentId, kind, value, citySlug }) => {
    if (!value) return { available: false, message: "Required." };
    if (kind === "subdomain") {
      const err = (RESERVED_SUBDOMAINS as readonly string[]).includes(value) ? "That name is reserved." : subdomainError(value);
      if (err) return { available: false, message: err };
    } else if (!SLUG_RE.test(value)) {
      return { available: false, message: "Use lowercase letters, numbers and hyphens." };
    }
    if (kind === "shortSlug" && value.startsWith("dr-")) return { available: false, message: 'Links starting with "dr-" are for doctors.' };
    const available = await urlKeyAvailable(kind, value, { excludeId: establishmentId, citySlug });
    return { available, message: available ? "Available" : "Already taken" };
  },
);

/** Publish (super admin only); without a recorded payment it asks for `allowUnpaid` first (see doctors/actions). */
export const publishEstablishmentAction = adminAction({ schema: z.object({ id, allowUnpaid: z.boolean().optional() }), roles: ["superadmin"] }, async ({ id: establishmentId, allowUnpaid }, admin) => {
  const doc = await load(establishmentId);
  await ensureUrlKeys(doc);
  const settings = await getSettings();
  const issues = scanEstablishment(doc, settings.bannedPhrases);
  doc.compliance.issues = issues;
  doc.compliance.lastScanAt = new Date();
  const problems = publishProblems(doc, issues);
  if (problems.length > 0) {
    await doc.save();
    throw new ActionError(`Can't publish yet: ${problems.join("; ")}.`);
  }
  const wasPublished = doc.status === "published";
  if (!wasPublished) await assertPaidOrConfirmed("site", doc, allowUnpaid);
  const firstPublish = !doc.publishedAt;
  doc.status = "published";
  await ensureSubdomain(doc);
  doc.publishedAt = doc.publishedAt ?? new Date();
  await doc.save();
  await audit(auditCtx(admin), wasPublished ? `${doc.kind}.republish` : `${doc.kind}.publish`, {
    entity: "Establishment",
    entityId: doc._id,
    diff: { url: `/${doc.citySlug}/${doc.kind}/${doc.slug}` },
  });
  revalidatePublic({ kind: doc.kind, citySlug: doc.citySlug, slug: doc.slug });
  await syncIntakeForSite(doc._id, true);
  const welcome = firstPublish ? await welcomeOnFirstPublish(doc, admin) : undefined;
  return { form: docToForm(doc.toObject()), welcome };
});

/**
 * First publish: email the owner the welcome (website link, website form ref,
 * UID and login). Needs the owner's login email; never fails the publish.
 */
async function welcomeOnFirstPublish(
  doc: { _id: Types.ObjectId; kind: string; ownerEmail?: string; uid?: string; status: string; citySlug?: string; slug?: string; subdomain?: string; ownDomain?: OwnDomainLike | null },
  admin: Parameters<typeof auditCtx>[0],
): Promise<{ sent?: string; note?: string }> {
  const kind = doc.kind === "hospital" ? "hospital" : "clinic";
  if (!doc.ownerEmail) return { note: "No welcome email sent: save the owner's login email on the Business step, then use Send login email." };
  try {
    const sent = await sendLoginLink(doc.ownerEmail, {
      welcome: true,
      uid: await ensureUid(Establishment as never, doc, kind),
      site: await welcomeSiteFor({ _id: doc._id, kind, status: doc.status, citySlug: doc.citySlug, slug: doc.slug, subdomain: doc.subdomain, ownDomain: doc.ownDomain }),
    });
    if (!sent) return { note: "The welcome email couldn't be sent. Use Send login email on the Business step to try again." };
    await audit(auditCtx(admin), "establishment.send_login_email", { entity: "Establishment", entityId: doc._id, diff: { to: doc.ownerEmail, on: "first publish" } });
    return { sent: doc.ownerEmail };
  } catch (err) {
    console.error("[publish] welcome email failed", err);
    return { note: "The welcome email couldn't be sent. Use Send login email on the Business step to try again." };
  }
}

const statusChange = (to: "draft" | "review" | "suspended", action: string, roles?: readonly AdminRole[]) =>
  adminAction({ schema: z.object({ id }), ...(roles ? { roles } : {}) }, async ({ id: establishmentId }, admin) => {
    const doc = await load(establishmentId);
    assertOwned(admin, doc, "clinic or hospital");
    const from = doc.status;
    if (to === "review" && from === "published") throw new ActionError("This site is already published.");
    if (to === "review" && isSales(admin) && from !== "draft") throw new ActionError(from === "review" ? "This site is already waiting for review." : "Only a draft can be sent for review. Ask the super admin.");
    doc.status = to;
    await doc.save();
    await audit(auditCtx(admin), `${doc.kind}.${action}`, { entity: "Establishment", entityId: doc._id, diff: { status: { from, to } } });
    if (from === "published") {
      revalidatePublic({ kind: doc.kind, citySlug: doc.citySlug, slug: doc.slug });
      await syncIntakeForSite(doc._id, false);
    }
    return { form: docToForm(doc.toObject()) };
  });

export const unpublishEstablishmentAction = statusChange("draft", "unpublish", ["superadmin"]);
export const suspendEstablishmentAction = statusChange("suspended", "suspend", ["superadmin"]);
export const submitEstablishmentForReviewAction = statusChange("review", "submit_review");

/**
 * Delete a clinic / hospital website for good (super admin; a sales
 * executive only their own drafts that were never published), and its "Practises at" links
 * on doctor pages. Payments are kept (financial records). Website forms made
 * into this site can be made into a new draft again. Images stay in Cloudinary.
 */
export const deleteEstablishmentAction = adminAction({ schema: z.object({ id }) }, async ({ id: establishmentId }, admin) => {
  const doc = await load(establishmentId);
  // Sales executives: only their own drafts that were never published.
  assertCanDelete(admin, doc);
  const route: Route = { kind: doc.kind, citySlug: doc.citySlug, slug: doc.slug };
  await Establishment.deleteOne({ _id: doc._id });
  // Appointment requests sent from its website go with it (patients' details aren't kept without a site).
  await Inquiry.deleteMany({ siteId: doc._id });
  // So does its appointment system (queue, patients, receptionist logins).
  await deletePracticeData(practiceKey("site", doc._id));
  // Its own domain no longer points at anything here.
  if (doc.ownDomain?.name) await releaseOwnDomain(doc.ownDomain.name);
  // Every doctor that points at it, whichever side the link was made from.
  const linked = await DoctorProfile.find({ $or: [{ establishmentIds: doc._id }, { "clinics.establishmentId": doc._id }] }).select({ _id: 1 }).lean();
  await syncDoctorLinksFromEstablishment(doc._id, linked.map((d) => String(d._id)), []);
  await audit(auditCtx(admin), `${doc.kind}.delete`, {
    entity: "Establishment",
    entityId: doc._id,
    diff: { name: doc.name, status: doc.status, url: route.slug ? sitePath({ kind: route.kind, citySlug: route.citySlug!, slug: route.slug }) : undefined },
  });
  await clearEditUnlocks(establishmentId);
  revalidatePublic(route);
  return { id: establishmentId };
});

/**
 * Email the owner a login link for self-editing (welcome wording: says the
 * website is live, with its link, once published). Uses the
 * saved owner email, so it must be saved on the Business step first.
 */
export const sendEstablishmentLoginEmailAction = adminAction({ schema: z.object({ id }) }, async ({ id: establishmentId }, admin) => {
  const doc = await Establishment.findById(establishmentId).select({ ownerEmail: 1, uid: 1, kind: 1, status: 1, citySlug: 1, slug: 1, subdomain: 1, ownDomain: 1, salesAdminId: 1 }).lean();
  if (!doc) throw new ActionError("Clinic or hospital not found.");
  assertOwned(admin, doc, "clinic or hospital");
  if (!doc.ownerEmail) throw new ActionError("Save the owner's login email first.");
  const limit = await hitRateLimit(`login-link:admin:${establishmentId}`, 5, 60 * 60_000);
  if (!limit.allowed) throw new ActionError("Several login emails were sent in the last hour. Please wait before sending another.");
  const sent = await sendLoginLink(doc.ownerEmail, {
    welcome: true,
    uid: await ensureUid(Establishment as never, doc, doc.kind === "hospital" ? "hospital" : "clinic"),
    site: await welcomeSiteFor({ ...doc, kind: doc.kind === "hospital" ? "hospital" : "clinic" }),
  });
  if (!sent) throw new ActionError("The email couldn't be sent. Check the email settings (RESEND_API_KEY) and try again.");
  await audit(auditCtx(admin), "establishment.send_login_email", { entity: "Establishment", entityId: establishmentId, diff: { to: doc.ownerEmail } });
  return { to: doc.ownerEmail };
});

/** Copy a clinic or hospital as a new draft: no URL keys, owner login, payments or renewal data. */
export const duplicateEstablishmentAction = adminAction({ schema: z.object({ id }) }, async ({ id: establishmentId }, admin) => {
  const src = await Establishment.findById(establishmentId).lean();
  if (!src) throw new ActionError("Clinic or hospital not found.");
  assertOwned(admin, src, "clinic or hospital");
  const {
    _id: _ignoredId,
    slug: _s,
    shortSlug: _ss,
    subdomain: _sd,
    ownerEmail: _oe,
    founding: _f,
    foundingNumber: _fn,
    setupPaidAt: _sp,
    renewalPrice: _rp,
    renewalDueDate: _rd,
    renewalStatus: _rs,
    renewalRemindersSent: _rr,
    ownDomain: _od,
    publishedAt: _pa,
    createdAt: _ca,
    updatedAt: _ua,
    compliance: _c,
    ...rest
  } = src;
  const copy = new Establishment({ ...rest, name: `${src.name} (copy)`, status: "draft" });
  await copy.save();
  const linked = copy.doctors.map((d) => d.doctorProfileId).filter(Boolean).map(String);
  await syncDoctorLinksFromEstablishment(copy._id, [], linked);
  await audit(auditCtx(admin), `${copy.kind}.duplicate`, { entity: "Establishment", entityId: copy._id, diff: { from: establishmentId } });
  return { id: String(copy._id), kind: copy.kind };
});
