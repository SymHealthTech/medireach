import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Types } from "mongoose";
import { OwnerLogin } from "@/components/account/PasswordLoginForm";
import { DoctorLoginShell } from "@/components/account/DoctorLoginShell";
import { getCurrentAccount } from "@/lib/auth/doctor";
import { maskEmail, siteLoginEmail, type LoginSite } from "@/lib/auth/login-link";
import { connectToDatabase } from "@/lib/db";
import { PUBLISHED_ROUTABLE } from "@/lib/public/data";
import { websiteUrl } from "@/lib/site";
import { ClinicCategory } from "@/models/ClinicCategory";
import { DoctorProfile } from "@/models/DoctorProfile";
import { Establishment } from "@/models/Establishment";
import { Specialty } from "@/models/Specialty";

export const metadata: Metadata = { title: { absolute: "Doctor login – Website dashboard" }, robots: { index: false, follow: false } };

const ERRORS: Record<string, string> = {
  Verification: "That login link has expired or was already used. Request a new code below.",
  AccessDenied: "We couldn't log you in with that link. Request a new code below.",
};

async function lockedLogin(site: LoginSite) {
  const email = await siteLoginEmail(site);
  return { ...site, maskedEmail: email ? maskEmail(email) : null };
}

async function siteExists(kind: LoginSite["kind"], id: string): Promise<boolean> {
  if (!/^[a-f0-9]{24}$/i.test(id)) return false;
  await connectToDatabase();
  const _id = new Types.ObjectId(id);
  return Boolean(kind === "doctor" ? await DoctorProfile.exists({ _id }) : await Establishment.exists({ _id }));
}

/**
 * Standalone login for a doctor's website dashboard, linked from the footer
 * of their website ("Doctor login"). No MediReach site navigation: it belongs
 * to the doctor's own website. `?d=<doctor id>` (or `?s=<site id>`) shows
 * their name and photo and sends the code to that website's own email, shown
 * half hidden. Without either we can't know whose login it is, so it asks.
 */
export default async function DoctorLoginPage({ searchParams }: { searchParams: Promise<{ d?: string; s?: string; error?: string }> }) {
  if (await getCurrentAccount()) redirect("/account");
  const { d, s, error } = await searchParams;
  let doctor: { name: string; specialty?: string; photo?: string; siteUrl?: string } | undefined;
  // A clinic's or hospital's website links here with ?s=<site id> ("Clinic login").
  if (s && Types.ObjectId.isValid(s)) {
    await connectToDatabase();
    const site = await Establishment.findOne({ _id: new Types.ObjectId(s), ...PUBLISHED_ROUTABLE })
      .select({ kind: 1, name: 1, logo: 1, categoryId: 1, citySlug: 1, slug: 1, subdomain: 1, ownDomain: 1 })
      .lean();
    if (site) {
      const cat = site.categoryId ? await ClinicCategory.findById(site.categoryId).select({ name: 1 }).lean() : null;
      const message = error ? (ERRORS[error] ?? "Something went wrong. Please request a new login code.") : undefined;
      return (
        <DoctorLoginShell
          audience="site"
          doctor={{
            name: site.name,
            specialty: cat?.name ?? (site.kind === "hospital" ? "Hospital" : "Clinic"),
            ...(site.logo ? { photo: site.logo.url } : {}),
            siteUrl: websiteUrl({ kind: site.kind, citySlug: site.citySlug!, slug: site.slug!, subdomain: site.subdomain, ownDomain: site.ownDomain }),
          }}
        >
          <OwnerLogin linkError={message} eyebrow={site.kind === "hospital" ? "Hospital website dashboard" : "Clinic website dashboard"} locked={await lockedLogin({ kind: "site", id: s })} />
        </DoctorLoginShell>
      );
    }
  }
  if (d && Types.ObjectId.isValid(d)) {
    await connectToDatabase();
    const doc = await DoctorProfile.findOne({ _id: new Types.ObjectId(d), ...PUBLISHED_ROUTABLE })
      .select({ title: 1, firstName: 1, lastName: 1, displayName: 1, photo: 1, primarySpecialtyId: 1, citySlug: 1, slug: 1, subdomain: 1, ownDomain: 1 })
      .lean();
    if (doc) {
      const spec = doc.primarySpecialtyId ? await Specialty.findById(doc.primarySpecialtyId).select({ name: 1 }).lean() : null;
      doctor = {
        name: doc.displayName || [doc.title || "Dr.", doc.firstName, doc.lastName].join(" "),
        ...(spec ? { specialty: spec.name } : {}),
        ...(doc.photo ? { photo: doc.photo.url } : {}),
        siteUrl: websiteUrl({ kind: "doctor", citySlug: doc.citySlug!, slug: doc.slug!, subdomain: doc.subdomain, ownDomain: doc.ownDomain }),
      };
    }
  }
  const message = error ? (ERRORS[error] ?? "Something went wrong. Please request a new login code.") : undefined;
  // A website that isn't live yet shows no name or photo, but its login is still its own.
  const own: LoginSite | undefined = doctor ? { kind: "doctor", id: d! } : s && (await siteExists("site", s)) ? { kind: "site", id: s } : d && (await siteExists("doctor", d)) ? { kind: "doctor", id: d } : undefined;
  return (
    <DoctorLoginShell doctor={doctor} {...(own?.kind === "site" ? { audience: "site" as const } : {})}>
      <OwnerLogin linkError={message} eyebrow="Website dashboard" {...(own ? { locked: await lockedLogin(own) } : {})} />
    </DoctorLoginShell>
  );
}
