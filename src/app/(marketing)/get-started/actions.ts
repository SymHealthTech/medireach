"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { z } from "zod";
import type { ActionResult } from "@/lib/admin/action";
import { clientIpFrom, hitRateLimit } from "@/lib/api/rate-limit";
import { normalizeEmail } from "@/lib/auth/login-link";
import { INTAKE_KINDS, type IntakeKind, type IntakeStatus } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db";
import { sendEmail } from "@/lib/integrations/email";
import { createSignedUpload, type SignedUploadParams } from "@/lib/integrations/cloudinary";
import { checkIntakeCode, createIntakeCode, hitIntakeCodeIpLimit, hitIntakeCodeSendLimit, isIntakeCode } from "@/lib/intake/code";
import { intakeCodeEmail } from "@/lib/intake/emails";
import { intakeName, normalizeMobile, type IntakeData } from "@/lib/intake/form";
import { clearIntakeSession, getIntakeEmail, setIntakeSession } from "@/lib/intake/session";
import { intakesForEmail, publicView, saveIntake, sendIntakeNotifications, type IntakeView, type SaveInput } from "@/lib/intake/server";
import { Intake } from "@/models/Intake";

/**
 * Public actions for the "Get started" website forms. No admin rights: every
 * write is checked against the applicant cookie (lib/intake/session.ts) inside
 * saveIntake, and everything is rate limited per IP.
 *
 * A new form starts with name, mobile and email (startIntakeAction); the
 * email is confirmed with a one-time code before the form opens, and the same
 * email + code reopens it later (Continue page).
 */

export type SaveIntakeResult =
  | { ok: true; intake: IntakeView }
  | { ok: false; error: string; fieldErrors?: Record<string, string>; needsCode?: boolean; email?: string; existing?: IntakeView };

const GENERIC = "Something went wrong. Please try again, or message us on WhatsApp.";

async function ip() {
  return clientIpFrom(await headers());
}

/**
 * Email a code. To reopen saved forms (`known`), only if this address has one
 * (silently does nothing otherwise); to confirm a new form's email, always.
 */
async function sendCode(email: string, known: boolean): Promise<void> {
  await connectToDatabase();
  if (known && !(await Intake.exists({ email }))) return;
  const code = await createIntakeCode(email);
  await sendEmail({ to: email, ...intakeCodeEmail({ code, purpose: known ? "open" : "confirm" }) });
}

/** Per-email and per-IP limits on sending codes. */
async function codeSendAllowed(email: string): Promise<boolean> {
  const [byEmail, byIp] = await Promise.all([hitIntakeCodeSendLimit(email), hitRateLimit(`intake-code:send-ip:${await ip()}`, 10, 15 * 60_000)]);
  return byEmail.allowed && byIp.allowed;
}

const TOO_MANY_CODES = "Too many codes requested. Please wait 15 minutes and try again.";

export async function saveIntakeAction(input: SaveInput): Promise<SaveIntakeResult> {
  try {
    const addr = await ip();
    const limit = await hitRateLimit(`intake:save:ip:${addr}`, 200, 60 * 60_000);
    if (!limit.allowed) return { ok: false, error: "Too many saves from this network. Please wait a few minutes." };
    if (!input?.id) {
      const create = await hitRateLimit(`intake:new:ip:${addr}`, 15, 60 * 60_000);
      if (!create.allowed) return { ok: false, error: "Too many new forms from this network. Please try again later." };
    }

    const out = await saveIntake(input, await getIntakeEmail());
    if (!out.ok) {
      if ("needsCode" in out) {
        // The login ended (or never started) while filling: confirm the email again.
        if (await codeSendAllowed(out.email)) after(() => sendCode(out.email, false).catch((err) => console.error("[intake] code email failed", err)));
        return { ok: false, needsCode: true, email: out.email, error: out.error };
      }
      return out;
    }
    if (out.notify.length) after(() => sendIntakeNotifications(out.intake, out.notify));
    return { ok: true, intake: out.intake };
  } catch (err) {
    console.error("[intake] save failed", err);
    return { ok: false, error: GENERIC };
  }
}

const emailSchema = z.string().trim().toLowerCase().max(254).email();

/**
 * Send a code: to reopen saved forms (the default: same answer whether or not
 * the email has a form), or to confirm a new form's email (`confirm`). The
 * email goes out after the response.
 */
export async function requestIntakeCodeAction(input: { email: string; confirm?: boolean }): Promise<{ ok: boolean; error?: string; email?: string }> {
  const parsed = emailSchema.safeParse(input?.email ?? "");
  if (!parsed.success) return { ok: false, error: "Enter a valid email address." };
  const email = normalizeEmail(parsed.data);
  try {
    if (!(await codeSendAllowed(email))) return { ok: false, error: TOO_MANY_CODES };
    after(() => sendCode(email, input.confirm !== true).catch((err) => console.error("[intake] code email failed", err)));
    return { ok: true, email };
  } catch (err) {
    console.error("[intake] request code failed", err);
    return { ok: false, error: GENERIC };
  }
}

export interface IntakeStart {
  kind: IntakeKind;
  name: string;
  mobile: string;
  email: string;
}

