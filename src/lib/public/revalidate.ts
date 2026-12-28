import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { CACHE_TAGS, cityDoctorsTag, citySitesTag, doctorTag, siteTag } from "@/lib/public/tags";
import { paths, sitePath } from "@/lib/site";
import { DoctorProfile } from "@/models/DoctorProfile";
import { Establishment } from "@/models/Establishment";

/**
 * On-demand revalidation, scoped so that one edit re-renders only what shows
 * the edited data. At thousands of sites a global refresh after every save
 * (the editors autosave) would keep every page re-rendering, which is CPU.
 *
 * - A doctor's own pages (profile, website, card page and files, share
 *   image, vCard) read getPublishedDoctor, tagged `doctorTag`.
 * - A clinic/hospital's own pages read getPublishedEstablishment (`siteTag`).
 * - Each shows the other through links (a doctor's "Practises at", a site's
 *   doctors), so an edit also clears the linked side, looked up here.
 * - A city's hubs read lists tagged per city (`cityDoctorsTag` / `citySitesTag`);
 *   sitemaps and address lookups keep the `doctors` / `establishments` tags.
 *   Edits that no list shows (a bio, photos, services) pass `lists: false`
 *   (see lib/public/listing-steps.ts), so they leave all of those cached.
 *
 * Call after publishing, editing, unpublishing, suspending, lapsing or
 * restoring (pass the old route too if the address changed). Link changes
 * clear both sides in lib/establishments/links.ts.
 */

type Id = Types.ObjectId | string;
type Kind = "clinic" | "hospital";
interface ListOption {
  /** false: this edit changed nothing that hubs, sitemaps or address lookups show. */
  lists?: boolean;
}
export interface DoctorRef extends ListOption {
  id?: Id;
  citySlug?: string;
  slug?: string;
}
export interface SiteRef extends ListOption {
  id?: Id;
  kind: Kind;
  citySlug?: string;
  slug?: string;
}

const oid = (x: Id) => new Types.ObjectId(String(x));

function clearDoctor(citySlug: string, slug: string) {
  revalidateTag(doctorTag(citySlug, slug));
  revalidatePath(paths.doctor(citySlug, slug));
  revalidatePath(`${paths.doctor(citySlug, slug)}/website`);
}

function clearSite(kind: Kind, citySlug: string, slug: string) {
  revalidateTag(siteTag(kind, citySlug, slug));
  const path = sitePath({ kind, citySlug, slug });
  revalidatePath(path); // the MediReach listing
  revalidatePath(`${path}/website`); // the website on its subdomain
}

/** Clear the sites that list any of these doctors (their doctors block). */
export async function revalidateSitesListing(doctorIds: Id[]): Promise<void> {
  if (!doctorIds.length) return;
  await connectToDatabase();
  const sites = await Establishment.find({ "doctors.doctorProfileId": { $in: doctorIds.map(oid) } }).select({ kind: 1, citySlug: 1, slug: 1 }).lean();
  for (const s of sites) if (s.citySlug && s.slug) clearSite(s.kind, s.citySlug, s.slug);
}

/** Clear the doctors linked to any of these sites (their "Practises at" links). */
export async function revalidateDoctorsLinkedTo(siteIds: Id[]): Promise<void> {
  if (!siteIds.length) return;
  await connectToDatabase();
  const doctors = await DoctorProfile.find({ establishmentIds: { $in: siteIds.map(oid) } }).select({ citySlug: 1, slug: 1 }).lean();
  for (const d of doctors) if (d.citySlug && d.slug) clearDoctor(d.citySlug, d.slug);
}

/**
 * Clear these sites' / doctors' own pages by id: for link changes and
 * deletions (lib/establishments/links.ts, the delete actions), where the link
 * is already gone when the cache is cleared. Safe outside a request (scripts).
 */
