import "server-only";
import { intakeKeys } from "@/lib/visits/keys";
import { linkIntakeToSales } from "@/lib/visits/match";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { INTAKE_EDITABLE_STATUSES, INTAKE_KINDS, type IntakeKind, type IntakeStatus } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db";
import { optionalEnv } from "@/lib/env";
import { sendEmail } from "@/lib/integrations/email";
import { normalizeEmail } from "@/lib/auth/login-link";
import {
  INTAKE_KIND_LABEL,
  INTAKE_PHOTOS,
  allPhotos,
  intakeContactName,
  intakeDataSchema,
  intakeFieldErrors,
  intakeName,
  intakePhotosSchema,
  missingForSubmit,
  str,
  withDefaults,
  type IntakeData,
  type IntakePhotos,
} from "@/lib/intake/form";
import { intakeSavedEmail, intakeSubmittedEmail, intakeTeamEmail } from "@/lib/intake/emails";
import { liveWebsiteFor, type LiveWebsite } from "@/lib/intake/site-status";
import { Intake, type IntakeDoc } from "@/models/Intake";

/** Everything the form page needs about a saved form (serialisable). */
export interface IntakeView {
  id: string;
  kind: IntakeKind;
  email: string;
  ref: string;
  status: IntakeStatus;
  data: IntakeData;
  photos: IntakePhotos;
  missingCount: number;
  submittedAt?: string;
  lastSavedAt: string;
  /** The website made from this form, once it is live (public form only: it then shows the dashboard login, not the form). */
  website?: LiveWebsite;
}

export function toView(doc: Pick<IntakeDoc, "_id" | "kind" | "email" | "ref" | "status" | "data" | "photos" | "missingCount" | "submittedAt" | "lastSavedAt">): IntakeView {
  const ph = doc.photos ?? { gallery: [], viaWhatsapp: false };
  const clean = (x?: { publicId: string; url: string; caption?: string; description?: string }) =>
    x ? { publicId: x.publicId, url: x.url, ...(x.caption ? { caption: x.caption } : {}), ...(x.description ? { description: x.description } : {}) } : undefined;
  return {
    id: String(doc._id),
    kind: doc.kind,
    email: doc.email,
    ref: doc.ref,
    status: doc.status,
    data: withDefaults(doc.kind, doc.data as IntakeData),
    photos: {
      ...(ph.profile ? { profile: clean(ph.profile) } : {}),
      ...(ph.logo ? { logo: clean(ph.logo) } : {}),
      ...(ph.cover ? { cover: clean(ph.cover) } : {}),
      ...(ph.beyond ? { beyond: clean(ph.beyond) } : {}),
      ...(ph.awards?.length ? { awards: ph.awards.map((a) => clean(a)!) } : {}),
      gallery: (ph.gallery ?? []).map((g) => clean(g)!),
      ...(ph.design?.length ? { design: ph.design.map((p) => ({ design: p.design, slot: p.slot, publicId: p.publicId, url: p.url })) } : {}),
      viaWhatsapp: Boolean(ph.viaWhatsapp),
    },
    missingCount: doc.missingCount ?? 0,
    ...(doc.submittedAt ? { submittedAt: new Date(doc.submittedAt).toISOString() } : {}),
    lastSavedAt: new Date(doc.lastSavedAt ?? Date.now()).toISOString(),
  };
}

export const isEditable = (status: IntakeStatus) => INTAKE_EDITABLE_STATUSES.includes(status);

type ViewSource = Parameters<typeof toView>[0] & Pick<IntakeDoc, "convertedTo">;

/** The view the public form gets: with its live website, if there is one. */
export async function publicView(doc: ViewSource): Promise<IntakeView> {
  const website = await liveWebsiteFor(doc.convertedTo);
  return { ...toView(doc), ...(website ? { website } : {}) };
}

/** Forms this verified email may open, newest first. */
export async function intakesForEmail(email: string) {
  await connectToDatabase();
  return Intake.find({ email: normalizeEmail(email) }).sort({ lastSavedAt: -1 }).lean();
}

export async function intakeFor(email: string, kind: IntakeKind) {
  await connectToDatabase();
  return Intake.findOne({ email: normalizeEmail(email), kind }).lean();
}

// --- Refs and photos -----------------------------------------------------------

const REF_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O/1/I
export function newRef(): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += REF_ALPHABET[randomInt(0, REF_ALPHABET.length)];
  return `MR-${s}`;
}

export const INTAKE_UPLOAD_FOLDER = "medireach-portfolio/intake/";

/**
 * Only images we signed: in our intake folder, on our Cloudinary cloud. Stops
 * anyone saving arbitrary URLs into a form the admin later publishes.
 */
