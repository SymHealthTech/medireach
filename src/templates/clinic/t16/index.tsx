import { SITE_STOCK, pickAboutPhoto, stockHero, stockPhoto } from "@/templates/design-photos";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarCheck,
  Car,
  Check,
  Clock,
  Info,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Siren,
  Stethoscope,
  X,
} from "lucide-react";
import { Gallery } from "@/components/public/Gallery";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { absUrl } from "@/lib/site";
import { openDaysSummary } from "@/lib/timings";
import { facilityIcon, initials, LINK_LABELS, serviceGroups } from "@/templates/clinic/helpers";
import { HeroSlides } from "@/templates/clinic/t2/HeroSlides";
import { BackToTop, BookDoctor, OpenNow, WeekBoard } from "@/templates/clinic/t2/Interactive";
import { SiteAppointmentForm } from "@/templates/clinic/t2/SiteAppointmentForm";
import { ShowAfter } from "@/templates/portfolio/classic/ShowAfter";
import { CountUp, RevealObserver } from "@/templates/portfolio/t2/Motion";
import type { PublicSiteDoctor, SiteTemplateProps } from "@/templates/types";
import { NatureQuiz, NotesReader, SeasonRibbon, TreatmentFinder } from "./Interactive";
import { Nav, type NavLink } from "./Nav";

/**
 * Ayurveda clinic design 3 — "Kamal" (clinic slot t16; Design 3 in the
 * Ayurveda clinic picker). Named after the lotus: cream and blush with deep
 * plum ink, lotus pink, lotus-leaf green and pollen gold. Light Fraunces
 * headings with one italic word in lotus pink over a soft wash; photos in a
 * lotus-petal frame, a lotus that opens behind the hero, ripples on still
 * water and petals drifting down. Where Tulsi is an old Ayurvedic house and
 * Kesar a clinic for the working week, Kamal is quiet and Kerala-leaning.
 *
 * Hero: name, tagline, buttons and one strip with hours, physicians and the
 * way there, beside the clinic's photos blooming into focus in a petal.
 * Then about; what Ayurveda is and isn't, with Ayurveda in India; "your
 * nature", seven questions whose answers lean towards Vata, Pitta or Kapha
 * (a conversation starter, nothing stored); treatments as an index you can
 * search; Kerala's therapies (only those the clinic lists) and Panchakarma
 * (only when listed); the first visit along a lotus stem that grows, with
 * the eight-fold examination; the six seasons on a ribbon of the year with
 * today marked; the clinic's notes (lib/procedures.ts) with a full-page
 * reader; the doctors in petal frames; taking medicines safely over a lotus
 * leaf; facilities; timings with an emergency note; registration and
 * insurance; gallery; appointment on plum; map; quick facts; plum footer.
 *
 * Every section hides itself when empty. Presentation only: H1, intro,
 * quick facts and JSON-LD come from SiteView. NMC / NCISM: no ratings,
 * reviews, testimonials, before/after photos, cure, "no side effects" or
 * "100% natural / safe" claims; conditions are listed for information.
 * Shared parts (slideshow, open badge, week table, form, back to top) come
 * from Bright Care, re-coloured by `.km-theme`.
 */

const STOCK = SITE_STOCK["kamal"]!;

/** Rounded to 2 places, so the server's and the browser's markup match. */
const r2 = (n: number) => Math.round(n * 100) / 100;

/** A petal of length l and width w, pointing up from (0, 0). */
const petal = (l: number, w: number) => `M0 0 C ${-w} ${r2(-l * 0.35)} ${r2(-w * 0.6)} ${r2(-l * 0.85)} 0 ${-l} C ${r2(w * 0.6)} ${r2(-l * 0.85)} ${w} ${r2(-l * 0.35)} 0 0 Z`;

/** The clip path for the petal-shaped photo frames (`.km-petal`). */
function PetalClip() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <clipPath id="km-petal" clipPathUnits="objectBoundingBox">
          <path d="M0.5 0 C0.79 0.1 1 0.36 1 0.62 C1 0.86 0.78 1 0.5 1 C0.22 1 0 0.86 0 0.62 C0 0.36 0.21 0.1 0.5 0 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}

/** A lotus that opens once, petal by petal, from its base. */
function LotusBloom({ className, light }: { className?: string; light?: boolean }) {
  const petals = [
    { r: -80, l: 120, w: 34 },
    { r: 80, l: 120, w: 34 },
    { r: -54, l: 150, w: 40 },
    { r: 54, l: 150, w: 40 },
    { r: -27, l: 172, w: 44 },
    { r: 27, l: 172, w: 44 },
    { r: 0, l: 186, w: 46 },
  ];
  return (
    <svg aria-hidden viewBox="-200 -195 400 205" className={cn("pointer-events-none overflow-visible", className)}>
      <g className="km-open">
        {petals.map((p, i) => (
          <path
            key={p.r}
            d={petal(p.l, p.w)}
            fill={light ? "rgb(247 169 192 / 0.12)" : i < 2 ? "#f7c9d6" : i < 4 ? "#f3b0c3" : i < 6 ? "#ec93ad" : "#e47596"}
            fillOpacity={light ? 1 : 0.55}
            stroke={light ? "rgb(233 185 73 / 0.5)" : "#e9b949"}
            strokeWidth="1.4"
            style={{ ["--r" as string]: `${p.r}deg`, ["--d" as string]: `${200 + i * 90}ms` }}
          />
        ))}
      </g>
    </svg>
  );
}

/** Ripples on still water, spreading out slowly. */
function Ripples({ className, light }: { className?: string; light?: boolean }) {
  const stroke = light ? "rgb(255 255 255 / 0.25)" : "#e9b6c4";
  return (
    <svg aria-hidden viewBox="-200 -60 400 120" className={cn("pointer-events-none overflow-visible", className)}>
      {["km-ripple", "km-ripple km-ripple-2", "km-ripple km-ripple-3"].map((c) => (
        <ellipse key={c} className={c} rx="190" ry="44" fill="none" stroke={stroke} strokeWidth="1.5" />
      ))}
      <ellipse rx="120" ry="26" fill="none" stroke={stroke} strokeWidth="1" opacity=".6" />
    </svg>
  );
}

/** A few lotus petals drifting down through the hero. */
function FallingPetals() {
  const drops = [
    { left: "6%", dur: "24s", delay: "-2s", size: 16 },
    { left: "22%", dur: "30s", delay: "-14s", size: 12 },
    { left: "48%", dur: "26s", delay: "-8s", size: 14 },
    { left: "71%", dur: "32s", delay: "-20s", size: 11 },
    { left: "90%", dur: "28s", delay: "-5s", size: 15 },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {drops.map((d) => (
        <svg key={d.left} viewBox="-12 -26 24 28" className="km-fall absolute top-0" style={{ left: d.left, width: d.size, animationDuration: d.dur, animationDelay: d.delay }}>
          <path d={petal(24, 10)} fill="#ec93ad" opacity=".7" />
        </svg>
      ))}
    </div>
  );
}

/** A lotus drawn in a single gold line, for quiet corners. */
function LotusLine({ className, light }: { className?: string; light?: boolean }) {
  const c = light ? "#e9b949" : "#d9577e";
  return (
    <svg aria-hidden viewBox="-70 -64 140 84" className={className} fill="none" stroke={c} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
      <path d={petal(56, 16)} />
      <path d={petal(46, 14)} transform="rotate(-32)" />
      <path d={petal(46, 14)} transform="rotate(32)" />
      <path d={petal(34, 12)} transform="rotate(-64)" />
      <path d={petal(34, 12)} transform="rotate(64)" />
      <path d="M-62 10 Q -31 2 0 10 T 62 10" stroke={light ? "rgb(255 255 255 / 0.5)" : "#3e7550"} />
      <path d="M-40 18 Q -20 12 0 18 T 40 18" stroke={light ? "rgb(255 255 255 / 0.3)" : "#3e7550"} opacity=".6" />
    </svg>
  );
}

