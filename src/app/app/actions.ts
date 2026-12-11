"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clientIpFrom, hitRateLimit } from "@/lib/api/rate-limit";
import { audit } from "@/lib/api/audit";
import { LOGIN_NAME_RE } from "@/lib/appointments/constants";
import { clearDeskCookie, setDeskCookie } from "@/lib/auth/desk";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { connectToDatabase } from "@/lib/db";
import { DeskUser } from "@/models/DeskUser";

export interface DeskLoginState {
  error?: string;
  values?: { loginName: string };
}

const WRONG = "That login name and password don't match. Ask your doctor to check your login.";
let dummy: Promise<string> | null = null;

/**
 * Receptionist login (login name + password, made by the doctor or owner).
 * Limits: 5 tries per login name and 20 per IP per 15 minutes. Lands on /desk.
 */
export async function deskLoginAction(_prev: DeskLoginState, formData: FormData): Promise<DeskLoginState> {
  const loginName = String(formData.get("loginName") ?? "").trim().toLowerCase().slice(0, 40);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  if (!loginName || !password) return { error: "Enter your login name and password.", values: { loginName } };

  const ip = clientIpFrom(await headers());
  const [byName, byIp] = await Promise.all([hitRateLimit(`desk-login:${loginName}`, 5, 15 * 60_000), hitRateLimit(`desk-login:ip:${ip}`, 20, 15 * 60_000)]);
  if (!byName.allowed || !byIp.allowed) {
    const minutes = Math.max(1, Math.ceil(Math.max(byName.allowed ? 0 : byName.retryAfterSeconds, byIp.allowed ? 0 : byIp.retryAfterSeconds) / 60));
    return { error: `Too many tries. Please wait ${minutes} minute${minutes === 1 ? "" : "s"} and try again.`, values: { loginName } };
  }

  await connectToDatabase();
  const user = LOGIN_NAME_RE.test(loginName) ? await DeskUser.findOne({ loginName }).select("+passwordHash").lean() : null;
  // Same work for unknown names, so timing doesn't tell which names exist.
  const ok = await verifyPassword(password, user?.passwordHash ?? (await (dummy ??= hashPassword("not-a-real-password-1")))).catch(() => false);
  if (!user || !ok) return { error: WRONG, values: { loginName } };

  await DeskUser.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
  await setDeskCookie({ id: String(user._id), version: user.sessionVersion });
  await audit({ userId: String(user._id), role: "reception", name: user.name }, "desk.login", { entity: "DeskUser", entityId: user._id });
  redirect("/desk");
}

export async function deskLogoutAction(): Promise<void> {
  await clearDeskCookie();
  redirect("/app?as=desk");
}