export function isOurPhoto(p: { publicId: string; url: string }): boolean {
  if (!p.publicId.startsWith(INTAKE_UPLOAD_FOLDER) || p.publicId.includes("..")) return false;
  const cloud = optionalEnv("CLOUDINARY_CLOUD_NAME");
  const prefix = cloud ? `https://res.cloudinary.com/${cloud}/image/upload/` : "https://res.cloudinary.com/";
  return p.url.startsWith(prefix) && !/[\s"'<>]/.test(p.url);
}

// --- Saving --------------------------------------------------------------------

export const saveInputSchema = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/i).optional(),
  kind: z.enum(INTAKE_KINDS),
  email: z.string().max(300),
  data: z.unknown(),
  photos: z.unknown(),
  submit: z.boolean().default(false),
});
export type SaveInput = z.input<typeof saveInputSchema>;

export type IntakeNotice = "saved" | "submitted" | "team_new" | "team_updated";

export type SaveOutcome =
  | {
      ok: true;
      intake: IntakeView;
      /** Emails to send after the response. */
      notify: IntakeNotice[];
    }
  | { ok: false; error: string; fieldErrors?: Record<string, string> }
  /** This browser owns the email, but started a blank form: open the saved one instead (the page merges). */
  | { ok: false; existing: IntakeView; error: string }
  /** This browser hasn't proven the email yet: confirm it with a code first. */
  | { ok: false; needsCode: true; email: string; error: string };

const emailSchema = z.string().trim().toLowerCase().max(254).email("Enter a valid email address.");

const NEEDS_CODE = "Please confirm your email first. Enter the code we email you.";

export const LIVE_MESSAGE = "Your website is live, so this form is closed. Log in to your website dashboard to change anything.";

export const CLOSED_MESSAGE = "This form is closed because our team has already started your website. Message us on WhatsApp for any changes.";

/**
 * Save (and optionally send) a form.
 *
 * `sessionEmail` is the email this browser has proven, or null; `asAdmin`
 * skips ownership and status rules (the dashboard can always edit).
 *
 * Ownership: a browser may write a form only for its own session email, and
 * the session is only ever set after a one-time code (lib/intake/session.ts).
 * So every form, even the first one for an email, starts from a confirmed
 * email, and the public form can't move a form to another email.
 */
