import {
  Activity,
  Apple,
  Baby,
  Bone,
  Brain,
  ClipboardCheck,
  Droplet,
  Eye,
  HeartPulse,
  House,
  Pill,
  Smile,
  Sparkles,
  Stethoscope,
  Syringe,
  Thermometer,
  Users,
  Wind,
  type LucideIcon,
} from "lucide-react";
import type { ServiceIcon } from "@/content/service-descriptions";

/**
 * Service icon key (content/service-descriptions.ts) → lucide icon. A plain
 * module, so server-rendered designs and client components can both use it.
 */
export const SERVICE_ICONS: Record<ServiceIcon, LucideIcon> = {
  stethoscope: Stethoscope,
  droplet: Droplet,
  heart: HeartPulse,
  syringe: Syringe,
  clipboard: ClipboardCheck,
  thermometer: Thermometer,
  apple: Apple,
  users: Users,
  activity: Activity,
  baby: Baby,
  bone: Bone,
  eye: Eye,
  smile: Smile,
  brain: Brain,
  wind: Wind,
  sparkles: Sparkles,
  home: House,
  pill: Pill,
};
