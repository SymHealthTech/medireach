/**
 * Photos with details ("Treatments and procedures").
 *
 * Specialty clinics (every clinic type except a general clinic) and every
 * hospital can give a photo a name and a short description: a dental clinic's
 * root canal treatment, an eye clinic's cataract surgery, a hospital's ICU.
 * A photo with both is shown in its own "Treatments and procedures" section
 * with the name and description; photos without them stay in the gallery.
 * General clinics keep the simple gallery (a caption per photo).
 *
 * Pure module: used by the forms (browser) and the server.
 */

/** Clinic types (category slugs) that keep the simple gallery. */
export const SIMPLE_GALLERY_CLINIC_TYPES: readonly string[] = ["general-opd"];

/** Do this site's photos get a name and description in the forms? `type` is the clinic type's slug (or "other"). */
export function photosHaveDetails(kind: "doctor" | "clinic" | "hospital", type?: string): boolean {
  if (kind === "hospital") return true;
  if (kind !== "clinic") return false;
  return Boolean(type) && !SIMPLE_GALLERY_CLINIC_TYPES.includes(type!);
}

/** A photo goes to "Treatments and procedures" when it has both a name and a description. */
export const isDetailedPhoto = (p: { caption?: string | null; description?: string | null }) => Boolean(p.caption?.trim() && p.description?.trim());

/** Form wording, shared by the Get started form and the editors. */
export const PHOTO_DETAILS_HELP =
  "Add a name and a short description to show a photo in “Treatments and procedures” on your website, e.g. “Root canal treatment – Done in one or two visits with a rotary machine.” Photos without them go to the gallery.";
