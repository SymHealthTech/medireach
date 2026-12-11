import "server-only";
import { cache } from "react";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { env } from "@/lib/env";
import { loadPractice, type Practice } from "@/lib/appointments/practice";
import { DeskUser } from "@/models/DeskUser";
import { DESK_COOKIE } from "@/lib/auth/desk-cookie";

/**
 * Receptionist ("desk") sessions: a signed JWT in its own httpOnly cookie,
 * apart from the admin and owner sessions. The receptionist is re-read from
 * the database on every request, so deleting the login or changing its
 * password (which bumps `sessionVersion`) ends access straight away.
 */

export { DESK_COOKIE };
export const DESK_SESSION_TTL_SECONDS = 14 * 24 * 60 * 60;
const AUDIENCE = "desk";

const key = () => new TextEncoder().encode(env.sessionSecret());

export async function createDeskToken(user: { id: string; version: number }): Promise<string> {
  return new SignJWT({ v: user.version })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${DESK_SESSION_TTL_SECONDS}s`)
    .sign(key());
}

export async function verifyDeskToken(token: string): Promise<{ id: string; version: number } | null> {
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"], audience: AUDIENCE });
    if (!payload.sub || typeof payload.v !== "number") return null;
    return { id: payload.sub, version: payload.v };
  } catch {
    return null;
  }
}

export async function setDeskCookie(user: { id: string; version: number }): Promise<void> {
  const store = await cookies();
  store.set(DESK_COOKIE, await createDeskToken(user), {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: DESK_SESSION_TTL_SECONDS,
  });
}

export async function clearDeskCookie(): Promise<void> {
  (await cookies()).delete(DESK_COOKIE);
}

export interface CurrentDesk {
  id: string;
  name: string;
  loginName: string;
  practice: Practice;
}

export const getCurrentDesk = cache(async (): Promise<CurrentDesk | null> => {
  const token = (await cookies()).get(DESK_COOKIE)?.value;
  const claims = token ? await verifyDeskToken(token) : null;
  if (!claims || !Types.ObjectId.isValid(claims.id)) return null;
  await connectToDatabase();
  const user = await DeskUser.findById(claims.id).lean();
  if (!user || user.sessionVersion !== claims.version) return null;
  const practice = await loadPractice(user.practice);
  if (!practice) return null;
  return { id: String(user._id), name: user.name, loginName: user.loginName, practice };
});

export async function requireDeskPage(): Promise<CurrentDesk> {
  const me = await getCurrentDesk();
  if (!me) redirect("/app?as=desk");
  return me;
}