export type StartIntakeResult =
  | { ok: true; email: string; name: string; mobile: string; /** This browser already proved the email: no code needed. */ verified: boolean }
  | { ok: false; error: string; fieldErrors?: Partial<Record<"name" | "mobile" | "email", string>> };

const startSchema = z.object({
  name: z.string().trim().min(2, "Enter the name.").max(200, "Keep it under 200 characters."),
  mobile: z
    .string()
    .max(20)
    .transform((v) => normalizeMobile(v.trim()))
    .refine((v) => /^[6-9]\d{9}$/.test(v), "Enter a 10-digit mobile number."),
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email address."),
});

/**
 * First step of a new form: name, mobile and email. Emails a code to confirm
 * the email (the form opens once it's confirmed), unless this browser already
 * proved that email. Nothing is saved until then.
 */
export async function startIntakeAction(input: IntakeStart): Promise<StartIntakeResult> {
  const parsed = startSchema.safeParse({ name: input?.name ?? "", mobile: input?.mobile ?? "", email: input?.email ?? "" });
  if (!parsed.success) {
    const fieldErrors: Partial<Record<"name" | "mobile" | "email", string>> = {};
    for (const i of parsed.error.issues) {
      const k = i.path[0] as "name" | "mobile" | "email";
      fieldErrors[k] ??= i.message;
    }
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
  }
  const { name, mobile } = parsed.data;
  const email = normalizeEmail(parsed.data.email);
  try {
    const session = await getIntakeEmail();
    if (session && normalizeEmail(session) === email) return { ok: true, email, name, mobile, verified: true };
    if (!(await codeSendAllowed(email))) return { ok: false, error: TOO_MANY_CODES };
    after(() => sendCode(email, false).catch((err) => console.error("[intake] code email failed", err)));
    return { ok: true, email, name, mobile, verified: false };
  } catch (err) {
    console.error("[intake] start failed", err);
    return { ok: false, error: GENERIC };
  }
}

export interface IntakeSummary {
  id: string;
  kind: IntakeKind;
  ref: string;
  status: IntakeStatus;
  name: string;
  lastSavedAt: string;
}

export type VerifyIntakeResult = { ok: true; forms: IntakeSummary[]; intake?: IntakeView } | { ok: false; error: string };

const WRONG = "That code is wrong or has expired. Check the latest email, or send a new code.";

/**
 * Check the code, start the applicant session and return this email's forms
 * (plus the full form of `kind`, when the caller is on that form's page).
 */
export async function verifyIntakeCodeAction(input: { email: string; code: string; kind?: IntakeKind }): Promise<VerifyIntakeResult> {
  const parsed = emailSchema.safeParse(input?.email ?? "");
  const code = String(input?.code ?? "").replace(/\s/g, "");
  if (!parsed.success) return { ok: false, error: "Enter a valid email address." };
  if (!isIntakeCode(code)) return { ok: false, error: "Enter the 6-digit code from the email." };
  try {
    const limit = await hitIntakeCodeIpLimit(await ip());
    if (!limit.allowed) return { ok: false, error: "Too many tries. Please wait 15 minutes and try again." };
    const email = normalizeEmail(parsed.data);
    if (!(await checkIntakeCode(email, code))) return { ok: false, error: WRONG };
    await setIntakeSession(email);
    const docs = await intakesForEmail(email);
    const kind = input.kind && (INTAKE_KINDS as readonly string[]).includes(input.kind) ? input.kind : undefined;
    const match = kind ? docs.find((d) => d.kind === kind) : undefined;
    return {
      ok: true,
      forms: docs.map((d) => ({
        id: String(d._id),
        kind: d.kind,
        ref: d.ref,
        status: d.status,
        name: intakeName(d.kind, (d.data ?? {}) as IntakeData),
        lastSavedAt: new Date(d.lastSavedAt).toISOString(),
      })),
      ...(match ? { intake: await publicView(match) } : {}),
    };
  } catch (err) {
    console.error("[intake] verify failed", err);
    return { ok: false, error: GENERIC };
  }
}

/**
 * Signed Cloudinary params for an applicant's photo upload (straight from the
 * browser; the file never passes through us). Needs a saved form.
 */
export async function signIntakeUploadAction(): Promise<ActionResult<SignedUploadParams>> {
  try {
    const email = await getIntakeEmail();
    if (!email) return { ok: false, error: "Please save your form first (your email is needed)." };
    await connectToDatabase();
    if (!(await Intake.exists({ email }))) return { ok: false, error: "Please save your form first (your email is needed)." };
    const limit = await hitRateLimit(`intake:upload:${email}`, 80, 24 * 60 * 60_000);
    if (!limit.allowed) return { ok: false, error: "Upload limit reached for today. Please send the rest on WhatsApp." };
    return { ok: true, data: createSignedUpload("intake") };
  } catch (err) {
    console.error("[intake] sign upload failed", err);
    return { ok: false, error: "Photo upload isn't available right now. Please send your photos on WhatsApp." };
  }
}

/** "Not you?": forget this browser's form session. */
export async function endIntakeSessionAction(): Promise<void> {
  await clearIntakeSession();
}