export async function saveIntake(raw: SaveInput, sessionEmail: string | null, opts: { asAdmin?: boolean } = {}): Promise<SaveOutcome> {
  const input = saveInputSchema.safeParse(raw);
  if (!input.success) return { ok: false, error: "Something went wrong. Please reload the page." };
  const { id, kind, submit } = input.data;

  const emailParsed = emailSchema.safeParse(input.data.email);
  const dataParsed = intakeDataSchema(kind).safeParse(input.data.data ?? {});
  const photosParsed = intakePhotosSchema(kind).safeParse(input.data.photos ?? {});
  const fieldErrors: Record<string, string> = {};
  if (!emailParsed.success) fieldErrors.email = emailParsed.error.issues[0]?.message ?? "Enter a valid email address.";
  if (!dataParsed.success) Object.assign(fieldErrors, intakeFieldErrors(dataParsed.error));
  if (!photosParsed.success) fieldErrors.photos = photosParsed.error.issues[0]?.message ?? "Please check the photos.";
  if (photosParsed.success && !allPhotos(photosParsed.data).every(isOurPhoto)) fieldErrors.photos = "Please upload the photos again.";
  if (dataParsed.success && !allPhotos({ gallery: [], viaWhatsapp: false }, kind, dataParsed.data).every(isOurPhoto)) fieldErrors.photos = "Please upload the doctor photos again.";
  if (Object.keys(fieldErrors).length) {
    return { ok: false, error: fieldErrors.email && Object.keys(fieldErrors).length === 1 ? fieldErrors.email : "Please check the highlighted fields.", fieldErrors };
  }
  const email = normalizeEmail(emailParsed.data!);
  const data = dataParsed.data!;
  const photos = photosParsed.data! as IntakePhotos;
  const session = sessionEmail ? normalizeEmail(sessionEmail) : null;

  await connectToDatabase();

  // Find the form to write, and check this browser may write it.
  let doc = id ? await Intake.findById(id) : await Intake.findOne({ email, kind });
  if (id && !doc) return { ok: false, error: "This form was not found. Please reload the page." };
  if (doc && doc.kind !== kind) return { ok: false, error: "Something went wrong. Please reload the page." };
  if (!opts.asAdmin) {
    if (session !== email) return { ok: false, needsCode: true, email, error: NEEDS_CODE };
    if (doc) {
      if (doc.email !== email) return { ok: false, error: "This form belongs to another email. Use “Continue a saved form” to log in with that email." };
      // A fresh (blank) form for an email that already has this kind of form: never overwrite it; the page merges and continues it.
      if (!id) return { ok: false, existing: await publicView(doc.toObject()), error: "This email already has a saved form." };
      if (!isEditable(doc.status)) return { ok: false, error: CLOSED_MESSAGE };
      // Its website is live: changes go through the website's dashboard now.
      if (doc.convertedTo && (await liveWebsiteFor(doc.convertedTo))) return { ok: false, error: LIVE_MESSAGE };
    }
  } else if (doc && email !== doc.email && (await Intake.exists({ email, kind, _id: { $ne: doc._id } }))) {
    return { ok: false, error: "Another form of this kind already uses that email.", fieldErrors: { email: "Already used." } };
  }

  const missing = missingForSubmit(kind, data);
  if (submit && missing.length) {
    return {
      ok: false,
      error: `Please fill ${missing.length === 1 ? "1 required item" : `${missing.length} required items`} before sending. You can also save and finish later.`,
      fieldErrors: Object.fromEntries(missing.map((m) => [m.key, "Needed before sending."])),
    };
  }

  const isNew = !doc;
  const notify: IntakeNotice[] = [];
  const now = new Date();
  if (!doc) {
    doc = new Intake({ kind, email, ref: newRef(), status: "draft" });
    notify.push("saved");
  }
  const wasSent = doc.status !== "draft";
  doc.email = email;
  doc.data = data;
  doc.markModified("data");
  doc.photos = { ...photos, gallery: photos.gallery.slice(0, INTAKE_PHOTOS[kind].galleryMax) };
  doc.name = intakeName(kind, data) || undefined;
  doc.phone = str(data.mobile) || undefined;
  // Doctor / clinic name and mobile numbers, to match sales executives' field visits.
  doc.matchKeys = intakeKeys(kind, data);
  doc.missingCount = missing.length;
  doc.lastSavedAt = now;
  if (!opts.asAdmin) {
    if (submit && doc.status === "draft") {
      doc.status = "submitted";
      doc.submittedAt = now;
      notify.push("submitted", "team_new");
    } else if (wasSent) {
      doc.updatedAfterSubmitAt = now;
      if (submit) notify.push("team_updated");
    }
  }

  // A rare ref collision just retries with a new one.
  for (let attempt = 0; ; attempt++) {
    try {
      await doc.save();
      break;
    } catch (err) {
      const dup = err && typeof err === "object" && "code" in err && (err as { code: unknown }).code === 11000;
      if (!dup) throw err;
      const keys = Object.keys((err as { keyPattern?: Record<string, unknown> }).keyPattern ?? {});
      if (keys.includes("ref") && attempt < 3) {
        doc.ref = newRef();
        continue;
      }
      // Two tabs creating the same form at once: the other one won.
      return isNew ? { ok: false, error: "This email already has a saved form. Please reload the page." } : { ok: false, error: "That email is already used for another form." };
    }
  }

  // A sent form joins the sales executive who visited them (never fails the save).
  if (doc.status !== "draft") {
    try {
      await linkIntakeToSales(doc._id);
    } catch (err) {
      console.error("[intake] sales matching failed", err);
    }
  }

  return { ok: true, intake: toView(doc.toObject()), notify };
}

/** Send the emails a save asked for. Never throws. */
export async function sendIntakeNotifications(intake: IntakeView, notify: IntakeNotice[]): Promise<void> {
  const kindLabel = INTAKE_KIND_LABEL[intake.kind];
  const name = intakeContactName(intake.kind, intake.data);
  const team = optionalEnv("LEAD_NOTIFY_EMAIL") || optionalEnv("ADMIN_EMAIL");
  const jobs: Promise<unknown>[] = [];
  for (const n of notify) {
    if (n === "saved" && !notify.includes("submitted")) jobs.push(sendEmail({ to: intake.email, ...intakeSavedEmail({ name, email: intake.email, ref: intake.ref, kindLabel }) }));
    if (n === "submitted") jobs.push(sendEmail({ to: intake.email, ...intakeSubmittedEmail({ name, email: intake.email, ref: intake.ref, kindLabel }) }));
    if ((n === "team_new" || n === "team_updated") && team) {
      jobs.push(
        sendEmail({
          to: team,
          ...intakeTeamEmail({
            id: intake.id,
            ref: intake.ref,
            kindLabel,
            name: intakeName(intake.kind, intake.data),
            phone: str(intake.data.mobile),
            email: intake.email,
            missing: intake.missingCount,
            updated: n === "team_updated",
          }),
        }),
      );
    }
  }
  await Promise.allSettled(jobs).then((r) => r.forEach((x) => x.status === "rejected" && console.error("[intake] email failed", x.reason)));
}
