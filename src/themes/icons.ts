import { Activity, Baby, Bone, Brain, Droplet, Droplets, Ear, Eye, Flower2, HandHeart, HeartPulse, Hospital, Leaf, Ribbon, Scissors, Smile, Sparkles, Stethoscope, Syringe, Wind, type LucideIcon } from "lucide-react";
import type { DoctorCategoryIcon } from "@/templates/doctor-categories";
import type { ThemeIconKey } from "@/themes/specialty";

/** Theme icon key → lucide component (kept apart from the config so the config stays plain data). */
export const THEME_ICONS: Record<ThemeIconKey, LucideIcon> = {
  stethoscope: Stethoscope,
  sparkles: Sparkles,
  smile: Smile,
  eye: Eye,
  ear: Ear,
  "heart-pulse": HeartPulse,
  leaf: Leaf,
  droplets: Droplets,
  activity: Activity,
  baby: Baby,
  "flower-2": Flower2,
  bone: Bone,
  hospital: Hospital,
};

/** Doctor design category icon → lucide component (templates/doctor-categories.ts). */
export const DOCTOR_CATEGORY_ICONS: Record<DoctorCategoryIcon, LucideIcon> = {
  stethoscope: Stethoscope,
  flower: Flower2,
  baby: Baby,
  sparkles: Sparkles,
  smile: Smile,
  bone: Bone,
  heart: HeartPulse,
  ear: Ear,
  eye: Eye,
  leaf: Leaf,
  droplets: Droplets,
  mind: HandHeart,
  brain: Brain,
  gut: Activity,
  kidney: Droplet,
  lungs: Wind,
  syringe: Syringe,
  ribbon: Ribbon,
  scissors: Scissors,
};
