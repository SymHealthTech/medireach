"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CalendarCheck, Clock, CloudRain, Flower2, Leaf, RotateCcw, Search, Snowflake, Sun, Sunrise, Utensils, Wind, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { articleId, minutes, paragraphs, type Article } from "@/templates/clinic/journal";
import { SERVICE_ICONS } from "@/templates/clinic/service-icons";

/* ------------------------------------------------------------ Your nature */

const DOSHA_INFO = [
  { key: "vata", name: "Vata", dev: "वात", of: "Air and space", colour: "#8f84d0", text: "Light, quick and creative; tends to dryness, cold and an irregular rhythm." },
  { key: "pitta", name: "Pitta", dev: "पित्त", of: "Fire and water", colour: "#d9577e", text: "Warm, sharp and focused; tends to heat, acidity and impatience." },
  { key: "kapha", name: "Kapha", dev: "कफ", of: "Earth and water", colour: "#3e7550", text: "Steady, strong and calm; tends to heaviness, slowness and congestion." },
] as const;

const QUESTIONS: { q: string; a: [string, string, string] }[] = [
  { q: "Your build", a: ["Slim and light; I find it hard to put on weight", "Medium and muscular", "Broad and sturdy; I put on weight easily"] },
  { q: "Your skin", a: ["Dry and rough, often cold", "Warm, and quick to redden or get rashes", "Smooth, cool and a little oily"] },
  { q: "Your appetite", a: ["Irregular: sometimes hungry, sometimes not", "Strong: I get irritable if a meal is late", "Steady but slow: I can skip a meal easily"] },
  { q: "Your sleep", a: ["Light, and easily broken", "Sound, once I fall asleep", "Deep and long; hard to wake"] },
  { q: "Under stress, you", a: ["Worry and feel anxious", "Get irritable or impatient", "Go quiet and slow down"] },
  { q: "The weather you like least", a: ["Cold and wind", "Heat and strong sun", "Damp and chill"] },
  { q: "Your pace", a: ["Quick and restless, full of ideas", "Focused and sharp, aiming for a goal", "Calm and steady, one thing at a time"] },
];

/**
 * Seven quick questions about your nature (prakriti), with the answers'
 * lean shown as three bars as you go. A conversation starter, not an
 * assessment: nothing is stored or sent.
 */