function Eyebrow({ children, dev, light, center }: { children: React.ReactNode; dev?: string; light?: boolean; center?: boolean }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-3", center && "justify-center")}>
      <span className={cn("inline-flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.2em]", light ? "text-km-gold" : "text-km-lotus-2")}>
        <svg aria-hidden viewBox="-12 -24 24 26" className="h-3.5 w-3">
          <path d={petal(22, 9)} fill="currentColor" />
        </svg>
        {children}
      </span>
      {dev && (
        <span aria-hidden className={cn("text-[15px] font-semibold", light ? "text-white/45" : "text-km-muted/70")}>
          {dev}
        </span>
      )}
    </p>
  );
}

function SectionHead({
  eyebrow,
  dev,
  title,
  word,
  after,
  intro,
  id,
  light,
  center = true,
  className,
}: {
  eyebrow: string;
  dev?: string;
  title: string;
  word?: string;
  after?: string;
  intro?: string;
  id: string;
  light?: boolean;
  center?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("cm-reveal mb-12 sm:mb-14", center ? "mx-auto max-w-2xl text-center" : "max-w-2xl", className)}>
      <Eyebrow light={light} center={center} dev={dev}>
        {eyebrow}
      </Eyebrow>
      <h2 id={id} className={cn("mt-5 font-display text-[38px] font-medium leading-[1.06] tracking-[-0.02em] sm:text-[56px]", light ? "text-white" : "text-km-plum")}>
        {title}
        {word && (
          <>
            {" "}
            <span className={cn("km-key", light && "km-key-light")}>{word}</span>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {intro && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/75" : "text-km-muted")}>{intro}</p>}
    </div>
  );
}

function Portrait({ d, sizes, className }: { d: PublicSiteDoctor; sizes: string; className?: string }) {
  return (
    <div className={cn("km-petal relative aspect-[4/5] overflow-hidden bg-km-lotus-soft", className)}>
      {d.photo ? (
        <Image src={d.photo.url} alt={d.photo.alt} fill sizes={sizes} className="object-cover object-top" />
      ) : (
        <span aria-hidden className="flex size-full items-center justify-center pt-10 font-display text-6xl font-medium text-km-plum">
          {initials(d.name)}
        </span>
      )}
    </div>
  );
}

function DoctorFeature({ d, clinic }: { d: PublicSiteDoctor; clinic: string }) {
  const quals = (d.qualifications ?? "")
    .split(",")
    .map((q) => q.trim())
    .filter(Boolean);
  return (
    <div className="grid items-center gap-14 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
      <div className="cm-reveal cm-left relative mx-auto w-full max-w-[380px]">
        <LotusBloom className="absolute -bottom-[6%] left-1/2 w-[150%] -translate-x-1/2" />
        <Portrait d={d} sizes="(min-width:768px) 380px, 85vw" className="shadow-km-lg" />
        {d.role && <span className="absolute -right-2 top-1/3 rounded-full bg-km-gold px-4 py-2 text-sm font-extrabold text-km-plum shadow-km">{d.role}</span>}
      </div>
      <div className="cm-reveal cm-right min-w-0">
        <Eyebrow dev="वैद्य">Your physician</Eyebrow>
        <h3 className="mt-5 font-display text-[44px] font-medium leading-[1.02] tracking-[-0.02em] text-km-plum sm:text-[62px]">{d.name}</h3>
        {d.specialty && <p className="mt-3 font-display text-[24px] italic text-km-lotus-2">{d.specialty}</p>}
        {quals.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {quals.map((q) => (
              <li key={q} className="rounded-full bg-km-paper px-4 py-1.5 text-sm font-bold text-km-plum ring-1 ring-km-line">
                {q}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-7 max-w-xl text-[18px] leading-relaxed text-km-muted">
          At {clinic}, the physician who takes your history at the first visit is the one you see at every follow-up, and who plans and supervises your therapies.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="inline-flex min-h-12 items-center rounded-full bg-km-plum px-6 text-white">
            <BookDoctor name={d.name} className="!text-white hover:!text-km-gold" />
          </span>
          {d.url && (
            <a
              href={d.url}
              {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-km-paper px-6 text-sm font-bold text-km-plum ring-1 ring-km-line transition hover:ring-km-plum"
            >
              Full profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function DoctorCard({ d, i, offset }: { d: PublicSiteDoctor; i: number; offset?: boolean }) {
  return (
    <li className={cn("cm-reveal", offset && i % 2 === 1 && "sm:mt-20")} style={{ ["--cm-delay" as string]: `${(i % 3) * 110}ms` }}>
      <article className="km-card flex h-full flex-col items-center text-center">
        <div className="relative w-full max-w-[300px]">
          <Portrait d={d} sizes="300px" className="shadow-km" />
          {d.role && <span className="absolute -right-1 bottom-10 rounded-full bg-km-gold px-3.5 py-1.5 text-xs font-extrabold text-km-plum shadow-km">{d.role}</span>}
        </div>
        <h3 className="mt-7 font-display text-[30px] font-medium leading-tight tracking-[-0.01em] text-km-plum">{d.name}</h3>
        {d.specialty && <p className="mt-1 font-display italic text-km-lotus-2">{d.specialty}</p>}
        {d.qualifications && <p className="mt-3 max-w-xs text-sm leading-relaxed text-km-muted">{d.qualifications}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <BookDoctor name={d.name} className="!text-km-plum hover:!text-km-lotus-2" />
          {d.url && (
            <a href={d.url} {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})} className="inline-flex items-center gap-1 text-sm font-bold text-km-muted hover:text-km-plum">
              Profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

/* Kerala's therapies: shown only for those the clinic lists (by name). */
type TherapyIcon = "hands" | "bundle" | "drops" | "stream" | "leaf";
const KERALA: { re: RegExp; name: string; dev?: string; meaning: string; text: string; time: string; icon: TherapyIcon }[] = [
  { re: /abhyang/i, name: "Abhyanga", dev: "अभ्यंग", meaning: "Oil massage", text: "Full-body massage with warm medicated oil in long, even strokes, usually followed by steam.", time: "About 45–60 minutes", icon: "hands" },
  { re: /ela ?kizhi|patra pinda/i, name: "Elakizhi", meaning: "Ela, leaf · Kizhi, bundle", text: "Bundles of herbal leaves, fried in medicated oil, are warmed again and again and pressed over the body.", time: "About 45 minutes", icon: "bundle" },
  { re: /podi ?kizhi|churna pinda/i, name: "Podikizhi", meaning: "Podi, powder · Kizhi, bundle", text: "Bundles of herbal powders are warmed and pressed over the body, with little or no oil.", time: "About 45 minutes", icon: "bundle" },
  { re: /n?java?ra ?kizhi|shashtika/i, name: "Njavarakizhi", meaning: "Njavara, a Kerala rice · Kizhi, bundle", text: "Bundles of njavara rice cooked in milk and a herbal decoction are rubbed over the body while warm, after an oil massage.", time: "About 60 minutes", icon: "bundle" },
  { re: /pizhichil|sarvanga ?dhara/i, name: "Pizhichil", meaning: "Squeezing", text: "Warm medicated oil is squeezed from cloths over the body in a steady flow while it is gently massaged, usually by two therapists.", time: "About 60 minutes", icon: "drops" },
  { re: /shiro ?dhara/i, name: "Shirodhara", dev: "शिरोधारा", meaning: "Shira, head · Dhara, stream", text: "A steady stream of warm oil, milk or buttermilk is poured over the forehead from a vessel that swings gently above.", time: "About 45 minutes", icon: "stream" },
  { re: /takra ?dhara|thakra ?dhara/i, name: "Takradhara", meaning: "Takra, buttermilk · Dhara, stream", text: "Shirodhara given with medicated buttermilk.", time: "About 45 minutes", icon: "stream" },
  { re: /thala ?pothichil|shiro ?lepa/i, name: "Thalapothichil", meaning: "Thala, head · Pothichil, wrapping", text: "A paste of herbs mixed with buttermilk is spread over the head and wrapped in a leaf, then left for a while.", time: "About 45 minutes", icon: "leaf" },
];

function TherapySign({ k }: { k: TherapyIcon }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg aria-hidden viewBox="-16 -16 32 32" className="size-7">
      {k === "bundle" && (
        <g {...p}>
          <path d="M-9 -2 C -11 8 -6 12 0 12 C 6 12 11 8 9 -2 C 6 -4 -6 -4 -9 -2 Z" />
          <path d="M-4 -5 L-6 -12 M0 -5 L0 -13 M4 -5 L6 -12" />
          <path d="M-7 -3 Q 0 0 7 -3" />
        </g>
      )}
      {k === "stream" && (
        <g {...p}>
          <path d="M-9 -13 H9 C 9 -6 5 -3 0 -3 C -5 -3 -9 -6 -9 -13 Z" />
          <path d="M0 -3 V8" strokeDasharray="2 2.5" />
          <path d="M-8 12 Q 0 8 8 12" />
        </g>
      )}
      {k === "drops" && (
        <g {...p}>
          <path d="M-5 -12 C -1 -6 1 -3 1 0 A6 6 0 0 1 -11 0 C -11 -3 -9 -6 -5 -12 Z" />
          <path d="M7 -2 C 9 1 10 3 10 5 A3.5 3.5 0 0 1 3 5 C 3 3 4 1 7 -2 Z" />
          <path d="M-12 11 Q 0 7 12 11" />
        </g>
      )}
      {k === "hands" && (
        <g {...p}>
          <path d="M-12 6 C -6 0 -2 -2 4 -2 C 8 -2 10 0 12 2" />
          <path d="M-12 12 C -6 7 -1 6 5 6 C 9 6 11 8 12 9" />
          <path d="M0 -13 C 2 -10 3 -8.5 3 -7 A3 3 0 0 1 -3 -7 C -3 -8.5 -2 -10 0 -13 Z" />
        </g>
      )}
      {k === "leaf" && (
        <g {...p}>
          <path d="M-12 10 C -12 -4 -2 -12 12 -12 C 12 2 4 10 -12 10 Z" />
          <path d="M-12 10 L6 -6" />
        </g>
      )}
    </svg>
  );
}

const DEV_NUM = ["१", "२", "३", "४", "५", "६", "७", "८"];

export default function ClinicKamal({ site: s, seo }: SiteTemplateProps) {
  const typeName = s.category?.name ?? "Ayurveda Clinic";
  const area = s.address.area.name;
  const city = s.address.city.name;
  const phone = s.phones[0];
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hello ${s.name}, I would like to book a visit.`)}` : undefined;
  const thisYear = new Date().getFullYear();
  const years = s.yearStarted && s.yearStarted < thisYear ? thisYear - s.yearStarted : undefined;
  const hasTimings = s.is24x7 || s.timings.some((t) => t.slots.length > 0);
  const hourLines =
    s.is24x7 || !hasTimings
      ? []
      : openDaysSummary(s.timings)
          .split(" | ")
          .map((line) => ({ days: line.split(" · ")[0]!, hours: line.split(" · ")[1] ?? "" }));
  const groups = serviceGroups(s).map((g) => ({ group: g.group, items: g.items.map((it) => ({ name: it.name, icon: it.icon, ...(it.text ? { text: it.text } : {}) })) }));
  const slides = [...(s.coverPhoto ? [{ src: s.coverPhoto.url, alt: s.coverPhoto.alt }] : []), ...stockHero(STOCK.hero, s.designPhotos)].slice(0, 4);
  const aboutPhoto = pickAboutPhoto("about", s.designPhotos, s.gallery[0], STOCK.about!);
  const band = stockPhoto(STOCK.band!, "band", s.designPhotos);
  const insurance = s.insurance && (s.insurance.cashless || s.insurance.providers.length > 0) ? s.insurance : undefined;
  const one = s.doctors.length === 1 ? s.doctors[0] : undefined;
  // Kerala therapies and Panchakarma are shown only to clinics that list them.
  const serviceNames = s.services.map((x) => x.name);
  const kerala = KERALA.filter((t) => serviceNames.some((n) => t.re.test(n)));
  const offered = [...s.services.flatMap((x) => [x.name, x.description ?? ""]), ...s.facilities.map((f) => f.name), ...s.equipment.map((e) => e.name)].join(" ");
  const panchakarma = /panchakarma|virechan|basti|vasti|nasya|vaman/i.test(offered);
  const therapies = kerala.length > 0 || panchakarma;

  const nav: NavLink[] = [
    { label: "About", href: "#about" },
    { label: "Your nature", href: "#nature" },
    ...(groups.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(therapies ? [{ label: kerala.length ? "Therapies" : "Panchakarma", href: "#therapies" }] : []),
    ...(s.procedures.length ? [{ label: "Notes", href: "#guides" }] : []),
    ...(s.doctors.length ? [{ label: s.doctors.length === 1 ? "Doctor" : "Doctors", href: "#doctors" }] : []),
    ...(hasTimings ? [{ label: "Timings", href: "#timings" }] : []),
    { label: "Contact", href: "#contact" },
    ...(s.cardUrl ? [{ label: "Visiting card", href: s.cardUrl }] : []),
  ];
  const footerLinks: NavLink[] = [
    ...nav.filter((l) => l.href.startsWith("#")),
    { label: "What Ayurveda is", href: "#ayurveda" },
    { label: "Your first visit", href: "#consultation" },
    { label: "Seasons", href: "#seasons" },
    ...(s.gallery.length ? [{ label: "Gallery", href: "#gallery" }] : []),
    ...(s.facilities.length || s.equipment.length ? [{ label: "Facilities", href: "#facilities" }] : []),
  ];
  const figures = [
    ...(years ? [{ value: years, suffix: "+", label: "Years in practice" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Physician" : "Physicians" }] : []),
    ...(s.services.length ? [{ value: s.services.length, suffix: "", label: "Treatments and therapies" }] : []),
  ];

  const is = [
    "A traditional system of medicine, recognised and regulated in India",
    "Care built from food, daily routine, medicines and therapies",
    "Practised by registered doctors with a BAMS degree",
    "Used alongside your family doctor and specialists",
  ];
  const isnt = [
    "A replacement for emergency care, surgery or a specialist",
    "Free of risk because it is natural",
    "A reason to stop medicines another doctor prescribed",
    "A promise of quick or certain results",
  ];
  const india = [
    { label: "Ministry of Ayush", text: "Ayurveda is one of the AYUSH systems of medicine, under the Government of India." },
    { label: "NCISM", text: "The National Commission for Indian System of Medicine regulates its education and practice." },
    { label: "BAMS", text: "Five and a half years of study with a one-year internship; many add an MD or MS (Ayurveda)." },
    { label: "Registration", text: "Every practitioner must be registered with a State Board or Council of Indian Medicine." },
  ];
  const steps = [
    { title: "Your story", time: "About 45 minutes", text: "The problem in your own words, then your digestion, sleep, energy, work and family's health." },
    { title: "The examination", time: "At the clinic", text: "The traditional examination with the pulse, tongue and eyes, alongside blood pressure, weight and your reports." },
    { title: "A written plan", time: "To take home", text: "Food, a routine for the season, and any medicines or therapies, with how long they are for." },
    { title: "Follow-ups", time: "Every 2–4 weeks", text: "To see how you are, review medicines and therapies, and adjust the plan with the seasons." },
  ];
  const bring = ["Recent reports, scans and prescriptions", "Every medicine and supplement you take, in its box", "A note of your usual meals and sleep times", "Your questions, written down"];
  const pariksha = [
    { dev: "नाडी", name: "Nadi", text: "Pulse" },
    { dev: "मूत्र", name: "Mutra", text: "Urine" },
    { dev: "मल", name: "Mala", text: "Bowels" },
    { dev: "जिह्वा", name: "Jihva", text: "Tongue" },
    { dev: "शब्द", name: "Shabda", text: "Voice" },
    { dev: "स्पर्श", name: "Sparsha", text: "Touch" },
    { dev: "दृक्", name: "Drik", text: "Eyes" },
    { dev: "आकृति", name: "Akriti", text: "Build" },
  ];
  const stages = [
    { name: "Purvakarma", what: "Preparation", text: "Medicated ghee for a few days, with oil massage and herbal steam." },
    { name: "Pradhana karma", what: "The main therapy", text: "The one or two therapies chosen for you, under the physician's supervision." },
    { name: "Paschat karma", what: "Recovery", text: "A graded diet, from thin rice gruel back to ordinary meals, with rest." },
  ];
  const five = [
    { dev: "वमन", name: "Vamana" },
    { dev: "विरेचन", name: "Virechana" },
    { dev: "बस्ति", name: "Basti" },
    { dev: "नस्य", name: "Nasya" },
    { dev: "रक्तमोक्षण", name: "Raktamokshana" },
  ];
  const safety = [
    { title: "Only as prescribed", text: "Take the dose and course your physician gives you, and come back for a review rather than carrying on alone." },
    { title: "From licensed makers", text: "Buy from a licensed pharmacy, and check the label for the maker's licence number, batch and expiry date." },
    { title: "Tell every doctor", text: "Tell your other doctors what you take, and tell us what they prescribe. Don't stop prescribed medicines." },
    { title: "With extra care", text: "In pregnancy, when breastfeeding, for children and with kidney or liver disease, take them only on a doctor's advice." },
  ];

  return (
    <div id="top" className="km-theme overflow-x-clip bg-km-cream font-sans text-km-text">
      <RevealObserver rootId="top" />
      <PetalClip />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate -mt-[70px] overflow-hidden pt-[70px] sm:-mt-[78px] sm:pt-[78px]">
          <div aria-hidden className="absolute -right-32 -top-40 -z-20 size-[720px] rounded-full bg-[radial-gradient(circle,rgb(247_169_192/0.45),transparent_62%)]" />
          <div aria-hidden className="absolute -bottom-56 -left-40 -z-20 size-[620px] rounded-full bg-[radial-gradient(circle,rgb(233_185_73/0.22),transparent_65%)]" />
          <FallingPetals />
          <div className="mx-auto grid w-full max-w-[1240px] items-center gap-10 px-4 pb-14 pt-6 sm:px-6 sm:pt-10 lg:min-h-[min(820px,calc(100svh-78px))] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 lg:pb-16 lg:pt-4 short:pb-10 short:pt-2">
            {/* The petal of photos, over an opening lotus and ripples: first on phones. */}
            <div className="relative mx-auto w-[min(64vw,270px)] pb-10 sm:w-[320px] lg:order-2 lg:w-full lg:max-w-[400px] short:lg:max-w-[min(370px,calc((100svh-220px)*0.76))]">
              <Ripples className="absolute -bottom-4 left-1/2 -z-10 w-[190%] -translate-x-1/2" />
              <LotusBloom className="absolute -bottom-[3%] left-1/2 -z-10 w-[205%] -translate-x-1/2" />
              <div className="km-petal relative aspect-[4/5] overflow-hidden bg-km-plum shadow-km-lg">
                <HeroSlides
                  slides={slides}
                  slideClass="km-slide"
                  controlsClass="bottom-7 left-1/2 -translate-x-1/2 rounded-full bg-km-plum/55 px-3 py-1.5 backdrop-blur"
                  barClass="bg-white/40 hover:bg-white/70"
                  pauseClass="text-white ring-white/40 hover:bg-white/15"
                />
              </div>
              {years ? (
                <span className="km-bob absolute -left-5 top-[22%] z-10 flex size-[92px] flex-col items-center justify-center rounded-full bg-km-gold text-center text-km-plum shadow-km-lg ring-4 ring-km-cream sm:-left-12 sm:size-[110px]">
                  <span className="font-display text-[34px] font-normal leading-none sm:text-[40px]">{years}+</span>
                  <span className="mt-1 max-w-[72%] text-[10px] font-extrabold uppercase leading-tight tracking-[0.08em]">years of care</span>
                </span>
              ) : null}
              {kerala.length > 0 && (
                <span className="km-bob-2 absolute -right-3 top-[58%] z-10 hidden items-center gap-2 rounded-full bg-km-paper py-2 pl-2 pr-4 text-[13px] font-bold text-km-plum shadow-km-lg ring-1 ring-km-line sm:-right-10 sm:flex">
                  <span className="flex size-8 items-center justify-center rounded-full bg-km-leaf-soft text-km-leaf-2">
                    <TherapySign k="leaf" />
                  </span>
                  Kerala therapies
                </span>
              )}
            </div>

            <div className="cm-rise min-w-0 text-center lg:order-1 lg:text-left">
              <p className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[12px] font-extrabold uppercase tracking-[0.2em] text-km-lotus-2">
                <span>Ayurveda</span>
                <span aria-hidden className="text-[15px] font-semibold normal-case tracking-normal text-km-muted/70">
                  आयुर्वेद
                </span>
                {s.yearStarted ? (
                  <>
                    <span aria-hidden className="size-1 rounded-full bg-km-gold" />
                    <span className="text-km-muted">Since {s.yearStarted}</span>
                  </>
                ) : null}
              </p>
              <div className="mt-5 [&_h1]:!font-display [&_h1]:!text-[44px] [&_h1]:!font-medium [&_h1]:!leading-[1] [&_h1]:!tracking-[-0.025em] [&_h1]:!text-km-plum sm:[&_h1]:!text-[64px] lg:[&_h1]:!text-[78px] short:[&_h1]:!text-[60px] [&_p]:!mt-4 [&_p]:!text-[14px] [&_p]:!font-semibold [&_p]:!text-km-muted [&_p]:max-lg:!justify-center [&_svg]:!text-km-lotus short:mt-3">
                {seo.heading}
              </div>
              {s.tagline && <p className="mx-auto mt-5 max-w-xl text-[19px] leading-relaxed text-km-text/80 sm:text-[21px] lg:mx-0">{s.tagline}</p>}
              <div id="hero-actions" className="mt-8 grid grid-cols-2 gap-2.5 sm:flex sm:justify-center lg:justify-start short:mt-6">
                <a href="#appointment" className="col-span-2 inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-km-plum px-7 font-bold text-white shadow-km transition hover:bg-km-lotus-2">
                  <CalendarCheck aria-hidden className="size-5 text-km-gold" /> Book a visit
                </a>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener"
                    className={cn("inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-km-paper/80 px-6 font-bold text-km-plum ring-1 ring-km-line backdrop-blur transition hover:ring-km-plum", !phone && "col-span-2")}
                  >
                    <MessageCircle aria-hidden className="size-5 text-km-leaf" /> WhatsApp
                  </a>
                )}
                {phone && (
                  <a href={`tel:+${phone}`} className={cn("inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-km-paper/80 px-6 font-bold text-km-plum ring-1 ring-km-line sm:hidden", !wa && "col-span-2")}>
                    <Phone aria-hidden className="size-5 text-km-lotus-2" /> Call
                  </a>
                )}
              </div>

              {/* Hours, physicians and the way there, in one strip: in the first screen on laptops. */}
              <ul className="mt-9 grid overflow-hidden rounded-[26px] bg-km-paper/85 text-left shadow-km ring-1 ring-km-line backdrop-blur sm:grid-cols-3 sm:divide-x sm:divide-km-line max-sm:divide-y max-sm:divide-km-line short:mt-7">
                <li className="p-4 sm:p-5">
                  <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-km-lotus-2">
                    <Clock aria-hidden className="size-3.5" /> Hours
                  </p>
                  <p className="mt-1.5 text-[14px] font-bold leading-snug text-km-plum">
                    {s.is24x7 ? "Open 24 hours, all 7 days" : hourLines[0] ? `${hourLines[0].days} · ${hourLines[0].hours}` : "Please call for timings"}
                  </p>
                  {hasTimings && (
                    <span className="mt-2 block [&>span]:!px-2.5 [&>span]:!py-1 [&>span]:!text-xs">
                      <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                    </span>
                  )}
                </li>
                {s.doctors.length > 0 && (
                  <li>
                    <a href="#doctors" className="block h-full p-4 transition hover:bg-km-blush/60 sm:p-5">
                      <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-km-lotus-2">
                        <Stethoscope aria-hidden className="size-3.5" /> {s.doctors.length === 1 ? "Your physician" : "Physicians"}
                      </p>
                      <p className="mt-1.5 text-[14px] font-bold leading-snug text-km-plum">{s.doctors.length <= 2 ? s.doctors.map((d) => d.name).join(" & ") : `${s.doctors.length} Ayurvedic physicians`}</p>
                      {one?.qualifications && <p className="mt-0.5 line-clamp-2 text-xs text-km-muted">{one.qualifications}</p>}
                    </a>
                  </li>
                )}
                <li className={cn(!s.doctors.length && "sm:col-span-2")}>
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="block h-full p-4 transition hover:bg-km-blush/60 sm:p-5">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-km-lotus-2">
                      <MapPin aria-hidden className="size-3.5" /> Find us
                    </p>
                    <p className="mt-1.5 text-[14px] font-bold leading-snug text-km-plum">
                      {area}, {city} <ArrowUpRight aria-hidden className="inline size-3.5" />
                    </p>
                    {s.address.landmark && <p className="mt-0.5 line-clamp-1 text-xs text-km-muted">{s.address.landmark}</p>}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------- About */}
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 bg-km-paper px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1200px] items-center gap-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
            <div className="cm-reveal cm-left relative mx-auto w-full max-w-[470px]">
              <span aria-hidden className="absolute -left-8 -top-8 size-40 rounded-full bg-km-leaf-soft" />
              <div className="km-pebble relative aspect-[5/4] overflow-hidden bg-km-blush shadow-km-lg">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 470px, 92vw" className="object-cover" />
              </div>
              {s.logo && (
                <span className="absolute -bottom-8 -right-3 flex size-24 items-center justify-center rounded-full bg-km-paper p-1.5 shadow-km-lg sm:-right-8">
                  <Image src={s.logo.url} alt={s.logo.alt} width={100} height={100} className="size-full rounded-full object-cover" />
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="cm-reveal">
                <Eyebrow dev="परिचय">About the clinic</Eyebrow>
                <h2 id="about-title" className="mt-5 font-display text-[38px] font-medium leading-[1.06] tracking-[-0.02em] text-km-plum sm:text-[56px]">
                  {s.yearStarted ? (
                    <>
                      Ayurveda in {area}, <span className="km-key">since {s.yearStarted}</span>
                    </>
                  ) : (
                    <>
                      Welcome to <span className="km-key">{s.name}</span>
                    </>
                  )}
                </h2>
              </div>
              <div className="cm-reveal mt-8 space-y-4 text-[17px] leading-relaxed text-km-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="font-display text-[22px] font-medium leading-snug text-km-plum">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              {figures.length > 0 && (
                <ul className="cm-reveal mt-9 grid grid-cols-3 border-y border-km-line" style={{ ["--cm-delay" as string]: "180ms" }}>
                  {figures.map((f, i) => (
                    <li key={f.label} className={cn("py-5", i > 0 && "border-l border-km-line pl-4 sm:pl-6")}>
                      <p className="font-display text-[40px] font-medium leading-none text-km-lotus-2 sm:text-[48px]">
                        <CountUp value={f.value} suffix={f.suffix} />
                      </p>
                      <p className="mt-2 text-[11px] font-bold uppercase leading-snug tracking-[0.12em] text-km-muted">{f.label}</p>
                    </li>
                  ))}
                </ul>
              )}
              <div className="cm-reveal mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-km-muted" style={{ ["--cm-delay" as string]: "240ms" }}>
                {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && (
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck aria-hidden className="size-4 text-km-leaf" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------ What Ayurveda is, isn't */}
        <section id="ayurveda" aria-labelledby="ayurveda-title" className="relative isolate scroll-mt-24 overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
          <Ripples className="absolute -right-40 top-10 -z-10 w-[720px] opacity-60" />
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="ayurveda-title"
              eyebrow="Understanding Ayurveda"
              dev="आयुर्वेद"
              title="What Ayurveda is,"
              word="and isn't"
              intro="Ayurveda, India's traditional system of medicine, looks at the whole person: digestion, sleep, routine, the seasons and the mind. A plain word on what to expect from it."
            />
            <div className="grid gap-5 md:grid-cols-2">
              <div className="cm-reveal cm-left rounded-[34px] bg-km-leaf-soft p-7 sm:p-10">
                <p className="font-display text-[28px] font-medium text-km-leaf-2">Ayurveda is</p>
                <ul className="mt-6 space-y-4">
                  {is.map((t) => (
                    <li key={t} className="flex gap-3 text-[17px] leading-relaxed text-km-text">
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-km-leaf text-white">
                        <Check aria-hidden className="size-4" strokeWidth={2.5} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="cm-reveal cm-right rounded-[34px] bg-km-lotus-soft p-7 sm:p-10">
                <p className="font-display text-[28px] font-medium text-km-lotus-2">Ayurveda isn&apos;t</p>
                <ul className="mt-6 space-y-4">
                  {isnt.map((t) => (
                    <li key={t} className="flex gap-3 text-[17px] leading-relaxed text-km-text">
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-km-lotus-2 text-white">
                        <X aria-hidden className="size-4" strokeWidth={2.5} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="cm-reveal mt-12">
              <h3 className="text-center text-[12px] font-extrabold uppercase tracking-[0.2em] text-km-muted">Ayurveda in India today</h3>
              <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-km-line">
                {india.map((f) => (
                  <li key={f.label} className="lg:px-7 lg:first:pl-0 lg:last:pr-0">
                    <p className="font-display text-[24px] font-normal text-km-plum">{f.label}</p>
                    <p className="mt-2 text-[15px] leading-relaxed text-km-muted">{f.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <p className="cm-reveal mx-auto mt-12 flex max-w-3xl items-start gap-3 rounded-[22px] bg-km-paper px-5 py-4 text-[15px] leading-relaxed text-km-muted ring-1 ring-km-line">
              <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-km-lotus-2" />
              Ayurveda is used alongside, not instead of, emergency and specialist care. Please don&apos;t stop medicines another doctor has prescribed without speaking to them first.
            </p>
          </div>
        </section>

        {/* ------------------------------------------------------ Your nature */}
        <section id="nature" aria-labelledby="nature-title" className="scroll-mt-24 bg-km-blush px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="nature-title"
              eyebrow="Prakriti"
              dev="प्रकृति"
              title="Your nature, in"
              word="seven questions"
              intro="Ayurveda describes every person as a mix of three doshas, Vata, Pitta and Kapha, in their own balance: their prakriti. Answer for how you have usually been, not how you feel today."
            />
            <div className="cm-reveal">
              <NatureQuiz />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Treatments */}
        {groups.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="treatments-title"
                eyebrow="Treatments and therapies"
                dev="चिकित्सा"
                title="Find"
                word="your care"
                center={false}
                intro={`What patients most often come to ${s.name} for. They are listed for information: what suits you, and alongside which other care, is decided at your visit.`}
              />
              <div className="cm-reveal">
                <TreatmentFinder groups={groups} />
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------- Kerala therapies, Panchakarma */}
        {therapies && (
          <section id="therapies" aria-labelledby="therapies-title" className="relative isolate scroll-mt-24 overflow-hidden bg-km-leaf-2 px-4 py-20 text-white sm:px-6 sm:py-28">
            <Ripples light className="absolute -left-40 bottom-0 -z-10 w-[820px]" />
            <LotusLine light className="absolute -right-6 top-14 -z-10 hidden w-56 opacity-50 lg:block" />
            <div className="mx-auto max-w-[1200px]">
              {kerala.length > 0 ? (
                <SectionHead
                  id="therapies-title"
                  eyebrow="Keraleeya chikitsa"
                  title="Therapies,"
                  word="the Kerala way"
                  light
                  intro="Kerala has its own ways of giving Ayurvedic therapies, handed down in families of physicians and therapists. These are the ones given here, only after a consultation and with the physician nearby."
                />
              ) : (
                <SectionHead
                  id="therapies-title"
                  eyebrow="Panchakarma"
                  dev="पंचकर्म"
                  title="Panchakarma,"
                  word="step by step"
                  light
                  intro="Panchakarma means 'five actions': cleansing therapies from the classical texts, given as a course over days or weeks, planned only after a consultation."
                />
              )}
              {kerala.length > 0 && (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {kerala.map((t, i) => (
                    <li key={t.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 3) * 90}ms` }}>
                      <article className="flex h-full flex-col rounded-[30px] bg-white/[0.07] p-7 ring-1 ring-white/12 transition hover:bg-white/[0.11]">
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex size-14 items-center justify-center rounded-full bg-km-gold text-km-plum">
                            <TherapySign k={t.icon} />
                          </span>
                          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white/80">{t.time}</span>
                        </div>
                        <h3 className="mt-6 font-display text-[30px] font-medium leading-none">
                          {t.name}{" "}
                          {t.dev && (
                            <span aria-hidden className="font-sans text-[16px] font-semibold text-km-gold">
                              {t.dev}
                            </span>
                          )}
                        </h3>
                        <p className="mt-2 text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#f7a9c0]">{t.meaning}</p>
                        <p className="mt-4 text-[15px] leading-relaxed text-white/80">{t.text}</p>
                      </article>
                    </li>
                  ))}
                </ul>
              )}

              {panchakarma && (
                <div className={cn("cm-reveal rounded-[34px] bg-km-cream p-6 text-km-text sm:p-10", kerala.length > 0 && "mt-12")}>
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <Eyebrow dev="पंचकर्म">Panchakarma</Eyebrow>
                      <h3 className="mt-3 font-display text-[30px] font-medium leading-tight text-km-plum sm:text-[38px]">A course in three stages</h3>
                    </div>
                    <ul className="flex flex-wrap gap-2 lg:justify-end" aria-label="The five therapies">
                      {five.map((f) => (
                        <li key={f.name} className="inline-flex items-baseline gap-1.5 rounded-full bg-km-paper px-3.5 py-1.5 text-sm font-bold text-km-plum ring-1 ring-km-line">
                          {f.name}
                          <span aria-hidden className="text-[13px] font-semibold text-km-lotus-2">
                            {f.dev}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <ol className="mt-8 grid gap-3 md:grid-cols-3">
                    {stages.map((st, i) => (
                      <li key={st.name} className={cn("relative rounded-[24px] p-6", i === 1 ? "bg-km-plum text-white" : "bg-km-paper ring-1 ring-km-line")}>
                        <p className={cn("text-[12px] font-extrabold uppercase tracking-[0.14em]", i === 1 ? "text-km-gold" : "text-km-lotus-2")}>
                          Stage {i + 1} · {st.what}
                        </p>
                        <p className={cn("mt-3 font-display text-[26px] font-medium", i === 1 ? "text-white" : "text-km-plum")}>{st.name}</p>
                        <p className={cn("mt-2 text-[15px] leading-relaxed", i === 1 ? "text-white/75" : "text-km-muted")}>{st.text}</p>
                        {i < 2 && (
                          <span aria-hidden className="absolute -right-3.5 top-1/2 z-10 hidden size-7 -translate-y-1/2 items-center justify-center rounded-full bg-km-gold text-km-plum md:flex">
                            <ArrowRight className="size-4" />
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <p className="cm-reveal mx-auto mt-10 flex max-w-3xl items-start gap-3 rounded-[22px] bg-white/[0.07] px-5 py-4 text-[15px] leading-relaxed text-white/80 ring-1 ring-white/12">
                <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-km-gold" />
                Not every therapy suits everyone. Some are not given with a fever, on a full stomach, in pregnancy, or with some heart, skin or blood-pressure problems; the physician will tell you what is planned, and why, before you agree to it.
              </p>
            </div>
          </section>
        )}

        {/* ---------------------------------------------------- Consultation */}
        <section id="consultation" aria-labelledby="consultation-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="consultation-title"
              eyebrow="Your first visit"
              dev="परीक्षा"
              title="Unhurried,"
              word="from the root"
              intro="The first visit takes longer than you may be used to: Ayurveda looks at the whole of your day before it plans anything."
            />
            <div className="grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
              {/* Steps along a lotus stem that grows as it comes into view, ending in a flower. */}
              <div className="cm-reveal relative pl-16 sm:pl-20">
                <span aria-hidden className="absolute bottom-16 left-[23px] top-3 w-[3px] overflow-hidden rounded-full bg-km-leaf-soft sm:left-[31px]">
                  <span className="km-grow block size-full rounded-full bg-km-leaf" />
                </span>
                <ol className="space-y-10">
                  {steps.map((st, i) => (
                    <li key={st.title} className="relative">
                      <span
                        aria-hidden
                        className="km-leafin absolute -left-16 top-0 flex size-12 items-center justify-center rounded-full bg-km-paper font-display text-[20px] text-km-leaf-2 shadow-km ring-1 ring-km-line sm:-left-20 sm:size-16 sm:text-[24px]"
                        style={{ ["--d" as string]: `${400 + i * 380}ms` }}
                      >
                        {i + 1}
                      </span>
                      <p className="inline-flex rounded-full bg-km-leaf-soft px-3 py-1 text-xs font-bold text-km-leaf-2">{st.time}</p>
                      <h3 className="mt-2 font-display text-[26px] font-medium text-km-plum">{st.title}</h3>
                      <p className="mt-1.5 max-w-lg text-[16px] leading-relaxed text-km-muted">{st.text}</p>
                    </li>
                  ))}
                </ol>
                <span aria-hidden className="km-leafin absolute -bottom-4 left-[-6px] block w-[64px] sm:left-[2px]" style={{ ["--d" as string]: "2000ms" }}>
                  <LotusLine className="w-full" />
                </span>
              </div>

              <div className="space-y-5">
                <div className="cm-reveal cm-right rounded-[30px] bg-km-paper p-7 ring-1 ring-km-line sm:p-9">
                  <h3 className="font-display text-[26px] font-medium text-km-plum">What to bring</h3>
                  <ul className="mt-5 space-y-3">
                    {bring.map((b) => (
                      <li key={b} className="flex gap-3 text-[16px] leading-relaxed text-km-text">
                        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-km-lotus-soft text-km-lotus-2">
                          <Check aria-hidden className="size-3.5" strokeWidth={3} />
                        </span>
                        {b}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 rounded-[18px] bg-km-blush px-4 py-3 text-[14px] leading-relaxed text-km-muted">Come with a light stomach if you can: the pulse is easiest to read before a meal.</p>
                </div>
                <div className="cm-reveal cm-right relative overflow-hidden rounded-[30px] bg-km-plum p-7 text-white sm:p-9" style={{ ["--cm-delay" as string]: "120ms" }}>
                  <LotusLine light className="absolute -bottom-4 -right-8 w-44 opacity-25" />
                  <h3 className="relative font-display text-[26px] font-medium">
                    The eight-fold examination{" "}
                    <span aria-hidden className="font-sans text-[16px] font-semibold text-km-gold">
                      अष्टविध परीक्षा
                    </span>
                  </h3>
                  <p className="relative mt-2 text-[15px] text-white/70">Ashtavidha pariksha: what the physician looks at, alongside today&apos;s checks.</p>
                  <ol className="relative mt-6 grid grid-cols-2 gap-x-6 gap-y-3">
                    {pariksha.map((p, i) => (
                      <li key={p.name} className="flex items-baseline gap-3 border-b border-white/10 pb-3">
                        <span aria-hidden className="w-5 font-semibold text-km-gold">
                          {DEV_NUM[i]}
                        </span>
                        <span>
                          <span className="font-bold">{p.name}</span> <span className="text-white/60">· {p.text}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- Seasons */}
        <section id="seasons" aria-labelledby="seasons-title" className="scroll-mt-24 bg-km-paper px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="seasons-title"
              eyebrow="Ritucharya"
              dev="ऋतुचर्या"
              title="A year of"
              word="six seasons"
              intro="Ayurveda divides India's year into six seasons, each with its own food and routine. Choose one to see what it suggests; dates are approximate and shift with the weather where you live."
            />
            <div className="cm-reveal">
              <SeasonRibbon />
            </div>
            <p className="cm-reveal mt-6 text-center text-[14px] text-km-muted">General advice: your physician will adjust it for you, and diet advice from your other doctors comes first.</p>
          </div>
        </section>

        {/* ------------------------------------------------ Notes (guides) */}
        {s.procedures.length > 0 && (
          <section id="guides" aria-labelledby="guides-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="guides-title"
                eyebrow="From the clinic"
                dev="लेख"
                title="Notes from"
                word={s.doctors.length === 1 ? "the physician" : "our physicians"}
                center={false}
                intro="Short, practical notes: what to expect, food and the seasons, and answers to the questions patients ask most."
              />
              <NotesReader items={s.procedures} clinic={s.name} />
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="relative isolate scroll-mt-24 overflow-hidden bg-km-blush px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              {one ? (
                <>
                  <h2 id="doctors-title" className="sr-only">
                    Your physician
                  </h2>
                  <DoctorFeature d={one} clinic={s.name} />
                </>
              ) : (
                <>
                  <SectionHead id="doctors-title" eyebrow="Our physicians" dev="वैद्य" title="Meet" word="your physicians" intro="The physician who sees you first is the one you see at every follow-up, and who plans and supervises your therapies." />
                  <ul className={cn("mx-auto grid gap-x-10 gap-y-14", s.doctors.length === 2 ? "max-w-4xl sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3")}>
                    {s.doctors.map((d, i) => (
                      <DoctorCard key={d.id ?? d.name} d={d} i={i} offset={s.doctors.length === 2} />
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>
        )}

        {/* ------------------------------------------------ Taking medicines */}
        <section aria-labelledby="medicines-title" className="relative isolate overflow-hidden px-4 py-20 text-white sm:px-6 sm:py-28">
          <Image src={band.src} alt="" fill sizes="100vw" className="-z-20 object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(58_22_48/0.96)_0%,rgb(58_22_48/0.88)_55%,rgb(58_22_48/0.5)_100%)]" />
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="medicines-title"
              eyebrow="At home"
              dev="औषध"
              title="Taking Ayurvedic medicines"
              word="safely"
              light
              center={false}
              intro="Ayurvedic medicines are medicines: some classical preparations contain minerals or metals and are given only under supervision. A few habits keep you safe:"
              className="mb-10"
            />
            <ol className="grid max-w-4xl gap-x-10 gap-y-8 sm:grid-cols-2">
              {safety.map((t, i) => (
                <li key={t.title} className="cm-reveal grid grid-cols-[48px_minmax(0,1fr)] gap-4" style={{ ["--cm-delay" as string]: `${i * 90}ms` }}>
                  <span className="font-display text-[34px] font-medium leading-none text-km-gold">{DEV_NUM[i]}</span>
                  <span>
                    <span className="block text-[19px] font-bold">{t.title}</span>
                    <span className="mt-1.5 block text-[15px] leading-relaxed text-white/75">{t.text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="cm-reveal mt-10 inline-flex items-center gap-2 rounded-full bg-km-gold px-5 py-2.5 text-sm font-extrabold text-km-plum">
              <ShieldCheck aria-hidden className="size-4" /> Natural is not the same as harmless
            </p>
          </div>
        </section>

        {/* ------------------------------------------------------ Facilities */}
        {(s.facilities.length > 0 || s.equipment.length > 0) && (
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="facilities-title"
                eyebrow="At the clinic"
                title={s.facilities.length && s.equipment.length ? "Quiet rooms," : "Our"}
                word={s.facilities.length && s.equipment.length ? "gentle hands" : s.facilities.length ? "facilities" : "equipment"}
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li key={f.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 4) * 80}ms` }}>
                        <div className="h-full rounded-[28px] bg-km-paper p-7 ring-1 ring-km-line transition hover:-translate-y-1 hover:shadow-km">
                          <span className={cn("flex size-12 items-center justify-center rounded-full", i % 2 ? "bg-km-leaf-soft text-km-leaf-2" : "bg-km-lotus-soft text-km-lotus-2")}>
                            <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                          </span>
                          <h3 className="mt-5 font-display text-[22px] font-normal text-km-plum">{f.name}</h3>
                          {f.description && <p className="mt-2 text-[15px] leading-relaxed text-km-muted">{f.description}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal text-center", s.facilities.length > 0 && "mt-12")}>
                  {s.facilities.length > 0 && <p className="text-[12px] font-extrabold uppercase tracking-[0.2em] text-km-muted">Equipment at the clinic</p>}
                  <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="inline-flex items-center gap-2 rounded-full bg-km-paper px-4 py-2 text-sm font-bold text-km-plum ring-1 ring-km-line">
                        <span aria-hidden className="size-1.5 rounded-full bg-km-lotus" />
                        {e.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Timings */}
        {hasTimings && (
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 bg-km-paper px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div>
                <SectionHead id="timings-title" eyebrow="Timings" title="When we're" word="open" center={false} className="mb-7 sm:mb-7" />
                <div className="cm-reveal">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </div>
                {s.appointmentNote && <p className="cm-reveal mt-6 rounded-[24px] bg-km-gold-soft p-5 text-[16px] font-semibold leading-relaxed text-km-plum">{s.appointmentNote}</p>}
                <div className="cm-reveal mt-5 flex gap-4 rounded-[24px] bg-km-lotus-soft p-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-km-paper text-km-lotus-2">
                    <Siren aria-hidden className="size-5" />
                  </span>
                  <div>
                    <p className="text-lg font-extrabold text-km-plum">In an emergency, go to a hospital</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-km-muted">
                      For chest pain, difficulty breathing, a high fever in a baby, an injury or any emergency, please go to the nearest hospital or call 108.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {phone && (
                        <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-km-plum px-5 text-sm font-bold text-white transition hover:bg-km-plum-2">
                          <Phone aria-hidden className="size-4" /> Call the clinic
                        </a>
                      )}
                      {s.emergencyPhone && (
                        <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-km-paper px-5 text-sm font-bold text-km-plum">
                          Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="cm-reveal cm-right self-start rounded-[30px] bg-km-cream p-4 ring-1 ring-km-line sm:p-7">
                <div className="flex items-center justify-between border-b border-km-line px-3 pb-4 pt-3">
                  <p className="font-display text-2xl font-medium text-km-plum">This week</p>
                  <span className="rounded-full bg-km-lotus-soft px-3 py-1 text-xs font-bold text-km-lotus-2">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center font-display text-3xl font-medium text-km-plum">Open 24 hours, all 7 days</p>
                ) : (
                  <div className="px-1 pb-2 pt-2">
                    <WeekBoard timings={s.timings} />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------------- Registration and insurance */}
        {(s.awards.length > 0 || insurance) && (
          <section aria-labelledby="trust-title" className="bg-km-blush px-4 py-20 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="trust-title"
                eyebrow={s.awards.length && insurance ? "Registration and insurance" : s.awards.length ? "Registration" : "Insurance"}
                title={s.awards.length ? "Registered and" : "Insurance and"}
                word={s.awards.length ? "recognised" : "cashless care"}
              />
              {s.awards.length > 0 && (
                <ul className="flex flex-wrap justify-center gap-4">
                  {s.awards.map((a, i) => (
                    <li key={`${a.title}-${i}`} className="cm-reveal w-full max-w-sm" style={{ ["--cm-delay" as string]: `${i * 100}ms` }}>
                      <div className="flex h-full items-center gap-4 rounded-full bg-km-paper py-4 pl-4 pr-7 ring-1 ring-km-line">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-km-plum text-km-gold">
                          <Award aria-hidden className="size-6" strokeWidth={1.75} />
                        </span>
                        <span>
                          <span className="block font-bold leading-snug text-km-plum">{a.title}</span>
                          {(a.awardingBody || a.year) && <span className="mt-0.5 block text-sm text-km-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {insurance && (
                <div className={cn("cm-reveal mx-auto max-w-3xl text-center", s.awards.length > 0 && "mt-12")}>
                  {insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-km-leaf-soft px-4 py-2 font-bold text-km-leaf-2">
                      <ShieldCheck aria-hidden className="size-5" /> Cashless treatment available
                    </p>
                  )}
                  {insurance.providers.length > 0 && (
                    <>
                      <p className="mt-5 text-sm font-bold text-km-muted">Insurers and TPAs we work with</p>
                      <p className="mt-2 text-xl font-bold leading-relaxed text-km-plum">{insurance.providers.join("  ·  ")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title="A look" word="inside" />
              <div className="cm-reveal [&_button]:!rounded-[30px]">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative isolate scroll-mt-20 overflow-hidden bg-km-plum px-4 py-20 sm:px-6 sm:py-28">
          <div aria-hidden className="absolute -left-40 -top-40 -z-10 size-[560px] rounded-full bg-[radial-gradient(circle,rgb(217_87_126/0.35),transparent_65%)]" />
          <Ripples light className="absolute -bottom-10 -right-48 -z-10 hidden w-[760px] md:block" />
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
            <div className="cm-reveal cm-left">
              <Eyebrow light dev="परामर्श">
                Appointments
              </Eyebrow>
              <h2 id="appointment-title" className="mt-5 font-display text-[40px] font-medium leading-[1.04] tracking-[-0.02em] text-white sm:text-[56px]">
                Book a <span className="km-key km-key-light">visit</span>
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-white/75">
                Send a request and the clinic will call you back to confirm a time. If it is your first visit, please say so, as first visits take longer.
              </p>
              <ul className="mt-8 space-y-3">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="flex items-center gap-3 rounded-full bg-white/[0.08] py-2 pl-2 pr-5 font-bold text-white ring-1 ring-white/10 transition hover:bg-white/15">
                      <span className="flex size-10 items-center justify-center rounded-full bg-km-gold text-km-plum">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full bg-white/[0.08] py-2 pl-2 pr-5 font-bold text-white ring-1 ring-white/10 transition hover:bg-white/15">
                      <span className="flex size-10 items-center justify-center rounded-full bg-km-leaf text-white">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      WhatsApp the clinic
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="flex items-center gap-3 rounded-full bg-white/[0.08] py-2 pl-2 pr-5 font-bold text-white ring-1 ring-white/10 transition hover:bg-white/15">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-km-lotus text-white">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 break-all">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right">
              <div className="rounded-[34px] bg-km-paper p-6 shadow-km-lg sm:p-11">
                <SiteAppointmentForm siteId={s.id} siteName={s.name} doctors={s.doctors.map((d) => ({ name: d.name, ...(d.specialty ? { specialty: d.specialty } : {}) }))} />
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Location */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead id="contact-title" eyebrow="Location" title="Find" word="the clinic" />
            <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="cm-reveal flex flex-col gap-4 rounded-[32px] bg-km-paper p-7 ring-1 ring-km-line sm:p-10">
                <p className="font-display text-[26px] font-medium text-km-plum">{s.name}</p>
                <address className="flex gap-3 not-italic text-km-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-km-lotus-2" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-km-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-km-lotus-2" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-km-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-km-lotus-2" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-km-plum px-5 text-sm font-bold text-white hover:bg-km-plum-2">
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-km-plum ring-1 ring-km-line hover:ring-km-plum">
                      <Phone aria-hidden className="size-4" /> Call
                    </a>
                  )}
                </div>
              </div>
              <iframe
                title={`Map showing ${s.name}`}
                src={s.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[340px] w-full rounded-[32px] border-0 ring-1 ring-km-line sm:h-[440px] lg:h-full lg:min-h-[440px]"
              />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Quick facts */}
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" eyebrow="Quick facts" title="Good to" word="know" />
            <div className="cm-reveal [&_dd]:!text-km-muted [&_dl>div]:!rounded-[24px] [&_dl>div]:!bg-km-paper [&_dl>div]:!shadow-none [&_dl>div]:!ring-km-line [&_dt]:!text-lg [&_dt]:!font-bold [&_dt]:!text-km-plum">{seo.quickFacts}</div>
          </div>
        </section>
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="relative isolate overflow-hidden bg-km-plum px-4 text-white sm:px-6">
        <Ripples light className="absolute -left-40 top-24 -z-10 w-[700px] opacity-70" />
        <div className="relative mx-auto max-w-[1200px]">
          <div className="flex flex-col items-center gap-6 border-b border-white/10 pb-16 pt-20 text-center">
            <LotusLine light className="w-32" />
            <p className="max-w-2xl font-display text-[38px] font-medium leading-[1.05] tracking-[-0.02em] sm:text-[56px]">
              Rooted in tradition, <span className="km-key km-key-light">open to you</span>
            </p>
            <a href="#appointment" className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-km-gold px-7 font-extrabold text-km-plum transition hover:bg-white">
              <CalendarCheck aria-hidden className="size-5" /> Book a visit
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-full object-cover" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-full bg-km-gold font-display text-lg text-km-plum">{initials(s.name)}</span>
                )}
                <span>
                  <span className="block font-display text-xl leading-tight">{s.name}</span>
                  <span className="block text-sm text-white/60">
                    {typeName} · {area}, {city}
                  </span>
                </span>
              </div>
              {s.shortDescription && <p className="max-w-sm text-sm leading-relaxed text-white/65">{s.shortDescription}</p>}
              {Object.keys(s.links).length > 0 && (
                <ul className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(s.links).map(([key, href]) => (
                    <li key={key}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener me"
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-sm text-white/85 transition hover:border-km-gold hover:text-km-gold"
                      >
                        {LINK_LABELS[key] ?? key}
                        <ArrowUpRight aria-hidden className="size-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <nav aria-label="Footer">
              <p className="text-[12px] font-extrabold uppercase tracking-[0.2em] text-km-gold">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/75 transition hover:text-km-gold">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/75 transition hover:text-km-gold">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-[12px] font-extrabold uppercase tracking-[0.2em] text-km-gold">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-km-gold/70" />
                    <a href={`tel:+${p}`} className="hover:text-km-gold">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-km-gold/70" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-km-gold">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-km-gold/70" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-extrabold uppercase tracking-[0.2em] text-km-gold">Clinic hours</p>
              {s.is24x7 ? (
                <p className="mt-4 text-sm text-white/80">Open 24 hours, all 7 days</p>
              ) : hourLines.length ? (
                <ul className="mt-4 space-y-2 text-sm text-white/80">
                  {hourLines.map((h) => (
                    <li key={h.days}>
                      <span className="font-bold text-white">{h.days}</span> · {h.hours}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-white/80">Please call for timings.</p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {thisYear} {s.name}. Information provided by the clinic.
            </p>
            <p className="flex flex-wrap gap-x-4 gap-y-1">
              <span>
                Website by{" "}
                <a href={absUrl("/")} className="underline underline-offset-2 hover:text-white">
                  MediReach
                </a>
              </span>
              <a href={s.loginUrl ?? absUrl(`/doctor-login?s=${s.id}`)} rel="nofollow" className="underline underline-offset-2 hover:text-white">
                {s.kind === "hospital" ? "Hospital login" : "Clinic login"}
              </a>
            </p>
          </div>
        </div>
        <div aria-hidden className="h-20 sm:hidden" />
      </footer>

      <BackToTop raised={s.id.startsWith("demo-")} />

      <ShowAfter targetId="hero-actions">
        <nav
          aria-label="Contact"
          className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 rounded-full bg-km-plum/95 p-1.5 shadow-km-lg backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-[150%] sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-1.5">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <Phone aria-hidden className="size-4 text-km-gold" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-bold text-white">
                  <MessageCircle aria-hidden className="size-4 text-km-leaf-soft" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-km-gold text-sm font-extrabold text-km-plum">
                <CalendarCheck aria-hidden className="size-4" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
