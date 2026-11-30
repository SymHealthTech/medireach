import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Types } from "mongoose";
import { DoctorLoginForm } from "@/components/account/DoctorLoginForm";
import { DoctorLoginShell } from "@/components/account/DoctorLoginShell";
import { getCurrentAccount } from "@/lib/auth/doctor";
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

/**
 * Standalone login for a doctor's website dashboard, linked from the footer
 * of their website ("Doctor login"). No MediReach site navigation: it belongs
 * to the doctor's own website. `?d=<doctor id>` shows their name and photo.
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
          <DoctorLoginForm linkError={message} eyebrow={site.kind === "hospital" ? "Hospital website dashboard" : "Clinic website dashboard"} />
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
  return (
    <DoctorLoginShell doctor={doctor}>
      <DoctorLoginForm linkError={message} eyebrow="Website dashboard" />
    </DoctorLoginShell>
  );
}
