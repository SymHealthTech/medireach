import "server-only";
import { randomBytes } from "node:crypto";
import { connectToDatabase } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { normalizeEmail } from "@/lib/auth/login-link";
import { DeskUser } from "@/models/DeskUser";
import { OwnerLogin } from "@/models/OwnerLogin";

/**
 * Optional passwords for doctor and clinic/hospital owner logins (the email
 * code login always works too). Hashed with bcrypt.
 */

// A real bcrypt hash of a random string, so unknown emails take as long as known ones.
let dummy: Promise<string> | null = null;
const dummyHash = () => (dummy ??= hashPassword(randomBytes(16).toString("hex")));

export async function hasOwnerPassword(email: string): Promise<boolean> {
  await connectToDatabase();
  return Boolean(await OwnerLogin.exists({ email: normalizeEmail(email) }));
}

export async function setOwnerPassword(email: string, plain: string): Promise<void> {
  await connectToDatabase();
  const passwordHash = await hashPassword(plain);
  await OwnerLogin.updateOne({ email: normalizeEmail(email) }, { $set: { passwordHash, changedAt: new Date() } }, { upsert: true });
}

/** True when this email has a password and it matches. */
export async function checkOwnerPassword(email: string, plain: string): Promise<boolean> {
  await connectToDatabase();
  const doc = await OwnerLogin.findOne({ email: normalizeEmail(email) }).lean();
  const ok = await verifyPassword(plain, doc?.passwordHash ?? (await dummyHash())).catch(() => false);
  return Boolean(doc) && ok;
}

/**
 * Receptionist passwords must be different from every other login of the
 * same practice (the owner's and the other receptionists'), so nobody can
 * use someone else's login by mistake.
 */
export async function passwordTakenInPractice(opts: { practice: string; ownerEmail?: string; plain: string; exceptDeskId?: string }): Promise<boolean> {
  await connectToDatabase();
  const others = await DeskUser.find({ practice: opts.practice, ...(opts.exceptDeskId ? { _id: { $ne: opts.exceptDeskId } } : {}) })
    .select("+passwordHash")
    .lean();
  for (const u of others) if (await verifyPassword(opts.plain, u.passwordHash)) return true;
  if (opts.ownerEmail && (await checkOwnerPassword(opts.ownerEmail, opts.plain))) return true;
  return false;
}
