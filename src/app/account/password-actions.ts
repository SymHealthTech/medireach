"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { audit } from "@/lib/api/audit";
import { clientIpFrom, hitRateLimit } from "@/lib/api/rate-limit";
import { passwordSchema } from "@/lib/appointments/constants";
import { requireAccount, DoctorAuthError } from "@/lib/auth/doctor";
import { checkLoginCode, hitLoginCodeIpLimit, sendLoginCode, sessionUrlAfterCode } from "@/lib/auth/login-code";
import { checkOwnerPassword, hasOwnerPassword, setOwnerPassword } from "@/lib/auth/owner-password";
import { sendEmail } from "@/lib/integrations/email";

export interface PasswordState {
  ok?: boolean;
  error?: string;
  /** The code for "forgot current password" was emailed. */
  codeSent?: boolean;
  /** After a change: opens a fresh login here, as every login from before the change has ended. */
  redirectTo?: string;
}

/**
 * Set or change the login password of the signed-in owner. Changing one
 * needs the current password, or (if forgotten) the 6-digit code emailed
 * by `sendPasswordCodeAction`. The owner gets an email whenever it changes,
 * and every other device is logged out (lib/auth/doctor.ts).
 */
export async function changePasswordAction(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
  try {
    const me = await requireAccount();
    const next = String(formData.get("password") ?? "");
    const confirm = String(formData.get("confirm") ?? "");
    const current = String(formData.get("current") ?? "");
    const code = String(formData.get("code") ?? "").replace(/\s/g, "");

    const parsed = passwordSchema.safeParse(next);
    if (!parsed.success) return { error: parsed.error.issues[0]?.message };
    if (next !== confirm) return { error: "The two new passwords don't match." };

    const ip = clientIpFrom(await headers());
    const limit = await hitRateLimit(`pw-change:${me.email}:${ip}`, 8, 15 * 60_000);
    if (!limit.allowed) return { error: "Too many tries. Please wait a few minutes." };

    if (await hasOwnerPassword(me.email)) {
      if (code) {
        if (!(await hitLoginCodeIpLimit(ip)).allowed) return { error: "Too many tries. Please wait a few minutes." };
        if (!(await checkLoginCode(me.email, code))) return { error: "That code is wrong or has expired. Send a new one." };
      } else if (!(await checkOwnerPassword(me.email, current))) {
        return { error: "Your current password is wrong. Forgot it? Email yourself a code instead." };
      }
    }

    await setOwnerPassword(me.email, next);
    await audit({ userId: me.doctor ? String(me.doctor._id) : String(me.sites[0]?._id ?? ""), role: me.doctor ? "doctor" : "owner", name: me.name }, "owner.password", {});
    after(() =>
      sendEmail({
        to: me.email,
        subject: "Your MediReach dashboard password was changed",
        text: `Hello ${me.name},\n\nThe password for your MediReach dashboard login (${me.email}) was just changed.\n\nIf this wasn't you, log in with an email code at https://medireach.co.in/doctor-login and set a new password, then message us.\n\nMediReach`,
        html: `<p>Hello ${escape(me.name)},</p><p>The password for your MediReach dashboard login (<strong>${escape(me.email)}</strong>) was just changed.</p><p>If this wasn't you, log in with an email code at <a href="https://medireach.co.in/doctor-login">medireach.co.in/doctor-login</a> and set a new password, then message us.</p><p>MediReach</p>`,
      }).then(() => undefined),
    );
    const redirectTo = await sessionUrlAfterCode(me.email);
    return { ok: true, ...(redirectTo ? { redirectTo } : {}) };
  } catch (e) {
    if (e instanceof DoctorAuthError) return { error: e.message };
    console.error("[password]", e);
    return { error: "Something went wrong. Please try again." };
  }
}

/** Email the signed-in owner a 6-digit code to replace a forgotten password. */
export async function sendPasswordCodeAction(): Promise<PasswordState> {
  try {
    const me = await requireAccount();
    const limit = await hitRateLimit(`login-link:${me.email}`, 3, 15 * 60_000);
    if (!limit.allowed) return { error: "Too many codes requested. Please wait a few minutes." };
    const sent = await sendLoginCode(me.email);
    return sent ? { codeSent: true } : { error: "We couldn't send the email. Please try again." };
  } catch (e) {
    if (e instanceof DoctorAuthError) return { error: e.message };
    return { error: "Something went wrong. Please try again." };
  }
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
