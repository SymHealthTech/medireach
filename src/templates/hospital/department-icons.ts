import {
  Activity,
  Ambulance,
  Baby,
  Bone,
  Brain,
  Droplets,
  Ear,
  Eye,
  Flower2,
  HeartPulse,
  Microscope,
  Pill,
  ScanLine,
  Scissors,
  Smile,
  Stethoscope,
  Syringe,
  Wind,
  type LucideIcon,
} from "lucide-react";

/**
 * An icon for a hospital department or speciality, from words in its name
 * ("Obstetrics and Gynaecology" → flower, "Radiology" → scan). Shared by the
 * hospital designs (server and client parts); not a "use client" file.
 */
const RULES: [RegExp, LucideIcon][] = [
  [/emergenc|casualty|trauma|accident/i, Ambulance],
  [/critical|icu|intensive/i, Activity],
  [/anaesth|anesth/i, Syringe],
  [/gyn|obstet|maternity|women|ivf|fertility/i, Flower2],
  [/paediat|pediat|child|neonat|nicu/i, Baby],
  [/ortho|bone|joint|spine|physio/i, Bone],
  [/cardi|heart/i, HeartPulse],
  [/neuro|brain/i, Brain],
  [/eye|ophthal/i, Eye],
  [/ent\b|ear|nose|throat/i, Ear],
  [/radio|imaging|x-ray|scan|sonograph/i, ScanLine],
  [/patholog|lab/i, Microscope],
  [/surg/i, Scissors],
  [/nephro|kidney|dialysis|urolog/i, Droplets],
  [/pulmo|chest|lung|respir/i, Wind],
  [/dent/i, Smile],
  [/pharma/i, Pill],
];

export function departmentIcon(name: string): LucideIcon {
  return RULES.find(([re]) => re.test(name))?.[1] ?? Stethoscope;
}