export function NatureQuiz() {
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => QUESTIONS.map(() => undefined));
  const [step, setStep] = useState(0);
  const count = answers.filter((a) => a !== undefined).length;
  const done = count === QUESTIONS.length;
  const tally = [0, 1, 2].map((k) => answers.filter((a) => a === k).length);
  const order = [0, 1, 2].sort((x, y) => tally[y]! - tally[x]!);
  const [top, second] = [DOSHA_INFO[order[0]!]!, DOSHA_INFO[order[1]!]!];
  const lean = !count ? "" : tally[order[0]!] === tally[order[1]!] ? `${top.name}–${second.name}` : top.name;
  const q = QUESTIONS[Math.min(step, QUESTIONS.length - 1)]!;

  const pick = (k: number) => {
    setAnswers((a) => a.map((v, i) => (i === step ? k : v)));
    // Move on by itself, unless the visitor has already moved elsewhere.
    if (step < QUESTIONS.length - 1) window.setTimeout(() => setStep((s) => (s === step ? step + 1 : s)), 280);
  };
  const last = step === QUESTIONS.length - 1;
  const unanswered = answers.findIndex((a, i) => a === undefined && i !== step);
  const reset = () => {
    setAnswers(QUESTIONS.map(() => undefined));
    setStep(0);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div className="flex flex-col rounded-[34px] bg-km-paper p-6 shadow-km ring-1 ring-km-line sm:p-10">
        <div className="flex items-center justify-between gap-4">
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-km-lotus-2">
            Question {step + 1} of {QUESTIONS.length}
          </p>
          <ol className="flex gap-1.5" aria-label="Questions">
            {QUESTIONS.map((x, i) => (
              <li key={x.q}>
                <button
                  type="button"
                  onClick={() => setStep(i)}
                  aria-label={`Question ${i + 1}: ${x.q}${answers[i] !== undefined ? " (answered)" : ""}`}
                  aria-current={i === step ? "step" : undefined}
                  className={cn(
                    "block h-2.5 rounded-full transition-all",
                    i === step ? "w-7 bg-km-plum" : answers[i] !== undefined ? "w-2.5 bg-km-lotus" : "w-2.5 bg-km-line",
                  )}
                />
              </li>
            ))}
          </ol>
        </div>
        <fieldset key={step} className="km-in mt-6">
          <legend className="font-display text-[30px] font-medium leading-tight tracking-[-0.01em] text-km-plum sm:text-[38px]">{q.q}</legend>
          <div className="mt-6 grid gap-3">
            {q.a.map((text, k) => (
              <button
                key={text}
                type="button"
                aria-pressed={answers[step] === k}
                onClick={() => pick(k)}
                className="km-opt flex min-h-[60px] items-center gap-4 rounded-[20px] bg-km-cream px-4 py-3 text-left text-[16px] font-semibold text-km-text ring-1 ring-km-line hover:ring-km-lotus"
              >
                <span aria-hidden className="km-opt-k flex size-9 shrink-0 items-center justify-center rounded-full bg-km-paper font-display text-[17px] italic text-km-lotus-2 ring-1 ring-km-line">
                  {String.fromCharCode(97 + k)}
                </span>
                {text}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="mt-7 flex items-center justify-between gap-3 lg:mt-auto lg:pt-7">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold text-km-plum ring-1 ring-km-line transition hover:ring-km-plum disabled:opacity-40"
          >
            <ArrowLeft aria-hidden className="size-4" /> Back
          </button>
          {count > 0 && (
            <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold text-km-muted transition hover:text-km-plum">
              <RotateCcw aria-hidden className="size-4" /> Start again
            </button>
          )}
          <button
            type="button"
            onClick={() => setStep(last ? unanswered : step + 1)}
            disabled={last && unanswered < 0}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-km-plum px-4 text-sm font-bold text-white transition hover:bg-km-plum-2 disabled:opacity-40"
          >
            {last && unanswered >= 0 ? "Unanswered" : "Next"} <ArrowRight aria-hidden className="size-4" />
          </button>
        </div>
        <p className="mt-6 border-t border-km-line pt-5 text-[13px] leading-relaxed text-km-muted">Seven questions, about a minute. Choose the answer closest to how you have been for most of your life.</p>
      </div>

      <div className="relative overflow-hidden rounded-[34px] bg-km-plum p-6 text-white sm:p-10" aria-live="polite">
        <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-km-gold">{done ? "Your answers" : `Your answers so far · ${count} of ${QUESTIONS.length}`}</p>
        <p className="mt-3 font-display text-[26px] font-medium leading-snug sm:text-[30px]">
          {!count ? (
            "Answer the questions to see which way they lean."
          ) : (
            <>
              They lean towards <span className="italic text-[#f7a9c0]">{lean}</span>
            </>
          )}
        </p>
        <ul className="mt-7 space-y-5">
          {DOSHA_INFO.map((d, k) => {
            const pct = count ? Math.round((tally[k]! / count) * 100) : 0;
            return (
              <li key={d.key}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[17px] font-bold">
                    {d.name}{" "}
                    <span aria-hidden className="font-semibold text-white/50">
                      {d.dev}
                    </span>
                  </p>
                  <p className="text-sm font-bold tabular-nums text-white/80">{pct}%</p>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div className="km-bar h-full rounded-full" style={{ width: `${pct}%`, background: d.colour }} />
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-white/65">
                  <span className="font-semibold text-white/80">{d.of}.</span> {d.text}
                </p>
              </li>
            );
          })}
        </ul>
        <p className="mt-7 rounded-[18px] bg-white/[0.07] p-4 text-[13px] leading-relaxed text-white/75 ring-1 ring-white/10">
          A starting point for a conversation, not an assessment: only a physician&apos;s examination can describe your prakriti. Nothing you choose here is saved or sent.
        </p>
        {done && (
          <a href="#appointment" className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-km-gold px-6 text-sm font-extrabold text-km-plum transition hover:bg-white">
            <CalendarCheck aria-hidden className="size-4" /> Talk it over at a visit
          </a>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- Seasons */

type Season = {
  name: string;
  dev: string;
  english: string;
  months: string;
  /** Day of the year (1–365) the season starts on, roughly. */
  from: number;
  colour: string;
  icon: "snow" | "flower" | "sun" | "rain" | "sunrise" | "wind";
  dosha: string;
  food: string;
  routine: string;
  kerala?: string;
};

const SEASONS: Season[] = [
  {
    name: "Shishira",
    dev: "शिशिर",
    english: "Late winter",
    months: "Mid-January to mid-March",
    from: 15,
    colour: "#c9d4e6",
    icon: "snow",
    dosha: "Cold and dry; Kapha begins to gather.",
    food: "Warm, freshly cooked and nourishing meals; soups, dals and a little ghee; fewer cold drinks.",
    routine: "Oil massage before a warm bath; keep warm; exercise regularly.",
  },
  {
    name: "Vasanta",
    dev: "वसन्त",
    english: "Spring",
    months: "Mid-March to mid-May",
    from: 74,
    colour: "#f6b3c6",
    icon: "flower",
    dosha: "Kapha that gathered in winter starts to melt; many feel heavy or congested.",
    food: "Lighter, warm meals; old grains, pulses, bitter and astringent vegetables; less sweet, fried and heavy food.",
    routine: "Wake early; exercise; avoid sleeping in the day.",
  },
  {
    name: "Grishma",
    dev: "ग्रीष्म",
    english: "Summer",
    months: "Mid-May to mid-July",
    from: 135,
    colour: "#f3d07a",
    icon: "sun",
    dosha: "Hot and draining; strength is at its lowest.",
    food: "Cool, light and liquid food: buttermilk, rice, fruit and plenty of water; less spicy, salty and sour food.",
    routine: "Stay out of the midday sun; a short afternoon rest is fine; gentle exercise only.",
  },
  {
    name: "Varsha",
    dev: "वर्षा",
    english: "Monsoon",
    months: "Mid-July to mid-September",
    from: 196,
    colour: "#8cc0a6",
    icon: "rain",
    dosha: "Damp and changeable; Vata rises and digestion is at its weakest.",
    food: "Freshly cooked, warm, light food; boiled water; ginger in cooking; less raw, fried and stale food.",
    routine: "Keep dry and warm; avoid getting drenched; don't sleep in the day.",
    kerala: "In Kerala, Karkidakam (mid-July to mid-August) is a traditional month for rest, simple food such as Karkidaka kanji, and a course of therapies.",
  },
  {
    name: "Sharad",
    dev: "शरद्",
    english: "Autumn",
    months: "Mid-September to mid-November",
    from: 258,
    colour: "#eea582",
    icon: "sunrise",
    dosha: "Sun after rain; Pitta that gathered in the monsoon comes up.",
    food: "Sweet, bitter and cooling food; rice, moong, vegetables; less spicy, sour and fried food.",
    routine: "Avoid the strong afternoon sun; keep evenings calm.",
  },
  {
    name: "Hemanta",
    dev: "हेमन्त",
    english: "Early winter",
    months: "Mid-November to mid-January",
    from: 319,
    colour: "#cdb6e0",
    icon: "wind",
    dosha: "Cool and settled; appetite and strength are at their highest.",
    food: "Regular, nourishing meals; don't skip breakfast; warm drinks.",
    routine: "Oil massage, warm baths and regular exercise suit most people.",
  },
];

const SEASON_ICON = { snow: Snowflake, flower: Flower2, sun: Sun, rain: CloudRain, sunrise: Sunrise, wind: Wind };

const dayOfYear = (d: Date) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000);
const seasonAt = (day: number) => {
  let i = SEASONS.length - 1;
  SEASONS.forEach((s, k) => {
    if (day >= s.from) i = k;
  });
  return day < SEASONS[0]!.from ? SEASONS.length - 1 : i;
};
/** Where a day of the year sits along the ribbon, which starts mid-January. */
const along = (day: number) => ((((day - SEASONS[0]!.from) / 365) % 1) + 1) % 1;

/**
 * India's six seasons on a ribbon of the year, starting mid-January, with
 * today marked; choosing a season shows its food and routine. Dates are
 * approximate and shift with the weather where you live.
 */
export function SeasonRibbon() {
  const [active, setActive] = useState(3);
  const [today, setToday] = useState<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ist = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
    const d = dayOfYear(ist);
    setToday(d);
    setActive(seasonAt(d));
    // On a narrow screen the ribbon scrolls sideways: bring today into view.
    const el = scroller.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = Math.max(0, along(d) * el.scrollWidth - el.clientWidth / 2);
  }, []);

  const s = SEASONS[active]!;
  const Icon = SEASON_ICON[s.icon];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthStart = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];

  return (
    <div>
      <div ref={scroller} className="km-noscroll -mx-4 overflow-x-auto px-4 pt-5 sm:mx-0 sm:overflow-visible sm:px-0 sm:pt-3">
      <div className="relative min-w-[600px] sm:min-w-0">
        <div className="flex gap-1.5 overflow-hidden rounded-[26px] p-1.5 ring-1 ring-km-line" role="group" aria-label="Seasons">
          {SEASONS.map((x, i) => {
            const I = SEASON_ICON[x.icon];
            return (
              <button
                key={x.name}
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className="km-season flex min-h-[92px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[20px] px-1 text-km-plum transition hover:brightness-105 sm:min-h-[112px]"
                style={{ background: x.colour }}
              >
                <I aria-hidden className="size-5 opacity-80" strokeWidth={1.75} />
                <span className="max-w-full truncate text-[13px] font-extrabold sm:text-[15px]">{x.name}</span>
                <span className="max-w-full truncate text-[12px] font-semibold opacity-75">{x.english}</span>
              </button>
            );
          })}
        </div>
        {today !== null && (
          <span aria-hidden className="pointer-events-none absolute -top-3 bottom-0 w-0" style={{ left: `calc(${(along(today) * 100).toFixed(2)}% )` }}>
            <span className="absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-km-plum px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-km-gold">Today</span>
            <span className="absolute left-0 top-4 h-3 w-[2px] -translate-x-1/2 rounded-full bg-km-plum/80" />
            <span className="absolute -bottom-1 left-0 h-3 w-[2px] -translate-x-1/2 rounded-full bg-km-plum/80" />
          </span>
        )}
      </div>
      <div aria-hidden className="relative mt-2 h-5 min-w-[600px] text-[11px] font-bold uppercase tracking-[0.1em] text-km-muted sm:min-w-0">
        {months.map((m, i) => (
          <span key={m} className="absolute -translate-x-1/2" style={{ left: `${(along(monthStart[i]!) * 100).toFixed(2)}%` }}>
            {m}
          </span>
        ))}
      </div>
      </div>

      <div key={active} className="km-in mt-8 grid items-start gap-6 rounded-[32px] bg-km-paper p-6 shadow-km ring-1 ring-km-line sm:p-9 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-10">
        <div>
          <span className="flex size-14 items-center justify-center rounded-full text-km-plum" style={{ background: s.colour }}>
            <Icon aria-hidden className="size-7" strokeWidth={1.75} />
          </span>
          <h3 className="mt-5 font-display text-[34px] font-medium leading-none tracking-[-0.01em] text-km-plum sm:text-[42px]">
            {s.name}{" "}
            <span aria-hidden className="font-sans text-[20px] font-semibold text-km-lotus-2">
              {s.dev}
            </span>
          </h3>
          <p className="mt-2 text-[15px] font-semibold text-km-muted">
            {s.english} · {s.months}
          </p>
          {today !== null && seasonAt(today) === active && <p className="mt-3 inline-flex rounded-full bg-km-lotus-soft px-3 py-1 text-xs font-extrabold text-km-lotus-2">The season now, in India</p>}
          <p className="mt-5 text-[16px] leading-relaxed text-km-text">{s.dosha}</p>
        </div>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <div className="rounded-[22px] bg-km-cream p-5 ring-1 ring-km-line">
            <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.14em] text-km-leaf-2">
              <Utensils aria-hidden className="size-4" /> Food
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-km-text">{s.food}</p>
          </div>
          <div className="rounded-[22px] bg-km-cream p-5 ring-1 ring-km-line">
            <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.14em] text-km-leaf-2">
              <Clock aria-hidden className="size-4" /> Routine
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-km-text">{s.routine}</p>
          </div>
          {s.kerala && (
            <p className="flex gap-3 rounded-[22px] bg-km-leaf-soft p-5 text-[15px] leading-relaxed text-km-leaf-2 sm:col-span-2">
              <Leaf aria-hidden className="mt-0.5 size-5 shrink-0" /> {s.kerala}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------ Find a treatment */

export interface TreatmentGroup {
  group: string;
  items: { name: string; icon: string; text?: string }[];
}

/** Treatments as an index you can search and filter by group. */
export function TreatmentFinder({ groups }: { groups: TreatmentGroup[] }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      groups
        .filter((g) => !group || g.group === group)
        .map((g) => ({ ...g, items: g.items.filter((it) => !q || `${it.name} ${it.text ?? ""} ${g.group}`.toLowerCase().includes(q)) }))
        .filter((g) => g.items.length > 0),
    [groups, group, q],
  );
  const total = shown.reduce((n, g) => n + g.items.length, 0);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full lg:max-w-sm">
          <span className="sr-only">Find a treatment</span>
          <Search aria-hidden className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-km-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a treatment, e.g. sleep"
            className="min-h-[56px] w-full rounded-full bg-km-paper pl-13 pr-5 text-[16px] text-km-text shadow-km ring-1 ring-km-line outline-none placeholder:text-km-muted/80 focus:ring-2 focus:ring-km-lotus"
          />
        </label>
        {groups.length > 1 && (
          <div className="km-noscroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:justify-end lg:px-0" role="group" aria-label="Show a group">
            <button type="button" aria-pressed={group === null} onClick={() => setGroup(null)} className="km-chip shrink-0 rounded-full bg-km-paper px-4 py-2.5 text-sm font-bold text-km-plum ring-1 ring-km-line transition">
              All
            </button>
            {groups.map((g) => (
              <button
                key={g.group}
                type="button"
                aria-pressed={group === g.group}
                onClick={() => setGroup((x) => (x === g.group ? null : g.group))}
                className="km-chip shrink-0 rounded-full bg-km-paper px-4 py-2.5 text-sm font-bold text-km-plum ring-1 ring-km-line transition"
              >
                {g.group}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {total} {total === 1 ? "treatment" : "treatments"} shown
      </p>

      {shown.length === 0 ? (
        <p className="mt-10 rounded-[26px] bg-km-paper p-8 text-center text-[16px] leading-relaxed text-km-muted ring-1 ring-km-line">
          Nothing here matches &ldquo;{query}&rdquo;. Ask us anyway: we may be able to help, or tell you who can.
        </p>
      ) : (
        <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-2">
          {shown.map((g) => (
            <section key={g.group} aria-label={g.group}>
              <h3 className="flex items-baseline justify-between gap-3 border-b-2 border-km-plum pb-3">
                <span className="font-display text-[26px] font-medium tracking-[-0.01em] text-km-plum">{g.group}</span>
                <span className="text-sm font-bold text-km-muted">{g.items.length}</span>
              </h3>
              <ul>
                {g.items.map((it) => {
                  const Icon = SERVICE_ICONS[it.icon as keyof typeof SERVICE_ICONS] ?? SERVICE_ICONS.stethoscope;
                  return (
                    <li key={it.name} className="flex gap-4 border-b border-km-line py-4">
                      <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-km-lotus-soft text-km-lotus-2">
                        <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[17px] font-bold text-km-plum">{it.name}</span>
                        {it.text && <span className="mt-0.5 block text-[15px] leading-relaxed text-km-muted">{it.text}</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- Notes */

/**
 * The clinic's notes (lib/procedures.ts): the first as a large photo card,
 * the rest as cards beside it. Each opens in a full-page reader with every
 * note listed down the side and a bar that fills as you read. Deep links:
 * #t-<slug>.
 */
export function NotesReader({ items, clinic }: { items: Article[]; clinic: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [read, setRead] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  const show = useCallback(
    (i: number) => {
      setOpen(i);
      setRead(0);
      if (!dialog.current?.open) dialog.current?.showModal();
      body.current?.scrollTo({ top: 0 });
      window.history.replaceState(window.history.state, "", `#${articleId(items[i]!, i)}`);
    },
    [items],
  );
  const close = () => dialog.current?.close();

  useEffect(() => {
    const fromHash = () => {
      const i = items.findIndex((a, j) => `#${articleId(a, j)}` === window.location.hash);
      if (i >= 0) show(i);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [items, show]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => {
      setOpen(null);
      if (window.location.hash.startsWith("#t-")) window.history.replaceState(window.history.state, "", "#guides");
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const onScroll = () => {
    const el = body.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setRead(max > 0 ? Math.min(1, el.scrollTop / max) : 1);
  };

  const cur = open !== null ? items[open] : undefined;
  const [first, ...rest] = items;

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)]">
        {first && (
          <article id={articleId(first, 0)} className="km-card cm-reveal group relative isolate flex min-h-[440px] flex-col justify-end overflow-hidden rounded-[36px] bg-km-plum p-7 text-white sm:min-h-[520px] sm:p-10">
            <Image src={first.photo.url} alt={first.photo.alt} fill sizes="(min-width:1024px) 600px, 92vw" className="-z-20 object-cover" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(58_22_48/0)_25%,rgb(58_22_48/0.92)_80%)]" />
            <p className="flex items-center gap-3 text-[12px] font-extrabold uppercase tracking-[0.16em] text-km-gold">
              Note 01
              <span className="inline-flex items-center gap-1 normal-case tracking-normal text-white/75">
                <Clock aria-hidden className="size-3.5" /> {minutes(first.description)} min read
              </span>
            </p>
            <h3 className="mt-3 font-display text-[30px] font-medium leading-[1.1] tracking-[-0.01em] sm:text-[40px]">{first.name}</h3>
            <p className="mt-3 line-clamp-2 max-w-lg text-[16px] leading-relaxed text-white/80">{paragraphs(first.description).join(" ")}</p>
            <button
              type="button"
              onClick={() => show(0)}
              className="mt-6 inline-flex min-h-12 items-center gap-2 self-start rounded-full bg-km-paper px-6 text-sm font-extrabold text-km-plum transition after:absolute after:inset-0 hover:bg-km-gold"
            >
              <BookOpen aria-hidden className="size-4" /> Read the note
            </button>
          </article>
        )}
        {rest.length > 0 && (
          <ul className="grid gap-5 sm:grid-cols-2">
            {rest.map((a, k) => {
              const i = k + 1;
              return (
                <li key={`${a.name}-${i}`} id={articleId(a, i)} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(k % 2) * 90}ms` }}>
                  <article className="km-card relative flex h-full flex-col rounded-[30px] bg-km-paper p-5 ring-1 ring-km-line transition hover:shadow-km">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-[34px] font-medium leading-none text-km-lotus-2">{String(i + 1).padStart(2, "0")}</span>
                      <span className="relative size-16 shrink-0 overflow-hidden rounded-full bg-km-blush">
                        <Image src={a.photo.url} alt="" fill sizes="64px" className="object-cover" />
                      </span>
                    </div>
                    <h3 className="mt-4 text-[18px] font-bold leading-snug text-km-plum">{a.name}</h3>
                    <div className="mt-2 flex-1">
                      <p className="line-clamp-3 text-[14px] leading-relaxed text-km-muted">{paragraphs(a.description).join(" ")}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => show(i)}
                      className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-extrabold text-km-plum transition after:absolute after:inset-0 hover:text-km-lotus-2"
                    >
                      Read · {minutes(a.description)} min <ArrowRight aria-hidden className="size-4" />
                    </button>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <dialog
        ref={dialog}
        aria-label={cur?.name ?? "Note from the clinic"}
        className="km-reader m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 sm:ml-auto sm:max-w-[1080px]"
      >
        {cur && open !== null && (
          <div className="flex h-full bg-km-cream">
            <nav aria-label="All notes" className="hidden w-[300px] shrink-0 flex-col border-r border-km-line bg-km-blush p-6 lg:flex">
              <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-km-lotus-2">Notes · {clinic}</p>
              <ol className="mt-5 space-y-1">
                {items.map((a, i) => (
                  <li key={`${a.name}-${i}`}>
                    <button
                      type="button"
                      onClick={() => show(i)}
                      aria-current={i === open ? "true" : undefined}
                      className={cn("flex w-full gap-3 rounded-[16px] px-3 py-3 text-left text-[14px] font-semibold leading-snug transition", i === open ? "bg-km-paper text-km-plum shadow-km" : "text-km-muted hover:bg-km-paper/60 hover:text-km-plum")}
                    >
                      <span className={cn("font-display text-[18px] leading-none", i === open ? "text-km-lotus-2" : "text-km-muted/70")}>{String(i + 1).padStart(2, "0")}</span>
                      {a.name}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="relative flex items-center justify-between gap-4 border-b border-km-line bg-km-paper px-5 py-3 sm:px-8">
                <p className="min-w-0 truncate text-[13px] font-bold text-km-muted">
                  <span className="text-km-lotus-2">
                    Note {open + 1} of {items.length}
                  </span>
                  <span className="lg:hidden"> · {clinic}</span>
                </p>
                <button type="button" onClick={close} aria-label="Close" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-km-blush text-km-plum transition hover:bg-km-plum hover:text-white">
                  <X aria-hidden className="size-5" />
                </button>
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-km-line">
                  <span className="block h-full bg-km-lotus" style={{ width: `${Math.round(read * 100)}%` }} />
                </span>
              </div>
              <div ref={body} onScroll={onScroll} className="flex-1 overflow-y-auto">
                <div key={open} className="km-in mx-auto max-w-[680px] px-6 pb-12 pt-8 sm:px-8">
                  <div className="km-pebble relative aspect-[16/9] w-full overflow-hidden bg-km-blush">
                    <Image src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:700px) 680px, 100vw" className="object-cover" />
                  </div>
                  <p className="mt-8 inline-flex items-center gap-1.5 text-[13px] font-bold text-km-muted">
                    <Clock aria-hidden className="size-3.5" /> {minutes(cur.description)} min read
                  </p>
                  <h2 className="mt-2 font-display text-[32px] font-medium leading-[1.1] tracking-[-0.01em] text-km-plum sm:text-[44px]">{cur.name}</h2>
                  <div className="km-dropcap mt-7 space-y-5 text-[17px] leading-[1.8] text-km-text/90">
                    {paragraphs(cur.description).map((p, k) => (
                      <p key={k}>{p}</p>
                    ))}
                  </div>
                  <div className="mt-10 flex flex-col gap-4 rounded-[26px] bg-km-lotus-soft p-7 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-lg font-extrabold text-km-plum">Questions about this?</p>
                      <p className="mt-1 text-sm text-km-muted">Ask at your visit; the physician will explain what suits you.</p>
                    </div>
                    <a href="#appointment" onClick={close} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-km-plum px-6 text-sm font-extrabold text-white transition hover:bg-km-plum-2">
                      <CalendarCheck aria-hidden className="size-4" /> Book a visit
                    </a>
                  </div>
                </div>
              </div>
              {items.length > 1 && (
                <div className="grid grid-cols-2 gap-2 border-t border-km-line bg-km-paper p-3 sm:px-5">
                  <button
                    type="button"
                    onClick={() => show((open - 1 + items.length) % items.length)}
                    className="flex min-h-12 min-w-0 items-center gap-2 rounded-full px-4 text-left text-sm font-bold text-km-plum transition hover:bg-km-blush"
                  >
                    <ArrowLeft aria-hidden className="size-4 shrink-0" />
                    <span className="truncate">{items[(open - 1 + items.length) % items.length]!.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => show((open + 1) % items.length)}
                    className="flex min-h-12 min-w-0 items-center justify-end gap-2 rounded-full px-4 text-right text-sm font-bold text-km-plum transition hover:bg-km-blush"
                  >
                    <span className="truncate">{items[(open + 1) % items.length]!.name}</span>
                    <ArrowRight aria-hidden className="size-4 shrink-0" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
