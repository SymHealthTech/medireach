import { SITE_STOCK, pickAboutPhoto, stockHero, stockPhoto } from "@/templates/design-photos";
import Image from "next/image";
import {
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
  Plus,
  ShieldCheck,
  Siren,
  Stethoscope,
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
import { DayClock, Elements, NotesShelf, Tastes, TreatmentTabs, type DayStep } from "./Interactive";
import { Nav, type NavLink } from "./Nav";
import { sectionShown, visibleLinks } from "@/templates/design-sections";

/**
 * Ayurveda clinic design 2 — "Kesar" (clinic slot t15; Design 2 in the
 * Ayurveda clinic picker). Modern and calm, named after saffron: warm ivory
 * with deep indigo ink, saffron, the red of kesar threads and the lavender
 * of the crocus. Bold Jakarta headings with one Fraunces italic word on a
 * saffron thread that draws itself in; capsule and leaf-shaped photo
 * frames, a slowly turning ring of the five elements, drifting saffron
 * threads and a marquee of Ayurvedic words. Where Tulsi is an old
 * Ayurvedic house, Kesar is a clinic for a working week.
 *
 * Hero: name, tagline and buttons with hours / doctor / location cards
 * (always in the first screen on laptops), beside the clinic's photos
 * opening like a flower inside a capsule. Then about; the five elements and
 * three doshas, Ayurveda in India and the classical texts; the six tastes
 * on a thali; treatments as tabs; the first visit with the eight-fold
 * examination; Panchakarma (only when the clinic lists it) as a course in
 * three stages; the day on a 24-hour dial of dosha hours; the clinic's
 * notes (lib/procedures.ts) with a reader that rises as a sheet; the
 * doctors in capsules; taking Ayurvedic medicines safely over saffron;
 * questions patients ask; facilities; timings with an emergency note;
 * registration and insurance; gallery; appointment on indigo; map; quick
 * facts; indigo footer.
 *
 * Every section hides itself when empty. Presentation only: H1, intro,
 * quick facts and JSON-LD come from SiteView. NMC / NCISM: no ratings,
 * reviews, testimonials, before/after photos, cure, "no side effects" or
 * "100% natural / safe" claims; conditions are listed for information.
 * Shared parts (slideshow, open badge, week table, form, back to top) come
 * from Bright Care, re-coloured by `.ks-theme`.
 */

const STOCK = SITE_STOCK["kesar"]!;

const pad = (n: number) => String(n).padStart(2, "0");

/** The colours of the five elements (space, air, fire, water, earth). */
const ELEMENT_COLOURS = ["#8f84d0", "#5b6bc0", "#e8731c", "#2f86a6", "#3f7a55"];

/** A ring with the five elements' colours on it, turning slowly. */
function ElementRing({ className, light }: { className?: string; light?: boolean }) {
  return (
    <svg aria-hidden viewBox="-100 -100 200 200" className={cn("pointer-events-none", className)}>
      <g className="ks-orbit" style={{ transformOrigin: "0 0" }}>
        <circle r="96" fill="none" stroke={light ? "rgb(255 255 255 / 0.18)" : "#e7e1d6"} strokeWidth="0.6" strokeDasharray="0.8 3" />
        {ELEMENT_COLOURS.map((c, i) => {
          const a = ((-90 + i * 72) * Math.PI) / 180;
          return <circle key={c} cx={Math.round(96 * Math.cos(a) * 100) / 100} cy={Math.round(96 * Math.sin(a) * 100) / 100} r="3.4" fill={c} />;
        })}
      </g>
      <g className="ks-orbit-rev" style={{ transformOrigin: "0 0" }}>
        <circle r="84" fill="none" stroke={light ? "rgb(255 255 255 / 0.1)" : "#efe6d6"} strokeWidth="0.5" />
        <circle cx="0" cy="-84" r="1.6" fill="#c2361b" />
        <circle cx="0" cy="84" r="1.6" fill="#c2361b" />
      </g>
    </svg>
  );
}

/** A few saffron threads drifting in the air. */
function Threads({ className }: { className?: string }) {
  const threads = [
    { d: "M0 30 C 6 18 12 10 24 2", x: "8%", y: "12%", cls: "ks-drift" },
    { d: "M0 26 C 10 20 14 8 18 0", x: "86%", y: "8%", cls: "ks-drift-2" },
    { d: "M0 20 C 8 22 18 14 26 4", x: "92%", y: "62%", cls: "ks-drift-3" },
    { d: "M0 28 C 4 16 14 12 20 0", x: "2%", y: "78%", cls: "ks-drift-2" },
  ];
  return (
    <div aria-hidden className={cn("pointer-events-none", className)}>
      {threads.map((t, i) => (
        <svg key={i} viewBox="-2 -4 30 38" className={cn("absolute h-9 w-8", t.cls)} style={{ left: t.x, top: t.y }}>
          <path d={t.d} fill="none" stroke="#c2361b" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx={t.d.split(" ").slice(-2)[0]} cy={t.d.split(" ").slice(-1)[0]} r="2.6" fill="#e8731c" />
        </svg>
      ))}
    </div>
  );
}

/** A saffron crocus, drawn in lines. */
function Crocus({ className, light }: { className?: string; light?: boolean }) {
  return (
    <svg aria-hidden viewBox="-60 -70 120 140" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke={light ? "rgb(255 255 255 / 0.6)" : "#8f84d0"} strokeWidth="2">
        <path d="M0 18 C -22 2 -22 -34 0 -56 C 22 -34 22 2 0 18 Z" />
        <path d="M0 18 C -22 2 -22 -34 0 -56 C 22 -34 22 2 0 18 Z" transform="rotate(-46)" />
        <path d="M0 18 C -22 2 -22 -34 0 -56 C 22 -34 22 2 0 18 Z" transform="rotate(46)" />
      </g>
      <g stroke="#c2361b" strokeWidth="2.4">
        <path d="M0 14 C -2 -6 -10 -18 -18 -28" />
        <path d="M0 14 C 0 -6 1 -22 0 -34" />
        <path d="M0 14 C 2 -6 10 -18 18 -28" />
      </g>
      <g fill="#e8731c">
        <circle cx="-18" cy="-29" r="3" />
        <circle cx="0" cy="-36" r="3" />
        <circle cx="18" cy="-29" r="3" />
      </g>
      <path d="M0 18 L0 64" stroke={light ? "rgb(255 255 255 / 0.6)" : "#3f7a55"} strokeWidth="2.4" />
      <path d="M0 50 C -14 44 -24 36 -28 24 C -16 26 -6 34 0 50 Z" stroke={light ? "rgb(255 255 255 / 0.6)" : "#3f7a55"} strokeWidth="2" />
    </svg>
  );
}

function Eyebrow({ children, dev, light, center }: { children: React.ReactNode; dev?: string; light?: boolean; center?: boolean }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-2.5", center && "justify-center")}>
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-extrabold uppercase tracking-[0.14em]",
          light ? "bg-white/10 text-ks-saffron" : "bg-ks-saffron-soft text-ks-saffron-2",
        )}
      >
        <span aria-hidden className="size-1.5 rounded-full bg-ks-red" />
        {children}
      </span>
      {dev && (
        <span aria-hidden className={cn("text-[15px] font-bold", light ? "text-white/50" : "text-ks-crocus")}>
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
      <h2 id={id} className={cn("mt-5 text-[34px] font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-[50px]", light ? "text-white" : "text-ks-ink")}>
        {title}
        {word && (
          <>
            {" "}
            <span className={cn("ks-key", light && "ks-key-light")}>{word}</span>
          </>
        )}
        {after && ` ${after}`}
      </h2>
      {intro && <p className={cn("mt-5 text-[17px] leading-relaxed", light ? "text-white/75" : "text-ks-muted")}>{intro}</p>}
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
      <div className="cm-reveal cm-left relative mx-auto w-full max-w-[360px]">
        <ElementRing className="absolute -inset-[14%]" />
        <div className="ks-capsule relative aspect-[3/4.3] overflow-hidden bg-ks-indigo-soft shadow-ks-lg">
          {d.photo ? (
            <Image src={d.photo.url} alt={d.photo.alt} fill sizes="(min-width:768px) 360px, 85vw" className="object-cover object-top" />
          ) : (
            <span className="flex size-full items-center justify-center text-7xl font-extrabold text-ks-ink">{initials(d.name)}</span>
          )}
        </div>
        {d.role && <span className="absolute -right-2 top-10 rounded-full bg-ks-saffron px-4 py-2 text-sm font-extrabold text-ks-ink shadow-ks">{d.role}</span>}
      </div>
      <div className="cm-reveal cm-right min-w-0">
        <Eyebrow dev="वैद्य">Your physician</Eyebrow>
        <h3 className="mt-5 text-[40px] font-extrabold leading-[1.02] tracking-[-0.03em] text-ks-ink sm:text-[58px]">{d.name}</h3>
        {d.specialty && <p className="mt-3 font-display text-[24px] italic text-ks-saffron-2">{d.specialty}</p>}
        {quals.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {quals.map((q) => (
              <li key={q} className="rounded-full bg-ks-paper px-4 py-1.5 text-sm font-bold text-ks-ink ring-1 ring-ks-line">
                {q}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-7 max-w-xl text-[18px] leading-relaxed text-ks-muted">
          At {clinic}, the physician who takes your history at the first visit is the one you see at every follow-up, so your plan is never started over.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="inline-flex min-h-12 items-center rounded-full bg-ks-ink px-6 text-white">
            <BookDoctor name={d.name} className="!text-white hover:!text-ks-saffron" />
          </span>
          {d.url && (
            <a
              href={d.url}
              {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-ks-paper px-6 text-sm font-extrabold text-ks-ink ring-1 ring-ks-line transition hover:ring-ks-ink"
            >
              Full profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function DoctorCard({ d, i }: { d: PublicSiteDoctor; i: number }) {
  return (
    <li className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 3) * 110}ms` }}>
      <article className="ks-card group flex h-full flex-col items-center rounded-[32px] bg-ks-paper px-6 pb-8 pt-8 text-center ring-1 ring-ks-line transition hover:shadow-ks">
        <div className="ks-capsule relative aspect-[3/4] w-44 overflow-hidden bg-ks-indigo-soft">
          {d.photo ? (
            <Image src={d.photo.url} alt={d.photo.alt} fill sizes="176px" className="object-cover object-top" />
          ) : (
            <span aria-hidden className="flex size-full items-center justify-center text-5xl font-extrabold text-ks-ink">
              {initials(d.name)}
            </span>
          )}
        </div>
        {d.role && <p className="mt-6 rounded-full bg-ks-saffron-soft px-3 py-1 text-xs font-extrabold text-ks-saffron-2">{d.role}</p>}
        <h3 className={cn("text-[22px] font-extrabold tracking-[-0.01em] text-ks-ink", d.role ? "mt-3" : "mt-6")}>{d.name}</h3>
        {d.specialty && <p className="mt-1 font-display italic text-ks-saffron-2">{d.specialty}</p>}
        {d.qualifications && <p className="mt-3 flex-1 text-sm leading-relaxed text-ks-muted">{d.qualifications}</p>}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <BookDoctor name={d.name} className="!text-ks-ink hover:!text-ks-saffron-2" />
          {d.url && (
            <a href={d.url} {...(d.external ? { target: "_blank", rel: "noopener nofollow" } : {})} className="inline-flex items-center gap-1 text-sm font-bold text-ks-muted hover:text-ks-ink">
              Profile <ArrowUpRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

export default function ClinicKesar({ site: s, seo }: SiteTemplateProps) {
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
  // The Panchakarma section is shown only to clinics that list it (or one of its procedures).
  const offered = [...s.services.flatMap((x) => [x.name, x.description ?? ""]), ...s.facilities.map((f) => f.name), ...s.equipment.map((e) => e.name)].join(" ");
  const panchakarma = /panchakarma|virechan|basti|vasti|nasya|vaman/i.test(offered);

  // Sections the owner chose to hide are left out, with their menu links.
  const shown = sectionShown(s.hiddenSections);
  const nav: NavLink[] = visibleLinks(s.hiddenSections, [
    { label: "About", href: "#about" },
    { label: "Ayurveda", href: "#ayurveda" },
    ...(groups.length ? [{ label: "Treatments", href: "#treatments" }] : []),
    ...(s.procedures.length ? [{ label: "Notes", href: "#guides" }] : []),
    ...(s.doctors.length ? [{ label: s.doctors.length === 1 ? "Doctor" : "Doctors", href: "#doctors" }] : []),
    ...(hasTimings ? [{ label: "Timings", href: "#timings" }] : []),
    { label: "Contact", href: "#contact" },
    ...(s.cardUrl ? [{ label: "Visiting card", href: s.cardUrl }] : []),
  ]);
  const footerLinks: NavLink[] = visibleLinks(s.hiddenSections, [
    ...nav.filter((l) => l.href.startsWith("#")),
    { label: "Six tastes", href: "#tastes" },
    { label: "Your first visit", href: "#consultation" },
    ...(panchakarma ? [{ label: "Panchakarma", href: "#panchakarma" }] : []),
    { label: "Daily routine", href: "#rhythm" },
    { label: "Questions", href: "#faq" },
    ...(s.gallery.length ? [{ label: "Gallery", href: "#gallery" }] : []),
    ...(s.facilities.length || s.equipment.length ? [{ label: "Facilities", href: "#facilities" }] : []),
  ]);
  const figures = [
    ...(years ? [{ value: years, suffix: "+", label: "Years in practice" }] : []),
    ...(s.doctors.length ? [{ value: s.doctors.length, suffix: "", label: s.doctors.length === 1 ? "Physician" : "Physicians" }] : []),
    ...(s.services.length ? [{ value: s.services.length, suffix: "", label: "Treatments and therapies" }] : []),
  ];

  const words = [
    ["Dinacharya", "the daily routine"],
    ["Ritucharya", "the seasons"],
    ["Ahara", "food"],
    ["Vihara", "lifestyle"],
    ["Aushadha", "medicine"],
    ["Agni", "digestion"],
    ["Prakriti", "your nature"],
    ["Nidra", "sleep"],
  ];
  const india = [
    { label: "Ministry of Ayush", text: "Ayurveda is one of the AYUSH systems of medicine, under the Ministry of Ayush, Government of India." },
    { label: "NCISM", text: "The National Commission for Indian System of Medicine regulates its education and practice, under the NCISM Act, 2020." },
    { label: "BAMS", text: "Ayurvedic doctors study for five and a half years, with a one-year internship; many add an MD or MS (Ayurveda)." },
    { label: "Registered", text: "Every practitioner must be registered with a State Board or Council of Indian Medicine." },
  ];
  const texts = [
    { dev: "चरक संहिता", name: "Charaka Samhita", text: "internal medicine" },
    { dev: "सुश्रुत संहिता", name: "Sushruta Samhita", text: "surgery" },
    { dev: "अष्टांग हृदय", name: "Ashtanga Hridaya", text: "a summary of both" },
  ];
  const steps = [
    { title: "Your story", time: "About 45 minutes", text: "The problem in your own words, then your digestion, sleep, energy, working hours and family's health." },
    { title: "The examination", time: "At the clinic", text: "The traditional examination with the pulse, tongue and eyes, alongside blood pressure, weight and your reports." },
    { title: "A written plan", time: "To take home", text: "What to eat and when, a routine that fits your day, and any medicines or therapies, with how long to take them." },
    { title: "Follow-ups", time: "Every 2–4 weeks", text: "To see how you are, review the medicines and adjust food and routine with the seasons." },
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
    { n: "1", name: "Purvakarma", what: "Preparation", span: "A few days", text: "Medicated ghee taken for a few days (snehana), with oil massage and herbal steam (swedana).", tone: "bg-white/[0.07] text-white ring-1 ring-white/15" },
    { n: "2", name: "Pradhana karma", what: "The main therapy", span: "One day or more", text: "The one or two therapies chosen for you from the five below, under the physician's supervision.", tone: "bg-ks-saffron text-ks-ink" },
    { n: "3", name: "Paschat karma", what: "Recovery", span: "Several days", text: "A graded diet (samsarjana krama), from thin rice gruel back to ordinary meals, with rest.", tone: "bg-white/[0.07] text-white ring-1 ring-white/15" },
  ];
  const five = [
    { dev: "वमन", name: "Vamana", text: "Therapeutic vomiting, planned for some Kapha conditions." },
    { dev: "विरेचन", name: "Virechana", text: "Therapeutic purgation with herbal medicines." },
    { dev: "बस्ति", name: "Basti", text: "Medicated oil or herbal enemas, given as a course." },
    { dev: "नस्य", name: "Nasya", text: "Medicated oil or drops given through the nose." },
    { dev: "रक्तमोक्षण", name: "Raktamokshana", text: "Bloodletting; rarely done, and only where suitable." },
  ];
  const day: DayStep[] = [
    { hour: 5.5, time: "5:30 am", title: "Wake before sunrise", text: "The last of the Vata hours, light and quiet: Ayurveda's time to rise." },
    { hour: 7, time: "7 am", title: "Move, then bathe", text: "Kapha hours feel slow: exercise to about half your strength, then an oil massage and a warm bath." },
    { hour: 8.5, time: "8:30 am", title: "A light breakfast", text: "Warm and simple, such as poha, upma or porridge." },
    { hour: 13, time: "1 pm", title: "The main meal", text: "Pitta hours: Ayurveda holds digestion to be strongest at midday. Sit down to eat." },
    { hour: 19.5, time: "7:30 pm", title: "An early, light dinner", text: "Two to three hours before bed, so the meal is digested before sleep." },
    { hour: 22, time: "10 pm", title: "Sleep by ten", text: "Sleep comes easily in the evening Kapha hours; screens away a little earlier." },
  ];
  const safety = [
    { title: "Only as prescribed", text: "Take the dose and course your physician gives you, and come back for a review rather than carrying on alone." },
    { title: "From licensed makers", text: "Buy from a licensed pharmacy, and check the label for the maker's licence number, batch and expiry date." },
    { title: "Tell every doctor", text: "Tell your other doctors what you take, and tell us what they prescribe. Don't stop prescribed medicines." },
    { title: "With extra care", text: "In pregnancy, when breastfeeding, for children and with kidney or liver disease, take them only on a doctor's advice." },
  ];
  const faq = [
    {
      q: "Can I take Ayurvedic medicines with my other medicines?",
      a: "Usually, yes, with care. Some herbs can add to or weaken the effect of other medicines, so bring everything you take to your visit. Never stop or reduce a prescribed medicine on your own: that is for the doctor who prescribed it.",
    },
    {
      q: "Are Ayurvedic medicines safe because they are natural?",
      a: "Natural is not the same as harmless. Ayurvedic medicines are medicines, made under licence; some classical preparations contain processed minerals or metals and are given only for a set time, under supervision. Take them as prescribed, from licensed makers.",
    },
    ...(panchakarma
      ? [
          {
            q: "Do I need Panchakarma?",
            a: "Most patients don't. Panchakarma is advised only after an examination, when it suits you and your health allows it. Pregnancy, some heart and kidney conditions, a recent illness or frailty can rule some therapies out.",
          },
        ]
      : []),
    {
      q: "How soon will I feel a difference?",
      a: "It depends on the problem, how long you have had it and how closely the plan can be followed, so no one can promise a time. We review at every follow-up, and if things are not improving, or a test or another doctor is needed, we will tell you.",
    },
    {
      q: "Will I have to follow a strict diet?",
      a: "No. Changes are suggested a few at a time, with food you already cook at home, and set around your working hours. Diet advice from your other doctors, for diabetes, blood pressure or kidney disease, comes first.",
    },
    {
      q: "Can children, older people and pregnant women be seen?",
      a: "Yes, with extra care. Some medicines and therapies are not suitable in pregnancy or for young children; the physician will say what is, and work alongside your paediatrician, obstetrician or family doctor.",
    },
  ];

  return (
    <div id="top" className="ks-theme overflow-x-clip bg-ks-ivory font-sans text-ks-text">
      <RevealObserver rootId="top" />
      <Nav name={s.name} tagline={[typeName, area].join(" · ")} logo={s.logo} initials={initials(s.name)} links={nav} />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="hero" aria-label={s.name} className="relative isolate overflow-hidden">
          <div aria-hidden className="ks-glow absolute -right-40 -top-40 -z-10 size-[640px] rounded-full bg-[radial-gradient(circle,rgb(232_115_28/0.22),transparent_65%)]" />
          <div aria-hidden className="absolute -bottom-48 -left-48 -z-10 size-[560px] rounded-full bg-[radial-gradient(circle,rgb(143_132_208/0.18),transparent_65%)]" />
          <div aria-hidden className="ks-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_70%)]" />
          <Threads className="absolute inset-0 -z-10" />
          <div className="mx-auto grid w-full max-w-[1240px] items-center gap-10 px-4 pb-12 pt-8 sm:px-6 sm:pt-12 lg:min-h-[min(820px,calc(100svh-84px))] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14 lg:pb-14 lg:pt-6 short:pb-8 short:pt-4">
            {/* The capsule of photos: first on phones. */}
            <div className="relative mx-auto w-[min(60vw,260px)] sm:w-[300px] lg:order-2 lg:w-full lg:max-w-[390px] short:lg:max-w-[min(360px,calc((100svh-200px)*0.7))]">
              <ElementRing className="absolute -inset-[15%]" />
              <div className="ks-capsule relative aspect-[3/4.3] overflow-hidden bg-ks-ink shadow-ks-lg">
                <HeroSlides
                  slides={slides}
                  slideClass="ks-slide"
                  controlsClass="bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-ks-ink/55 px-3 py-1.5 backdrop-blur"
                  barClass="bg-white/40 hover:bg-white/70"
                  pauseClass="text-white ring-white/40 hover:bg-white/15"
                />
              </div>
              {years ? (
                <span className="absolute -left-6 top-[18%] z-10 flex size-[92px] flex-col items-center justify-center rounded-full bg-ks-ink text-center text-white shadow-ks-lg ring-4 ring-ks-ivory sm:-left-10 sm:size-[108px]">
                  <span className="text-[30px] font-extrabold leading-none tracking-[-0.03em] text-ks-saffron sm:text-[36px]">{years}+</span>
                  <span className="mt-1 max-w-[70%] text-[10px] font-bold uppercase leading-tight tracking-[0.08em] text-white/80">years of care</span>
                </span>
              ) : null}
              <Crocus className="absolute -bottom-6 -right-8 z-10 h-28 w-24 sm:-right-12 sm:h-32" />
            </div>

            <div className="cm-rise min-w-0 text-center lg:order-1 lg:text-left">
              <p className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-ks-paper py-1.5 pl-1.5 pr-4 text-[13px] font-bold text-ks-ink shadow-ks ring-1 ring-ks-line">
                <span className="rounded-full bg-ks-ink px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ks-saffron">Ayurveda</span>
                <span aria-hidden className="font-bold text-ks-crocus">
                  आयुर्वेद
                </span>
                {s.yearStarted ? <span className="text-ks-muted">· Since {s.yearStarted}</span> : null}
              </p>
              <div className="mt-6 [&_h1]:!font-sans [&_h1]:!text-[40px] [&_h1]:!font-extrabold [&_h1]:!leading-[1] [&_h1]:!tracking-[-0.035em] [&_h1]:!text-ks-ink sm:[&_h1]:!text-[58px] lg:[&_h1]:!text-[68px] short:[&_h1]:!text-[54px] [&_p]:!mt-3 [&_p]:!text-[14px] [&_p]:!font-semibold [&_p]:!text-ks-muted [&_p]:max-lg:!justify-center [&_svg]:!text-ks-saffron short:mt-4">
                {seo.heading}
              </div>
              {s.tagline && <p className="mx-auto mt-5 max-w-xl font-display text-[21px] italic leading-snug text-ks-saffron-2 sm:text-[24px] lg:mx-0">{s.tagline}</p>}
              <div id="hero-actions" className="mt-8 grid grid-cols-2 gap-2.5 sm:flex sm:justify-center lg:justify-start short:mt-6">
                <a href="#appointment" className="col-span-2 inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-ks-saffron px-7 font-extrabold text-ks-ink shadow-ks transition hover:bg-ks-ink hover:text-white">
                  <CalendarCheck aria-hidden className="size-5" /> Book a visit
                </a>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener"
                    className={cn("inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-ks-paper px-6 font-extrabold text-ks-ink ring-1 ring-ks-line transition hover:ring-ks-ink", !phone && "col-span-2")}
                  >
                    <MessageCircle aria-hidden className="size-5 text-ks-leaf" /> WhatsApp
                  </a>
                )}
                {phone && (
                  <a href={`tel:+${phone}`} className={cn("inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-ks-paper px-6 font-extrabold text-ks-ink ring-1 ring-ks-line sm:hidden", !wa && "col-span-2")}>
                    <Phone aria-hidden className="size-5 text-ks-saffron-2" /> Call
                  </a>
                )}
              </div>

              {/* Hours, doctor and location: in the first screen on laptops. */}
              <ul className="mt-9 grid gap-2.5 text-left sm:grid-cols-3 short:mt-7">
                <li className="rounded-[22px] bg-ks-paper p-4 ring-1 ring-ks-line">
                  <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ks-saffron-2">
                    <Clock aria-hidden className="size-3.5" /> Hours
                  </p>
                  <p className="mt-1.5 text-[14px] font-bold leading-snug text-ks-ink">
                    {s.is24x7 ? "Open 24 hours, all 7 days" : hourLines[0] ? `${hourLines[0].days} · ${hourLines[0].hours}` : "Please call for timings"}
                  </p>
                  {hasTimings && (
                    <span className="mt-2 block [&>span]:!px-2.5 [&>span]:!py-1 [&>span]:!text-xs">
                      <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                    </span>
                  )}
                </li>
                {shown("doctors") && s.doctors.length > 0 && (
                  <li>
                    <a href="#doctors" className="block h-full rounded-[22px] bg-ks-paper p-4 ring-1 ring-ks-line transition hover:ring-ks-ink/40">
                      <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ks-saffron-2">
                        <Stethoscope aria-hidden className="size-3.5" /> {s.doctors.length === 1 ? "Your physician" : "Physicians"}
                      </p>
                      <p className="mt-1.5 text-[14px] font-bold leading-snug text-ks-ink">{s.doctors.length <= 2 ? s.doctors.map((d) => d.name).join(" & ") : `${s.doctors.length} Ayurvedic physicians`}</p>
                      {one?.qualifications && <p className="mt-0.5 line-clamp-2 text-xs text-ks-muted">{one.qualifications}</p>}
                    </a>
                  </li>
                )}
                <li className={cn(!s.doctors.length && "sm:col-span-2")}>
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="block h-full rounded-[22px] bg-ks-paper p-4 ring-1 ring-ks-line transition hover:ring-ks-ink/40">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ks-saffron-2">
                      <MapPin aria-hidden className="size-3.5" /> Find us
                    </p>
                    <p className="mt-1.5 text-[14px] font-bold leading-snug text-ks-ink">
                      {area}, {city} <ArrowUpRight aria-hidden className="inline size-3.5" />
                    </p>
                    {s.address.landmark && <p className="mt-0.5 line-clamp-1 text-xs text-ks-muted">{s.address.landmark}</p>}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* A marquee of Ayurvedic words (decorative). */}
        <div aria-hidden className="overflow-hidden bg-ks-ink py-4 text-white">
          <div className="ks-marquee flex w-max gap-10 whitespace-nowrap">
            {[0, 1].map((k) => (
              <div key={k} className="flex gap-10">
                {words.map(([w, m]) => (
                  <span key={w} className="flex items-center gap-3 text-[15px]">
                    <span className="font-extrabold tracking-[-0.01em]">{w}</span>
                    <span className="font-display italic text-ks-saffron">{m}</span>
                    <span className="ml-7 size-1.5 rounded-full bg-ks-red" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ----------------------------------------------------------- About */}
        {shown("about") && (
        <section id="about" aria-labelledby="about-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1200px] items-center gap-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20">
            <div className="min-w-0 lg:order-1">
              <div className="cm-reveal">
                <Eyebrow dev="परिचय">About the clinic</Eyebrow>
                <h2 id="about-title" className="mt-5 text-[34px] font-extrabold leading-[1.06] tracking-[-0.03em] text-ks-ink sm:text-[50px]">
                  {s.yearStarted ? (
                    <>
                      Ayurveda in {area}, <span className="ks-key">since {s.yearStarted}</span>
                    </>
                  ) : (
                    <>
                      Welcome to <span className="ks-key">{s.name}</span>
                    </>
                  )}
                </h2>
              </div>
              <div className="cm-reveal mt-8 space-y-4 text-[17px] leading-relaxed text-ks-text/85 [&_.prose-bio_p+p]:mt-4" style={{ ["--cm-delay" as string]: "100ms" }}>
                <div className="text-[20px] font-semibold leading-relaxed text-ks-ink">{seo.intro}</div>
                {s.aboutHtml && <div className="prose-bio" dangerouslySetInnerHTML={{ __html: s.aboutHtml }} />}
              </div>
              <div className="cm-reveal mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-ks-muted" style={{ ["--cm-delay" as string]: "200ms" }}>
                {s.languages.length > 0 && <span>Languages: {s.languages.join(", ")}</span>}
                {s.registration?.number && (
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck aria-hidden className="size-4 text-ks-leaf" /> {[s.registration.authority, s.registration.number].filter(Boolean).join(" · ")}
                  </span>
                )}
              </div>
            </div>
            <div className="cm-reveal cm-right relative mx-auto w-full max-w-[480px] pb-16 lg:order-2">
              <div className="ks-leaf relative aspect-[5/4] overflow-hidden bg-ks-sand shadow-ks-lg">
                <Image src={aboutPhoto.url} alt={aboutPhoto.alt} fill sizes="(min-width:1024px) 480px, 92vw" className="object-cover" />
              </div>
              {s.logo && (
                <span className="absolute -right-3 -top-8 flex size-24 items-center justify-center rounded-full bg-ks-paper p-1.5 shadow-ks-lg sm:-right-8">
                  <Image src={s.logo.url} alt={s.logo.alt} width={100} height={100} className="size-full rounded-full object-cover" />
                </span>
              )}
              {figures.length > 0 && (
                <ul className="absolute inset-x-4 bottom-0 grid grid-cols-3 divide-x divide-white/15 rounded-[26px] bg-ks-ink px-2 py-5 text-white shadow-ks-lg sm:inset-x-8">
                  {figures.map((f) => (
                    <li key={f.label} className="px-2 text-center">
                      <p className="text-[30px] font-extrabold leading-none tracking-[-0.03em] text-ks-saffron sm:text-[36px]">
                        <CountUp value={f.value} suffix={f.suffix} />
                      </p>
                      <p className="mt-2 text-[10px] font-bold uppercase leading-snug tracking-[0.12em] text-white/70 sm:text-[11px]">{f.label}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------- Elements and doshas */}
        {shown("ayurveda") && (
        <section id="ayurveda" aria-labelledby="ayurveda-title" className="relative isolate scroll-mt-24 overflow-hidden bg-ks-sand px-4 py-20 sm:px-6 sm:py-28">
          <div aria-hidden className="ks-grid absolute inset-0 -z-10 opacity-70" />
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="ayurveda-title"
              eyebrow="Understanding Ayurveda"
              dev="पंचमहाभूत"
              title="Five elements,"
              word="three doshas"
              intro="Ayurveda, India's traditional system of medicine, describes the body through five elements. Paired, they make the three doshas, whose balance is different in every person: your prakriti, or nature."
            />
            <div className="cm-reveal">
              <Elements />
            </div>

            <div className="mt-20">
              <h3 className="cm-reveal text-center text-[13px] font-extrabold uppercase tracking-[0.16em] text-ks-muted">Ayurveda in India today</h3>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {india.map((f, i) => (
                  <li key={f.label} className="cm-reveal rounded-[26px] bg-ks-paper p-6 ring-1 ring-ks-line" style={{ ["--cm-delay" as string]: `${i * 80}ms` }}>
                    <p className="text-[24px] font-extrabold tracking-[-0.02em] text-ks-ink">{f.label}</p>
                    <span aria-hidden className="mt-3 block h-[3px] w-10 rounded-full bg-ks-saffron" />
                    <p className="mt-3 text-[15px] leading-relaxed text-ks-muted">{f.text}</p>
                  </li>
                ))}
              </ul>
              <div className="cm-reveal mt-6 flex flex-col items-center gap-4 rounded-[26px] bg-ks-ink px-6 py-6 text-white sm:px-8 lg:flex-row lg:justify-between">
                <p className="text-center text-[15px] font-bold lg:text-left">
                  Rooted in the classical texts, the <span className="font-display italic text-ks-saffron">Brihat Trayi</span>
                </p>
                <ul className="flex flex-wrap justify-center gap-2">
                  {texts.map((t) => (
                    <li key={t.name} className="flex items-baseline gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
                      <span className="font-extrabold">{t.name}</span>
                      <span aria-hidden className="font-bold text-ks-saffron">
                        {t.dev}
                      </span>
                      <span className="text-white/60">{t.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="cm-reveal mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-[22px] bg-ks-paper px-5 py-4 text-[15px] leading-relaxed text-ks-muted ring-1 ring-ks-line">
              <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-ks-saffron-2" />
              Ayurveda is used alongside, not instead of, emergency and specialist care. Please don&apos;t stop medicines another doctor has prescribed without speaking to them first.
            </p>
          </div>
        </section>
        )}

        {/* ----------------------------------------------------- Six tastes */}
        {shown("tastes") && (
        <section id="tastes" aria-labelledby="tastes-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="tastes-title"
              eyebrow="Food as care"
              dev="आहार"
              title="Six tastes,"
              word="one plate"
              intro="Ayurveda sorts food by taste, and each taste calms or adds to the doshas. Choose a bowl on the thali to see what it holds."
            />
            <div className="cm-reveal">
              <Tastes />
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------------------ Treatments */}
        {shown("treatments") && groups.length > 0 && (
          <section id="treatments" aria-labelledby="treatments-title" className="scroll-mt-24 bg-ks-paper px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="treatments-title"
                eyebrow="Treatments and therapies"
                dev="चिकित्सा"
                title="Care that fits"
                word="your week"
                center={false}
                intro={`What patients most often come to ${s.name} for. They are listed for information: what suits you, and alongside which other care, is decided at your visit.`}
              />
              <div className="cm-reveal">
                <TreatmentTabs groups={groups} />
              </div>
            </div>
          </section>
        )}

        {/* ---------------------------------------------------- Consultation */}
        {shown("consultation") && (
        <section id="consultation" aria-labelledby="consultation-title" className="scroll-mt-24 bg-ks-crocus-soft px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="consultation-title"
              eyebrow="Your first visit"
              dev="परीक्षा"
              title="Unhurried, and"
              word="written down"
              intro="The first visit takes longer than you may be used to: Ayurveda looks at the whole of your day before it plans anything."
            />
            <ol className="cm-reveal relative grid gap-8 md:grid-cols-4 md:gap-6">
              <span aria-hidden className="absolute left-[28px] right-[12%] top-[28px] hidden h-[3px] rounded-full bg-white md:block">
                <span className="ks-fill block h-full rounded-full bg-ks-saffron" />
              </span>
              {steps.map((st, i) => (
                <li key={st.title} className="relative grid grid-cols-[56px_minmax(0,1fr)] gap-4 md:block">
                  <span className="relative flex size-14 items-center justify-center rounded-full bg-ks-ink text-lg font-extrabold text-ks-saffron ring-[6px] ring-ks-crocus-soft">{pad(i + 1)}</span>
                  <div className="md:mt-6">
                    <p className="inline-flex rounded-full bg-ks-paper px-3 py-1 text-xs font-bold text-ks-saffron-2">{st.time}</p>
                    <h3 className="mt-2 text-[21px] font-extrabold tracking-[-0.01em] text-ks-ink">{st.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-ks-muted">{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-16 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div className="cm-reveal cm-left rounded-[30px] bg-ks-paper p-8 ring-1 ring-ks-line sm:p-10">
                <h3 className="text-[24px] font-extrabold tracking-[-0.02em] text-ks-ink">What to bring</h3>
                <ul className="mt-6 space-y-3.5">
                  {bring.map((b) => (
                    <li key={b} className="flex gap-3 text-[16px] leading-relaxed text-ks-text">
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-ks-saffron text-ks-ink">
                        <Check aria-hidden className="size-3.5" strokeWidth={3} />
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
                <p className="mt-7 rounded-[18px] bg-ks-sand px-4 py-3 text-[14px] leading-relaxed text-ks-muted">Come with a light stomach if you can: the pulse is easiest to read before a meal.</p>
              </div>
              <div className="cm-reveal cm-right relative overflow-hidden rounded-[30px] bg-ks-ink p-8 text-white sm:p-10">
                <ElementRing light className="absolute -right-24 -top-24 size-72 opacity-60" />
                <h3 className="relative text-[24px] font-extrabold tracking-[-0.02em]">
                  The eight-fold examination{" "}
                  <span aria-hidden className="text-[18px] font-bold text-ks-saffron">
                    अष्टविध परीक्षा
                  </span>
                </h3>
                <p className="relative mt-2 text-[15px] text-white/70">Ashtavidha pariksha: what the physician looks at, alongside today&apos;s checks.</p>
                <ul className="relative mx-auto mt-8 grid max-w-[400px] grid-cols-2 gap-2.5 sm:aspect-square sm:grid-cols-1 sm:gap-0">
                  {pariksha.map((p, i) => {
                    const a = ((-90 + i * 45) * Math.PI) / 180;
                    return (
                      <li
                        key={p.name}
                        className="flex flex-col items-center rounded-[18px] bg-white/[0.08] px-3 py-2.5 text-center ring-1 ring-white/10 sm:absolute sm:w-[104px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-full sm:py-3 sm:left-[var(--x)] sm:top-[var(--y)]"
                        style={{ ["--x" as string]: `${50 + 40 * Math.cos(a)}%`, ["--y" as string]: `${50 + 40 * Math.sin(a)}%` }}
                      >
                        <span aria-hidden className="text-[15px] font-bold text-ks-saffron">
                          {p.dev}
                        </span>
                        <span className="text-[13px] font-extrabold">{p.name}</span>
                        <span className="text-[11px] text-white/60">{p.text}</span>
                      </li>
                    );
                  })}
                  <li aria-hidden className="hidden sm:absolute sm:left-1/2 sm:top-1/2 sm:flex sm:size-24 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:items-center sm:justify-center sm:rounded-full sm:bg-ks-saffron sm:text-[30px] sm:font-extrabold sm:text-ks-ink">
                    8
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* ----------------------------------------------------- Panchakarma */}
        {shown("panchakarma") && panchakarma && (
          <section id="panchakarma" aria-labelledby="panchakarma-title" className="relative isolate scroll-mt-24 overflow-hidden bg-ks-ink px-4 py-20 text-white sm:px-6 sm:py-28">
            <div aria-hidden className="ks-grid-light absolute inset-0 -z-10" />
            <div aria-hidden className="absolute -right-40 top-20 -z-10 size-[520px] rounded-full bg-[radial-gradient(circle,rgb(232_115_28/0.2),transparent_65%)]" />
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="panchakarma-title"
                eyebrow="Panchakarma"
                dev="पंचकर्म"
                title="A course in"
                word="three stages"
                light
                intro="Panchakarma means 'five actions': cleansing therapies from the classical texts. It is a course of treatment over days or weeks, planned only after a consultation and given under a physician's supervision."
              />
              <ol className="cm-reveal grid gap-3 md:grid-cols-[3fr_4fr_3fr]">
                {stages.map((st) => (
                  <li key={st.name} className={cn("relative rounded-[28px] p-7", st.tone)}>
                    <p className="flex items-center justify-between text-[12px] font-extrabold uppercase tracking-[0.14em] opacity-80">
                      <span>
                        Stage {st.n} · {st.what}
                      </span>
                      <span className="rounded-full bg-current/10 px-2.5 py-0.5 normal-case tracking-normal">{st.span}</span>
                    </p>
                    <h3 className="mt-4 text-[26px] font-extrabold tracking-[-0.02em]">{st.name}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed opacity-80">{st.text}</p>
                  </li>
                ))}
              </ol>
              <h3 className="cm-reveal mt-14 text-center text-[13px] font-extrabold uppercase tracking-[0.16em] text-white/60">The five therapies</h3>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {five.map((f, i) => (
                  <li key={f.name} className="cm-reveal relative overflow-hidden rounded-[26px] bg-white/[0.06] p-6 ring-1 ring-white/10" style={{ ["--cm-delay" as string]: `${i * 70}ms` }}>
                    <span aria-hidden className="pointer-events-none absolute -right-2 -top-3 text-[54px] font-bold leading-none text-white/[0.06]">
                      {f.dev}
                    </span>
                    <p className="relative text-[20px] font-extrabold">{f.name}</p>
                    <p aria-hidden className="relative mt-0.5 text-[15px] font-bold text-ks-saffron">
                      {f.dev}
                    </p>
                    <p className="relative mt-3 text-[14px] leading-relaxed text-white/70">{f.text}</p>
                  </li>
                ))}
              </ul>
              <p className="cm-reveal mx-auto mt-10 flex max-w-3xl items-start gap-3 rounded-[22px] bg-white/[0.06] px-5 py-4 text-[15px] leading-relaxed text-white/80 ring-1 ring-white/10">
                <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-ks-saffron" />
                Not every therapy suits everyone. Pregnancy, some heart and kidney conditions, a recent illness or frailty can rule some of them out; the physician will tell you what is planned, and why, before you agree to it.
              </p>
            </div>
          </section>
        )}

        {/* ---------------------------------------------------- Day (rhythm) */}
        {shown("rhythm") && (
        <section id="rhythm" aria-labelledby="rhythm-title" className="scroll-mt-24 bg-ks-sand px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-[1200px]">
            <SectionHead
              id="rhythm-title"
              eyebrow="Dinacharya"
              dev="दिनचर्या"
              title="Your day, in"
              word="dosha hours"
              intro="Ayurveda divides the day into Kapha, Pitta and Vata hours, twice over, and suggests a routine that goes with them. Choose a step to turn the dial; your physician will fit it to your working day."
            />
            <div className="cm-reveal">
              <DayClock steps={day} />
            </div>
          </div>
        </section>
        )}

        {/* ------------------------------------------------ Notes (guides) */}
        {shown("guides") && s.procedures.length > 0 && (
          <section id="guides" aria-labelledby="guides-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="guides-title"
                eyebrow="From the clinic"
                dev="लेख"
                title="Notes from"
                word={s.doctors.length === 1 ? "the physician" : "the physicians"}
                intro="Short, practical notes: what to expect, food and routine, and answers to the questions patients ask most."
              />
              <NotesShelf items={s.procedures} clinic={s.name} />
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Doctors */}
        {shown("doctors") && s.doctors.length > 0 && (
          <section id="doctors" aria-labelledby="doctors-title" className="relative isolate scroll-mt-24 overflow-hidden bg-ks-paper px-4 py-20 sm:px-6 sm:py-28">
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
                  <SectionHead id="doctors-title" eyebrow="Our physicians" dev="वैद्य" title="Meet" word="your physicians" />
                  <ul className={cn("mx-auto grid gap-6", s.doctors.length === 2 ? "max-w-3xl sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3")}>
                    {s.doctors.map((d, i) => (
                      <DoctorCard key={d.id ?? d.name} d={d} i={i} />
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
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(31_35_80/0.97)_0%,rgb(31_35_80/0.9)_55%,rgb(31_35_80/0.55)_100%)]" />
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
                  <span className="text-[30px] font-extrabold leading-none tracking-[-0.03em] text-ks-saffron">{pad(i + 1)}</span>
                  <span>
                    <span className="block text-[20px] font-extrabold">{t.title}</span>
                    <span className="mt-1.5 block text-[15px] leading-relaxed text-white/75">{t.text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="cm-reveal mt-10 inline-flex items-center gap-2 rounded-full bg-ks-saffron px-5 py-2.5 text-sm font-extrabold text-ks-ink">
              <ShieldCheck aria-hidden className="size-4" /> Natural is not the same as harmless
            </p>
          </div>
        </section>

        {/* ------------------------------------------------------------ FAQ */}
        {shown("faq") && (
        <section id="faq" aria-labelledby="ask-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHead id="ask-title" eyebrow="Questions" dev="प्रश्न" title="What patients" word="ask" center={false} className="mb-6 sm:mb-6" />
              <p className="cm-reveal text-[16px] leading-relaxed text-ks-muted">Anything else? Ask at your visit, or send a question with your appointment request.</p>
              <Crocus className="cm-reveal mt-8 hidden h-40 w-32 lg:block" />
            </div>
            <ul className="space-y-3">
              {faq.map((f, i) => (
                <li key={f.q} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 3) * 70}ms` }}>
                  <details className="ks-faq group rounded-[24px] bg-ks-paper ring-1 ring-ks-line open:shadow-ks" open={i === 0}>
                    <summary className="flex cursor-pointer items-center justify-between gap-4 px-6 py-5 text-[17px] font-extrabold leading-snug text-ks-ink sm:px-7">
                      {f.q}
                      <span aria-hidden className="ks-plus flex size-9 shrink-0 items-center justify-center rounded-full bg-ks-sand text-ks-ink">
                        <Plus className="size-4" />
                      </span>
                    </summary>
                    <p className="px-6 pb-6 text-[16px] leading-relaxed text-ks-muted sm:px-7">{f.a}</p>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        </section>
        )}

        {/* ------------------------------------------------------ Facilities */}
        {shown("facilities") && ((s.facilities.length > 0 || s.equipment.length > 0)) && (
          <section id="facilities" aria-labelledby="facilities-title" className="scroll-mt-24 bg-ks-paper px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead
                id="facilities-title"
                eyebrow="At the clinic"
                title={s.facilities.length && s.equipment.length ? "A calm, clean" : "Our"}
                word={s.facilities.length && s.equipment.length ? "clinic" : s.facilities.length ? "facilities" : "equipment"}
              />
              {s.facilities.length > 0 && (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {s.facilities.map((f, i) => {
                    const Icon = facilityIcon(f.name);
                    return (
                      <li key={f.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 4) * 80}ms` }}>
                        <div className="h-full rounded-[28px] bg-ks-ivory p-7 ring-1 ring-ks-line transition hover:-translate-y-1 hover:shadow-ks">
                          <span className={cn("flex size-12 items-center justify-center rounded-full", i % 2 ? "bg-ks-crocus-soft text-ks-ink" : "bg-ks-saffron-soft text-ks-saffron-2")}>
                            <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                          </span>
                          <h3 className="mt-5 text-[19px] font-extrabold tracking-[-0.01em] text-ks-ink">{f.name}</h3>
                          {f.description && <p className="mt-2 text-[15px] leading-relaxed text-ks-muted">{f.description}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.equipment.length > 0 && (
                <div className={cn("cm-reveal text-center", s.facilities.length > 0 && "mt-12")}>
                  {s.facilities.length > 0 && <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-ks-muted">Equipment at the clinic</p>}
                  <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {s.equipment.map((e) => (
                      <li key={e.name} className="inline-flex items-center gap-2 rounded-full bg-ks-ivory px-4 py-2 text-sm font-bold text-ks-ink ring-1 ring-ks-line">
                        <span aria-hidden className="size-1.5 rounded-full bg-ks-saffron" />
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
          <section id="timings" aria-labelledby="timings-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
              <div>
                <SectionHead id="timings-title" eyebrow="Timings" title="When we're" word="open" center={false} className="mb-7 sm:mb-7" />
                <div className="cm-reveal">
                  <OpenNow timings={s.timings} is24x7={s.is24x7} tone="light" />
                </div>
                {s.appointmentNote && <p className="cm-reveal mt-6 rounded-[24px] bg-ks-saffron-soft p-5 text-[16px] font-semibold leading-relaxed text-ks-ink">{s.appointmentNote}</p>}
                <div className="cm-reveal mt-5 flex gap-4 rounded-[24px] bg-ks-red-soft p-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ks-paper text-ks-red">
                    <Siren aria-hidden className="size-5" />
                  </span>
                  <div>
                    <p className="text-lg font-extrabold text-ks-ink">In an emergency, go to a hospital</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-ks-muted">
                      For chest pain, difficulty breathing, a high fever in a baby, an injury or any emergency, please go to the nearest hospital or call 108.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {phone && (
                        <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ks-ink px-5 text-sm font-extrabold text-white transition hover:bg-ks-ink-2">
                          <Phone aria-hidden className="size-4" /> Call the clinic
                        </a>
                      )}
                      {s.emergencyPhone && (
                        <a href={`tel:+${s.emergencyPhone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ks-paper px-5 text-sm font-extrabold text-ks-ink">
                          Emergency · <span className="tabular-nums">{formatPhone(s.emergencyPhone)}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="cm-reveal cm-right self-start rounded-[30px] bg-ks-paper p-4 shadow-ks ring-1 ring-ks-line sm:p-7">
                <div className="flex items-center justify-between border-b border-ks-line px-3 pb-4 pt-3">
                  <p className="text-2xl font-extrabold tracking-[-0.02em] text-ks-ink">This week</p>
                  <span className="rounded-full bg-ks-crocus-soft px-3 py-1 text-xs font-bold text-ks-ink">India time</span>
                </div>
                {s.is24x7 ? (
                  <p className="p-8 text-center text-3xl font-extrabold text-ks-ink">Open 24 hours, all 7 days</p>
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
          <section aria-labelledby="trust-title" className="bg-ks-sand px-4 py-20 sm:px-6 sm:py-24">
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
                      <div className="flex h-full items-center gap-4 rounded-full bg-ks-paper py-4 pl-4 pr-7 ring-1 ring-ks-line">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ks-ink text-ks-saffron">
                          <Award aria-hidden className="size-6" strokeWidth={1.75} />
                        </span>
                        <span>
                          <span className="block font-extrabold leading-snug text-ks-ink">{a.title}</span>
                          {(a.awardingBody || a.year) && <span className="mt-0.5 block text-sm text-ks-muted">{[a.awardingBody, a.year].filter(Boolean).join(" · ")}</span>}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {insurance && (
                <div className={cn("cm-reveal mx-auto max-w-3xl text-center", s.awards.length > 0 && "mt-12")}>
                  {insurance.cashless && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-ks-leaf-soft px-4 py-2 font-bold text-ks-leaf">
                      <ShieldCheck aria-hidden className="size-5" /> Cashless treatment available
                    </p>
                  )}
                  {insurance.providers.length > 0 && (
                    <>
                      <p className="mt-5 text-sm font-bold text-ks-muted">Insurers and TPAs we work with</p>
                      <p className="mt-2 text-xl font-bold leading-relaxed text-ks-ink">{insurance.providers.join("  ·  ")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Gallery */}
        {shown("gallery") && s.gallery.length > 0 && (
          <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-[1200px]">
              <SectionHead id="gallery-title" eyebrow="Gallery" title="A look" word="inside" />
              <div className="cm-reveal [&_button]:!rounded-[28px]">
                <Gallery images={s.gallery} layout="mosaic" />
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------- Appointment */}
        <section id="appointment" aria-labelledby="appointment-title" className="relative isolate scroll-mt-20 overflow-hidden bg-ks-ink px-4 py-20 sm:px-6 sm:py-28">
          <div aria-hidden className="ks-grid-light absolute inset-0 -z-10" />
          <div aria-hidden className="absolute -left-40 -top-40 -z-10 size-[560px] rounded-full bg-[radial-gradient(circle,rgb(143_132_208/0.35),transparent_65%)]" />
          <ElementRing light className="absolute -bottom-40 -right-40 -z-10 hidden size-[460px] md:block" />
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
            <div className="cm-reveal cm-left">
              <Eyebrow light dev="परामर्श">
                Appointments
              </Eyebrow>
              <h2 id="appointment-title" className="mt-5 text-[36px] font-extrabold leading-[1.04] tracking-[-0.03em] text-white sm:text-[50px]">
                Book a <span className="ks-key ks-key-light">visit</span>
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-white/75">
                Send a request and the clinic will call you back to confirm a time. If it is your first visit, please say so, as first visits take longer.
              </p>
              <ul className="mt-8 space-y-3">
                {s.phones.map((p) => (
                  <li key={p}>
                    <a href={`tel:+${p}`} className="flex items-center gap-3 rounded-full bg-white/[0.08] py-2 pl-2 pr-5 font-bold text-white ring-1 ring-white/10 transition hover:bg-white/15">
                      <span className="flex size-10 items-center justify-center rounded-full bg-ks-saffron text-ks-ink">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span className="tabular-nums">{formatPhone(p)}</span>
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-full bg-white/[0.08] py-2 pl-2 pr-5 font-bold text-white ring-1 ring-white/10 transition hover:bg-white/15">
                      <span className="flex size-10 items-center justify-center rounded-full bg-ks-leaf text-white">
                        <MessageCircle aria-hidden className="size-5" />
                      </span>
                      WhatsApp the clinic
                    </a>
                  </li>
                )}
                {s.email && (
                  <li>
                    <a href={`mailto:${s.email}`} className="flex items-center gap-3 rounded-full bg-white/[0.08] py-2 pl-2 pr-5 font-bold text-white ring-1 ring-white/10 transition hover:bg-white/15">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ks-crocus text-white">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 break-all">{s.email}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="cm-reveal cm-right">
              <div className="rounded-[32px] bg-ks-paper p-6 shadow-ks-lg sm:p-11">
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
              <div className="cm-reveal flex flex-col gap-4 rounded-[32px] bg-ks-paper p-7 ring-1 ring-ks-line sm:p-10">
                <p className="text-[24px] font-extrabold tracking-[-0.02em] text-ks-ink">{s.name}</p>
                <address className="flex gap-3 not-italic text-ks-text/85">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-ks-saffron-2" />
                  {s.address.fullAddress}
                </address>
                {s.address.landmark && (
                  <p className="flex gap-3 text-ks-text/85">
                    <Landmark aria-hidden className="mt-0.5 size-5 shrink-0 text-ks-saffron-2" /> {s.address.landmark}
                  </p>
                )}
                {s.address.parkingNote && (
                  <p className="flex gap-3 text-ks-text/85">
                    <Car aria-hidden className="mt-0.5 size-5 shrink-0 text-ks-saffron-2" /> {s.address.parkingNote}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <a href={s.directionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ks-ink px-5 text-sm font-extrabold text-white hover:bg-ks-ink-2">
                    <MapPin aria-hidden className="size-4" /> Directions
                  </a>
                  {phone && (
                    <a href={`tel:+${phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-extrabold text-ks-ink ring-1 ring-ks-line hover:ring-ks-ink">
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
                className="h-[340px] w-full rounded-[32px] border-0 ring-1 ring-ks-line sm:h-[440px] lg:h-full lg:min-h-[440px]"
              />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Quick facts */}
        {shown("quick-facts") && (
        <section id="quick-facts" aria-labelledby="faq-title" className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-[1040px]">
            <SectionHead id="faq-title" eyebrow="Quick facts" title="Good to" word="know" />
            <div className="cm-reveal [&_dd]:!text-ks-muted [&_dl>div]:!rounded-[24px] [&_dl>div]:!bg-ks-paper [&_dl>div]:!shadow-none [&_dl>div]:!ring-ks-line [&_dt]:!text-lg [&_dt]:!font-extrabold [&_dt]:!text-ks-ink">{seo.quickFacts}</div>
          </div>
        </section>
        )}
      </main>

      {/* --------------------------------------------------------- Footer */}
      <footer className="relative isolate overflow-hidden bg-ks-ink px-4 text-white sm:px-6">
        <div aria-hidden className="ks-grid-light absolute inset-0 -z-10" />
        <ElementRing light className="absolute -right-32 top-10 -z-10 size-96 opacity-70" />
        <div className="relative mx-auto max-w-[1200px]">
          <div className="flex flex-col items-center gap-6 border-b border-white/10 pb-16 pt-20 text-center">
            <Crocus light className="h-24 w-20" />
            <p className="max-w-2xl text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[50px]">
              Balance, <span className="ks-key ks-key-light">one day at a time</span>
            </p>
            <a href="#appointment" className="inline-flex min-h-[56px] items-center gap-2 rounded-full bg-ks-saffron px-7 font-extrabold text-ks-ink transition hover:bg-white">
              <CalendarCheck aria-hidden className="size-5" /> Book a visit
            </a>
          </div>
          <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.1fr]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {s.logo ? (
                  <Image src={s.logo.url} alt="" width={52} height={52} className="size-12 rounded-full object-cover" />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-full bg-ks-saffron text-lg font-extrabold text-ks-ink">{initials(s.name)}</span>
                )}
                <span>
                  <span className="block text-xl font-extrabold leading-tight tracking-[-0.01em]">{s.name}</span>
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
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-sm text-white/85 transition hover:border-ks-saffron hover:text-ks-saffron"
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
              <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-ks-saffron">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-white/75 transition hover:text-ks-saffron">
                      {l.label}
                    </a>
                  </li>
                ))}
                {s.cardUrl && (
                  <li>
                    <a href={s.cardUrl} className="text-white/75 transition hover:text-ks-saffron">
                      Visiting card
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div>
              <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-ks-saffron">Contact</p>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {s.phones.map((p) => (
                  <li key={p} className="flex items-center gap-2.5">
                    <Phone aria-hidden className="size-4 text-ks-saffron/70" />
                    <a href={`tel:+${p}`} className="hover:text-ks-saffron">
                      {formatPhone(p)}
                    </a>
                  </li>
                ))}
                {s.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail aria-hidden className="size-4 shrink-0 text-ks-saffron/70" />
                    <a href={`mailto:${s.email}`} className="break-all hover:text-ks-saffron">
                      {s.email}
                    </a>
                  </li>
                )}
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-ks-saffron/70" />
                  {s.address.fullAddress}
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-ks-saffron">Clinic hours</p>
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
          className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 rounded-full bg-ks-ink/95 p-1.5 shadow-ks-lg backdrop-blur transition-transform duration-300 group-data-[hidden]/show:pointer-events-none group-data-[hidden]/show:translate-y-[150%] sm:hidden"
        >
          <ul className="grid grid-cols-3 gap-1.5">
            {phone && (
              <li>
                <a href={`tel:+${phone}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-extrabold text-white">
                  <Phone aria-hidden className="size-4 text-ks-saffron" /> Call
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full text-sm font-extrabold text-white">
                  <MessageCircle aria-hidden className="size-4 text-ks-leaf-soft" /> WhatsApp
                </a>
              </li>
            )}
            <li className={cn(!phone || !wa ? "col-span-2" : "")}>
              <a href="#appointment" className="flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-ks-saffron text-sm font-extrabold text-ks-ink">
                <CalendarCheck aria-hidden className="size-4" /> Book
              </a>
            </li>
          </ul>
        </nav>
      </ShowAfter>
    </div>
  );
}