export async function revalidateSitesById(ids: Id[]): Promise<void> {
  if (!ids.length) return;
  try {
    await connectToDatabase();
    const sites = await Establishment.find({ _id: { $in: ids.map(oid) } }).select({ kind: 1, citySlug: 1, slug: 1 }).lean();
    for (const s of sites) if (s.citySlug && s.slug) clearSite(s.kind, s.citySlug, s.slug);
  } catch (err) {
    if (!isOutsideRequest(err)) console.error("[revalidate] sites not refreshed", err);
  }
}

export async function revalidateDoctorsById(ids: Id[]): Promise<void> {
  if (!ids.length) return;
  try {
    await connectToDatabase();
    const doctors = await DoctorProfile.find({ _id: { $in: ids.map(oid) } }).select({ citySlug: 1, slug: 1 }).lean();
    for (const d of doctors) if (d.citySlug && d.slug) clearDoctor(d.citySlug, d.slug);
  } catch (err) {
    if (!isOutsideRequest(err)) console.error("[revalidate] doctors not refreshed", err);
  }
}

/** revalidateTag/Path throw when there's no Next request (CLI scripts, some tests): nothing is cached there. */
const isOutsideRequest = (err: unknown) => String(err).includes("static generation store missing");

/** Lists showing these pages, unless every ref says no list changed or the address moved. */
function clearLists(refs: (ListOption & { citySlug?: string; slug?: string })[], all: string, cityTag: (citySlug: string) => string) {
  const moved = new Set(refs.map((r) => `${r.citySlug}/${r.slug}`)).size > 1;
  if (!moved && refs.length > 0 && refs.every((r) => r.lists === false)) return;
  revalidateTag(all);
  for (const city of new Set(refs.map((r) => r.citySlug))) if (city) revalidateTag(cityTag(city));
}

export async function revalidateDoctorPages(...refs: DoctorRef[]): Promise<void> {
  clearLists(refs, CACHE_TAGS.doctors, cityDoctorsTag);
  for (const r of refs) if (r.citySlug && r.slug) clearDoctor(r.citySlug, r.slug);
  try {
    await connectToDatabase();
    const ids = refs.flatMap((r) => (r.id ? [oid(r.id)] : []));
    const byRoute = refs.filter((r) => !r.id && r.citySlug && r.slug);
    if (byRoute.length) {
      const rows = await DoctorProfile.find({ $or: byRoute.map((r) => ({ citySlug: r.citySlug, slug: r.slug })) }).select({ _id: 1 }).lean();
      ids.push(...rows.map((r) => r._id));
    }
    await revalidateSitesListing(ids);
  } catch (err) {
    console.error("[revalidate] linked sites not refreshed", err);
  }
}

export async function revalidateEstablishmentPages(...refs: SiteRef[]): Promise<void> {
  clearLists(refs, CACHE_TAGS.establishments, citySitesTag);
  for (const r of refs) if (r.citySlug && r.slug) clearSite(r.kind, r.citySlug, r.slug);
  try {
    await connectToDatabase();
    const ids = refs.flatMap((r) => (r.id ? [oid(r.id)] : []));
    const byRoute = refs.filter((r) => !r.id && r.citySlug && r.slug);
    if (byRoute.length) {
      const rows = await Establishment.find({ $or: byRoute.map((r) => ({ kind: r.kind, citySlug: r.citySlug, slug: r.slug })) }).select({ _id: 1 }).lean();
      ids.push(...rows.map((r) => r._id));
    }
    await revalidateDoctorsLinkedTo(ids);
  } catch (err) {
    console.error("[revalidate] linked doctors not refreshed", err);
  }
}

/** Refresh whichever site a renewal, payment or domain change touched. */
export function revalidateSiteRoute(route: { kind: "doctor" | Kind; id?: Id; citySlug?: string; slug?: string }): Promise<void> {
  if (route.kind === "doctor") return revalidateDoctorPages(route);
  return revalidateEstablishmentPages({ ...route, kind: route.kind });
}

/** Master lists appear on every page: the one global refresh (rare: admin edits only). */
export function revalidateMasters(): void {
  revalidateTag(CACHE_TAGS.masters);
  revalidateTag(CACHE_TAGS.doctors);
  revalidateTag(CACHE_TAGS.establishments);
}
