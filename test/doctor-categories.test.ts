import { describe, expect, it } from "vitest";
import { SEED_SPECIALTIES } from "@/data/masters";
import { DOCTOR_DESIGN_GROUPS, designSummary, intakeDataSchema } from "@/lib/intake/form";
import { SAMPLE_DESIGNS, doctorDesignCategory, doctorDesignPhotoGroup } from "@/lib/sample-designs";
import { slugify } from "@/lib/slug";
import { DOCTOR_CATEGORIES, GENERAL_DOCTOR_CATEGORY, categoryPhotoGroup, doctorCategory, doctorCategoryFor } from "@/templates/doctor-categories";
import { PHOTO_SETS } from "@/templates/shared/specialty-photos";
import { DOCTOR_CATEGORY_ICONS } from "@/themes/icons";

describe("doctor design categories", () => {
  it("puts the five built designs under general physician / consultant, first", () => {
    expect(DOCTOR_CATEGORIES[0]!.value).toBe(GENERAL_DOCTOR_CATEGORY);
    const general = DOCTOR_DESIGN_GROUPS.find((g) => g.value === GENERAL_DOCTOR_CATEGORY)!;
    expect(general.designs.map((d) => d.value)).toEqual(SAMPLE_DESIGNS.filter((d) => d.categories.includes(GENERAL_DOCTOR_CATEGORY)).map((d) => d.key));
    expect(general.designs.every((d) => d.ready && d.sampleHref.startsWith("/sample/"))).toBe(true);
    expect(general.designs.map((d) => d.label)).toEqual(["Design 1", "Design 2", "Design 3", "Design 4", "Design 5"]);
  });

  it("shows every specialty category as three slots: its built designs first, then coming soon", () => {
    for (const g of DOCTOR_DESIGN_GROUPS.filter((x) => x.value !== GENERAL_DOCTOR_CATEGORY)) {
      const built = SAMPLE_DESIGNS.filter((d) => d.ready && d.categories.includes(g.value));
      expect(g.designs).toHaveLength(3);
      expect(g.designs.slice(0, built.length).map((d) => d.value)).toEqual(built.map((d) => d.key));
      expect(g.designs.slice(built.length).every((d) => !d.ready && d.value.startsWith(`${g.value}:`))).toBe(true);
    }
    const skin = DOCTOR_DESIGN_GROUPS.find((g) => g.value === "dermatologist")!;
    expect(skin.designs[0]).toMatchObject({ value: "t6", label: "Design 1", sub: "Lumen", ready: true, sampleHref: "/sample/neel-khandekar?design=t6" });
  });

  it("has unique values, an icon each, and the important specialties", () => {
    const values = DOCTOR_CATEGORIES.map((c) => c.value);
    expect(new Set(values).size).toBe(values.length);
    for (const c of DOCTOR_CATEGORIES) expect(DOCTOR_CATEGORY_ICONS[c.icon]).toBeTruthy();
    for (const v of ["gynaecologist", "paediatrician", "dermatologist", "dentist", "orthopaedic", "cardiologist", "ent", "eye", "ayurveda", "homeopathy"]) expect(values).toContain(v);
  });

  it("maps specialties (slugs or typed names) to their category", () => {
    expect(doctorCategoryFor("general-physician")).toBe("general");
    expect(doctorCategoryFor("Consultant Physician")).toBe("general");
    expect(doctorCategoryFor("Haematologist")).toBe("general");
    expect(doctorCategoryFor("")).toBe("general");
    expect(doctorCategoryFor("Consultant Gynecologist")).toBe("gynaecologist");
    expect(doctorCategoryFor("obstetrician")).toBe("gynaecologist");
    expect(doctorCategoryFor("Pediatric neurologist")).toBe("neurologist");
    expect(doctorCategoryFor("paediatric-dentist")).toBe("dentist");
    expect(doctorCategoryFor("Paediatric Surgeon")).toBe("paediatrician");
    expect(doctorCategoryFor("neurosurgeon")).toBe("neurologist");
    expect(doctorCategoryFor("Homoeopathic Doctor")).toBe("homeopathy");
    expect(doctorCategoryFor("ayurvedic-doctor")).toBe("ayurveda");
    expect(doctorCategoryFor("Unani Doctor")).toBe("general");
    expect(doctorCategoryFor("ENT Specialist")).toBe("ent");
    expect(doctorCategoryFor("ophthalmologist")).toBe("eye");
  });

  it("falls back to the system of medicine", () => {
    expect(doctorCategoryFor("", "ayurveda")).toBe("ayurveda");
    expect(doctorCategoryFor("", "homeopathy")).toBe("homeopathy");
    expect(doctorCategoryFor("", "dental")).toBe("dentist");
    expect(doctorCategoryFor("", "allopathy")).toBe("general");
    // The specialty wins over the system.
    expect(doctorCategoryFor("Dermatologist", "ayurveda")).toBe("dermatologist");
  });

  it("gives every seeded specialty a category, and each quick pick maps back to its own category", () => {
    for (const s of SEED_SPECIALTIES) expect(doctorCategory(doctorCategoryFor(s.slug ?? slugify(s.name)))).toBeTruthy();
    for (const c of DOCTOR_CATEGORIES) for (const name of c.specialties) expect(doctorCategoryFor(name), name).toBe(c.value);
  });

  it("keeps the category the doctor looked at in the form, and tells the team", () => {
    const data = intakeDataSchema("doctor").parse({ designCategory: "gynaecologist", websiteDesign: "" });
    expect(data.designCategory).toBe("gynaecologist");
    expect(intakeDataSchema("doctor").parse({ designCategory: "nope" }).designCategory).toBe("");
    expect(designSummary("doctor", data).website).toBe("Not decided (looked at Gynaecologist designs)");
    expect(designSummary("doctor", { websiteDesign: "t2", designCategory: "general" }).website).toBe("Clinic Modern");
  });

  it("gives every specialty category an area and its own photo set; general follows the doctor's specialty", () => {
    for (const c of DOCTOR_CATEGORIES) {
      expect(c.area.length).toBeGreaterThan(2);
      if (c.value === GENERAL_DOCTOR_CATEGORY) expect(categoryPhotoGroup(c)).toBeUndefined();
      else expect(PHOTO_SETS[categoryPhotoGroup(c)!], c.value).toBeTruthy();
    }
    expect(categoryPhotoGroup(doctorCategory("homeopathy"))).toBe("ayurveda");
  });

  it("general designs take the specialty's photos; a design made for a category keeps its own", () => {
    for (const d of SAMPLE_DESIGNS.filter((x) => x.categories.includes(GENERAL_DOCTOR_CATEGORY))) {
      expect(doctorDesignCategory(d.key).value).toBe(GENERAL_DOCTOR_CATEGORY);
      expect(doctorDesignPhotoGroup(d.key, "heart")).toBe("heart");
      expect(doctorDesignPhotoGroup(d.key, undefined)).toBeUndefined();
    }
    expect(doctorDesignCategory("").value).toBe(GENERAL_DOCTOR_CATEGORY);
    // Lumen (dermatologists) keeps the skin photos.
    expect(doctorDesignCategory("t6").value).toBe("dermatologist");
    expect(doctorDesignPhotoGroup("t6", "heart")).toBe("skin");
    expect(doctorDesignPhotoGroup("t6", undefined)).toBe("skin");
    // A future gynaecologist design keeps women's health photos whatever else the doctor adds.
    SAMPLE_DESIGNS.push({ ...SAMPLE_DESIGNS[0]!, key: "t99" as never, categories: ["gynaecologist"] });
    try {
      expect(doctorDesignCategory("t99").value).toBe("gynaecologist");
      expect(doctorDesignPhotoGroup("t99", "endo")).toBe("women");
    } finally {
      SAMPLE_DESIGNS.pop();
    }
  });
});
