import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { splitClinics } from "@/templates/shared/clinic-split";
import { existsSync as exists } from "node:fs";
import { PHOTO_GROUP_LABEL, PHOTO_SETS, hospitalPhotoGroup, photoGroupFor, photoGroupForSlug, specialtyPhotos } from "@/templates/shared/specialty-photos";
import { SEED_SPECIALTIES } from "@/data/masters";
import { slugify } from "@/lib/slug";
import type { PublicClinic } from "@/templates/types";

const spec = (slug: string) => ({ slug, name: slug, plural: slug });
const doc = (primary?: string, secondary: string[] = [], systemOfMedicine?: string) => ({
  primarySpecialty: primary ? spec(primary) : undefined,
  secondarySpecialties: secondary.map(spec),
  ...(systemOfMedicine ? { systemOfMedicine } : {}),
});

describe("photos by specialty", () => {
  it("picks the set for the primary specialty first, then the others, then the system of medicine", () => {
    expect(photoGroupFor(doc("dermatologist"))).toBe("skin");
    expect(photoGroupFor(doc("paediatrician", ["neonatologist"]))).toBe("kids");
    expect(photoGroupFor(doc("general-physician", ["cardiologist"]))).toBe("heart");
    expect(photoGroupFor(doc("gynaecologist", ["dermatologist"]))).toBe("women");
    expect(photoGroupFor(doc("dentist"))).toBe("dental");
    expect(photoGroupFor(doc("ophthalmologist"))).toBe("eye");
    expect(photoGroupFor(doc("ent-specialist"))).toBe("ent");
    expect(photoGroupFor(doc("psychiatrist"))).toBe("mind");
    expect(photoGroupFor(doc("general-physician", [], "ayurveda"))).toBe("ayurveda");
    expect(photoGroupFor(doc("general-physician", [], "homeopathy"))).toBe("homeo");
    expect(photoGroupFor(doc("homoeopathic-doctor"))).toBe("homeo");
    expect(photoGroupFor(doc("consultant-homeopath"))).toBe("homeo");
    expect(photoGroupFor(doc("general-physician"))).toBeUndefined();
  });

  it("has sets for brain, kidney, stomach, cancer care and surgery", () => {
    expect(photoGroupFor(doc("neurologist"))).toBe("neuro");
    expect(photoGroupFor(doc("neurosurgeon"))).toBe("neuro");
    expect(photoGroupFor(doc("urologist"))).toBe("uro");
    expect(photoGroupFor(doc("nephrologist"))).toBe("uro");
    expect(photoGroupFor(doc("gastroenterologist"))).toBe("gastro");
    expect(photoGroupFor(doc("hepatologist"))).toBe("gastro");
    expect(photoGroupFor(doc("surgical-oncologist"))).toBe("oncology");
    expect(photoGroupFor(doc("radiation-oncologist"))).toBe("oncology");
    expect(photoGroupFor(doc("general-surgeon"))).toBe("surgery");
    expect(photoGroupFor(doc("laparoscopic-surgeon"))).toBe("surgery");
    // Specialty surgeons keep their own field's photos.
    expect(photoGroupFor(doc("paediatric-surgeon"))).toBe("kids");
    expect(photoGroupFor(doc("cardiothoracic-surgeon"))).toBe("heart");
    expect(photoGroupFor(doc("spine-surgeon"))).toBe("ortho");
    expect(photoGroupFor(doc("plastic-surgeon"))).toBe("skin");
  });

  it("has sets for lungs and for diabetes, thyroid and hormones", () => {
    expect(photoGroupFor(doc("pulmonologist"))).toBe("pulmo");
    expect(photoGroupFor(doc("endocrinologist"))).toBe("endo");
    expect(photoGroupFor(doc("diabetologist"))).toBe("endo");
    expect(photoGroupForSlug(slugify("Chest physician and asthma specialist"))).toBe("pulmo");
    expect(photoGroupForSlug(slugify("Thyroid specialist"))).toBe("endo");
    // Endodontists stay dental.
    expect(photoGroupFor(doc("endodontist"))).toBe("dental");
  });

  it("matches typed specialties by their words, primary first", () => {
    const typed = (name: string) => photoGroupForSlug(slugify(name));
    expect(typed("Consultant Gynecologist")).toBe("women");
    expect(typed("Obstetrician & Gynaecologist")).toBe("women");
    expect(typed("Pediatric Neurologist")).toBe("neuro");
    expect(typed("Orthodontist")).toBe("dental");
    expect(typed("Orthopedic surgeon")).toBe("ortho");
    expect(typed("ENT surgeon")).toBe("ent");
    expect(typed("GI and Liver specialist")).toBe("gastro");
    expect(typed("Uro-oncologist")).toBe("oncology");
    expect(typed("Laparoscopic & Bariatric Surgeon")).toBe("surgery");
    expect(typed("Consultant Diabetologist")).toBe("endo");
    expect(typed("General Physician")).toBeUndefined();
    // A typed primary beats a listed secondary.
    expect(photoGroupFor(doc("consultant-gynecologist", ["dermatologist"]))).toBe("women");
  });

  it("maps every seeded specialty the same way by list and by words", () => {
    // Words alone must not send a listed specialty to a different set (e.g. neurologist → urology).
    for (const s of SEED_SPECIALTIES) {
      const slug = s.slug ?? slugify(s.name);
      const listed = photoGroupFor(doc(slug));
      const byWords = photoGroupForSlug(`dr-${slug}`);
      if (listed && byWords) expect(byWords, slug).toBe(listed);
    }
  });

  it("gives single-specialty hospital types their set", () => {
    expect(hospitalPhotoGroup("maternity-hospital")).toBe("women");
    expect(hospitalPhotoGroup("orthopaedic-hospital")).toBe("ortho");
    expect(hospitalPhotoGroup("surgical-hospital")).toBe("surgery");
    expect(hospitalPhotoGroup("multispecialty-hospital")).toBeUndefined();
    expect(hospitalPhotoGroup(undefined)).toBeUndefined();
  });

  it("names every set", () => {
    for (const key of Object.keys(PHOTO_SETS)) expect(PHOTO_GROUP_LABEL[key as keyof typeof PHOTO_GROUP_LABEL], key).toBeTruthy();
    expect(exists("public/templates/specialty/CREDITS.md")).toBe(true);
  });

  it("falls back to the design's own photos, else general clinic photos", () => {
    const own = { ...PHOTO_SETS.general, key: "general" as const, band: { src: "/own.jpg", alt: "own" } };
    expect(specialtyPhotos(doc("general-physician"), own).band.src).toBe("/own.jpg");
    expect(specialtyPhotos(doc("general-physician")).key).toBe("general");
    expect(specialtyPhotos(doc("orthopaedic-surgeon"), own).key).toBe("ortho");
  });

  it("has every photo file on disk", () => {
    for (const set of Object.values(PHOTO_SETS)) {
      expect(set.hero).toHaveLength(4);
      for (const p of [...set.hero, set.band, set.side, set.feature]) expect(existsSync(path.join("public", p.src)), p.src).toBe(true);
    }
  });
});

describe("own clinics vs visited hospitals", () => {
  const clinic = (id: string, type: PublicClinic["type"]) => ({ id, type }) as PublicClinic;
  it("shows own clinics in full and lists hospital visits briefly", () => {
    const r = splitClinics([clinic("a", "own_clinic"), clinic("h", "hospital_visiting"), clinic("b", "other")]);
    expect(r.main.map((c) => c.id)).toEqual(["a", "b"]);
    expect(r.visiting.map((c) => c.id)).toEqual(["h"]);
  });
  it("shows the first hospital in full when the doctor only visits hospitals", () => {
    const r = splitClinics([clinic("h1", "hospital_visiting"), clinic("h2", "hospital_visiting")]);
    expect(r.main.map((c) => c.id)).toEqual(["h1"]);
    expect(r.visiting.map((c) => c.id)).toEqual(["h2"]);
  });
});
