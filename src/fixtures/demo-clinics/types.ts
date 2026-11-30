import type { InquiryStatus, InquiryTime } from "@/lib/inquiries";
import type { ThemeKey } from "@/themes/specialty";

/**
 * A FICTIONAL demo clinic: everything needed to show a complete clinic
 * website (/sample/clinic/{key}) and its demo dashboard without a database.
 * Phone numbers are +91 20000 0xxxx (a Pune landline format with a local number starting 0, which no real number has); registration numbers
 * start with "DEMO-".
 */
export interface DemoClinic {
  key: string;
  subdomain: string;
  /** Clinic layout slot (the design). */
  siteTemplateId: "t2" | "t3" | "t4";
  themeKey: ThemeKey;
  name: string;
  category: { slug: string; name: string; plural: string };
  tagline: string;
  shortDescription: string;
  /** Paragraphs of the About text. */
  about: string[];
  yearStarted: number;
  languages: string[];
  logo: { url: string; alt: string };
  cover: { url: string; alt: string };
  address: {
    line1: string;
    line2?: string;
    area: { slug: string; name: string };
    city: { slug: string; name: string; state: string };
    pincode: string;
    landmark?: string;
    parkingNote?: string;
  };
  geo: { lat: number; lng: number };
  /** 10-digit numbers. */
  phones: string[];
  whatsapp: string;
  email: string;
  links: Partial<Record<"googleBusiness" | "practo" | "instagram" | "facebook" | "youtube" | "website", string>>;
  is24x7: boolean;
  timings: { day: number; slots: { open: string; close: string }[] }[];
  appointmentNote: string;
  services: { group?: string; name: string; description?: string }[];
  facilities: { name: string; description?: string }[];
  equipment: { name: string; description?: string }[];
  /** A doctor without a photo shows the design's initials tile. */
  doctors: { name: string; specialty: string; qualifications: string; role?: string; photo?: { url: string; alt: string } }[];
  awards: { title: string; awardingBody?: string; year?: number }[];
  registration: { authority: string; number: string };
  insurance: { cashless: boolean; providers: string[] };
  gallery: { url: string; alt: string; caption?: string }[];
  /** Appointment requests shown in the demo dashboard (dated relative to now). */
  inquiries: { name: string; phone: string; email?: string; daysAgo: number; preferredInDays?: number; preferredTime?: InquiryTime; doctor?: string; message: string; status: InquiryStatus }[];
}
