import "server-only";
import { cache } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/doctor-auth";
import { doctorGreetingName, normalizeEmail } from "@/lib/auth/login-link";
import type { AuditActor } from "@/lib/api/audit";
import { connectToDatabase } from "@/lib/db";
import { DoctorProfile } from "@/models/DoctorProfile";
import { Establishment } from "@/models/Establishment";
import { OwnerLogin } from "@/models/OwnerLogin";
import { websiteUrl, type OwnDomainLike, type SiteRoute } from "@/lib/site";

/**
 * The signed-in doctor. The session only carries the email; the doctor is
 * re-read from the database on every request, so turning off self-edit (or
 * changing the login email) in the dashboard ends access straight away.
 */

export class DoctorAuthError extends Error {
  constructor(message = "Your session has ended. Please log in again.") {
    super(message);
    this.name = "DoctorAuthError";
  }
}

/** The signed-in email, or null. A login older than the last password change no longer counts, so changing it logs out every other device. */
const getSessionEmail = cache(async (): Promise<string | null> => {
  const session = (await getServerSession(authOptions())) as { user?: { email?: string | null }; loginAt?: number } | null;
  if (!session?.user?.email) return null;
  const email = normalizeEmail(session.user.email);
  await connectToDatabase();
  const login = await OwnerLogin.findOne({ email }).select({ changedAt: 1 }).lean();
  return login && (session.loginAt ?? 0) < login.changedAt.getTime() ? null : email;
});

export const getCurrentDoctor = cache(async () => {
  const email = await getSessionEmail();
  if (!email) return null;
  const doctor = await DoctorProfile.findOne({ ownerEmail: email });
  if (!doctor) return null;
  return { id: String(doctor._id), email, name: doctorGreetingName(doctor), doctor };
});

export type CurrentDoctor = NonNullable<Awaited<ReturnType<typeof getCurrentDoctor>>>;

/** Doctor-only pages: a signed-in site owner without a doctor profile goes back to /account. */
export async function requireDoctorPage(): Promise<CurrentDoctor> {
  const me = await getCurrentDoctor();
  if (me) return me;
  redirect((await getCurrentAccount()) ? "/account" : "/doctor-login");
}

export async function requireDoctor(): Promise<CurrentDoctor> {
  const me = await getCurrentDoctor();
  if (!me) throw new DoctorAuthError();
  return me;
}

export function doctorActor(me: CurrentDoctor): AuditActor {
  return { userId: me.id, role: "doctor", name: me.name };
}

// ---------------------------------------------------------------------------
// Account = everything one login email owns: a doctor profile and/or any
// number of clinic/hospital sites (one owner may have several).
// ---------------------------------------------------------------------------

export const getCurrentAccount = cache(async () => {
  const email = await getSessionEmail();
  if (!email) return null;
  const [doctor, sites] = await Promise.all([DoctorProfile.findOne({ ownerEmail: email }), Establishment.find({ ownerEmail: email }).sort({ name: 1 })]);
  if (!doctor && sites.length === 0) return null;
  return { email, name: doctor ? doctorGreetingName(doctor) : sites[0]!.name, doctor, sites };
});

export type CurrentAccount = NonNullable<Awaited<ReturnType<typeof getCurrentAccount>>>;

export async function requireAccountPage(): Promise<CurrentAccount> {
  const me = await getCurrentAccount();
  // The website dashboard's own login (never the MediReach-branded /login).
  if (!me) redirect("/doctor-login");
  return me;
}

export async function requireAccount(): Promise<CurrentAccount> {
  const me = await getCurrentAccount();
  if (!me) throw new DoctorAuthError();
  return me;
}

/** Audit actor for a site owner editing one of their sites. */
export function ownerActor(me: CurrentAccount, siteId: string): AuditActor {
  return { userId: me.doctor ? String(me.doctor._id) : siteId, role: me.doctor ? "doctor" : "owner", name: me.name };
}

type WebsiteOwner = {
  _id: unknown;
  status?: string | null;
  citySlug?: string | null;
  slug?: string | null;
  subdomain?: string | null;
  ownDomain?: OwnDomainLike | null;
};

/**
 * Where "Log out" lands: the doctor's (or clinic's/hospital's) own website
 * when it is live, else its standalone login page. Never the MediReach /login,
 * which has the MediReach navigation. `site` picks one of the owner's sites
 * (its dashboard); without it the doctor's website, or the only site's.
 */
export function logoutUrl(me: CurrentAccount, site?: CurrentAccount["sites"][number]): string {
  if (site) return websiteOrLogin(site, site.kind);
  if (me.doctor) return websiteOrLogin(me.doctor, "doctor");
  if (me.sites.length === 1) return websiteOrLogin(me.sites[0]!, me.sites[0]!.kind);
  return "/doctor-login";
}

function websiteOrLogin(o: WebsiteOwner, kind: SiteRoute["kind"]): string {
  if (o.status === "published" && o.citySlug && o.slug) {
    return websiteUrl({ kind, citySlug: o.citySlug, slug: o.slug, subdomain: o.subdomain, ownDomain: o.ownDomain });
  }
  return `/doctor-login?${kind === "doctor" ? "d" : "s"}=${String(o._id)}`;
}
