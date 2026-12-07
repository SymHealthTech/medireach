"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CalendarCheck, Clock, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { articleId, minutes, paragraphs, type Article } from "@/templates/clinic/journal";

/* ------------------------------------------------------------------ Doshas */

const DOSHAS = [
  {
    key: "vata",
    name: "Vata",
    dev: "वात",
    elements: "Space and air",
    qualities: ["Dry", "Light", "Cold", "Rough", "Mobile"],
    governs: "Movement: breathing, circulation, the nerves, speech and the passing of waste.",
    imbalance: "Dryness, wind and bloating, aches, worry and broken sleep.",
  },
  {
    key: "pitta",
    name: "Pitta",
    dev: "पित्त",
    elements: "Fire and water",
    qualities: ["Hot", "Sharp", "Light", "Slightly oily", "Spreading"],
    governs: "Transformation: digestion, metabolism, body heat, and the clarity of the eyes and the mind.",
    imbalance: "Acidity, a burning feeling, rashes, too much heat and a short temper.",
  },
  {
    key: "kapha",
    name: "Kapha",
    dev: "कफ",
    elements: "Water and earth",
    qualities: ["Heavy", "Slow", "Cool", "Oily", "Stable"],
    governs: "Structure: strength, the moisture of the joints and skin, stamina and a steady mind.",
    imbalance: "Heaviness, slow digestion, congestion, weight gain and sluggishness.",
  },
] as const;

/** Circle centres in the triangle diagram (viewBox 0 0 300 280). */
const SPOTS: Record<string, [number, number]> = { vata: [150, 92], pitta: [96, 186], kapha: [204, 186] };
const FILL: Record<string, string> = { vata: "#8a5d14", pitta: "#a8362a", kapha: "#2b6a40" };

/**
 * The three doshas: three overlapping circles (every body has all three, in
 * its own proportion) and a tab for each. Every panel's text is in the page;
 * only the chosen one is shown.
 */
export function Doshas() {
  const [active, setActive] = useState(0);
  const cur = DOSHAS[active]!;
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
      <div className="relative mx-auto w-full max-w-[380px]">
        <svg viewBox="0 0 300 280" className="w-full" role="img" aria-label="Vata, Pitta and Kapha: three overlapping circles, as every body has all three">
          {DOSHAS.map((d, i) => {
            const [cx, cy] = SPOTS[d.key]!;
            const on = i === active;
            return (
              <g key={d.key} onClick={() => setActive(i)} className="cursor-pointer">
                <circle cx={cx} cy={cy} r="78" fill={FILL[d.key]} fillOpacity={on ? 0.9 : 0.14} stroke={FILL[d.key]} strokeOpacity="0.6" strokeWidth="1.5" style={{ transition: "fill-opacity 500ms ease" }} />
                <text x={cx + (d.key === "vata" ? 0 : d.key === "pitta" ? -26 : 26)} y={cy + (d.key === "vata" ? -22 : 18)} textAnchor="middle" fontSize="22" fontWeight="700" fill={on ? "#fafcf5" : FILL[d.key]} style={{ transition: "fill 500ms ease" }}>
                  {d.dev}
                </text>
                <text x={cx + (d.key === "vata" ? 0 : d.key === "pitta" ? -26 : 26)} y={cy + (d.key === "vata" ? 0 : 40)} textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="2" fill={on ? "#fafcf5" : FILL[d.key]} style={{ transition: "fill 500ms ease" }}>
                  {d.name.toUpperCase()}
                </text>
              </g>
            );
          })}
          <circle cx="150" cy="156" r="6" fill="#e3a21a" />
        </svg>
        <p className="mt-2 text-center text-sm font-semibold text-tl-muted">Every body has all three, in its own proportion.</p>
      </div>

      <div>
        <div role="tablist" aria-label="The three doshas" className="flex flex-wrap gap-2">
          {DOSHAS.map((d, i) => (
            <button
              key={d.key}
              type="button"
              role="tab"
              id={`tl-dosha-tab-${d.key}`}
              aria-selected={i === active}
              aria-controls={`tl-dosha-${d.key}`}
              onClick={() => setActive(i)}
              className={cn(
                "inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-[15px] font-bold transition",
                i === active ? "bg-tl-ink text-white shadow-tl" : "bg-tl-paper text-tl-ink ring-1 ring-tl-line hover:ring-tl-leaf",
              )}
            >
              <span aria-hidden className={cn("size-2.5 rounded-full", i === active ? "bg-tl-turmeric" : "")} style={i === active ? undefined : { background: FILL[d.key] }} />
              {d.name}
            </button>
          ))}
        </div>
        {DOSHAS.map((d, i) => (
          <div key={d.key} id={`tl-dosha-${d.key}`} role="tabpanel" aria-labelledby={`tl-dosha-tab-${d.key}`} hidden={i !== active} className="mt-6">
            <div key={i === active ? `on-${d.key}` : d.key} className="tl-in tl-palm relative rounded-[26px] px-7 pb-8 pt-9 sm:px-10">
              <span aria-hidden className="tl-hole absolute left-5 top-1/2 size-3 -translate-y-1/2 rounded-full" />
              <span aria-hidden className="tl-hole absolute right-5 top-1/2 size-3 -translate-y-1/2 rounded-full" />
              <p className="flex items-baseline gap-3">
                <span aria-hidden className="text-[34px] font-bold leading-none" style={{ color: FILL[d.key] }}>
                  {d.dev}
                </span>
                <span className="font-display text-[30px] font-medium leading-none text-tl-ink">{d.name}</span>
                <span className="ml-auto text-xs font-bold uppercase tracking-[0.16em] text-tl-brass">{d.elements}</span>
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {d.qualities.map((q) => (
                  <li key={q} className="rounded-full bg-tl-paper px-3 py-1 text-sm font-semibold text-tl-ink ring-1 ring-tl-line">
                    {q}
                  </li>
                ))}
              </ul>
              <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.16em] text-tl-leaf">What it governs</dt>
                  <dd className="mt-1.5 text-[15px] leading-relaxed text-tl-text/85">{d.governs}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.16em] text-tl-kumkum">Out of balance, Ayurveda describes</dt>
                  <dd className="mt-1.5 text-[15px] leading-relaxed text-tl-text/85">{d.imbalance}</dd>
                </div>
              </dl>
            </div>
          </div>
        ))}
        <p className="mt-5 text-[15px] leading-relaxed text-tl-muted">
          Your natural balance of the three, set at birth, is your <strong className="text-tl-ink">prakriti</strong>. The physician also looks for the present imbalance, the{" "}
          <strong className="text-tl-ink">vikriti</strong>, and plans care to bring you back towards your own balance.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------- Daily rhythm (arc) */

export interface RhythmStep {
  hour: number;
  time: string;
  title: string;
  text: string;
}

const START = 5;
const SPAN = 18;
/** A point on the day's arc (radius r around 200, 196), for an hour from 5:00 to 23:00. */
const onArc = (h: number, r = 170) => {
  const t = Math.min(1, Math.max(0, (h - START) / SPAN));
  const a = Math.PI * (1 - t);
  return { x: 200 + r * Math.cos(a), y: 196 - r * Math.sin(a) };
};

/**
 * Dinacharya, the daily routine: the day as the sun's arc, with a marker for
 * each habit. The sun travels to the chosen one; it starts at the hour it is
 * now (India time, in the visitor's browser).
 */
export function DayRhythm({ steps }: { steps: RhythmStep[] }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const h = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
    let i = 0;
    steps.forEach((s, j) => {
      if (s.hour <= h) i = j;
    });
    setActive(i);
  }, [steps]);
  const sun = onArc(steps[active]?.hour ?? START);
  const night = (steps[active]?.hour ?? 12) >= 19;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-14">
      <div className="relative mx-auto w-full max-w-[560px]">
        <svg viewBox="-46 -34 492 268" className="w-full overflow-visible" aria-hidden>
          <defs>
            <linearGradient id="tl-sky" x1="0" x2="1">
              <stop offset="0" stopColor="#e3a21a" />
              <stop offset="0.5" stopColor="#f0c05a" />
              <stop offset="1" stopColor="#1e4430" />
            </linearGradient>
          </defs>
          <path d="M30 196 A170 170 0 0 1 370 196" fill="none" stroke="url(#tl-sky)" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9" />
          <line x1="0" y1="196" x2="400" y2="196" stroke="#cfe0c2" strokeWidth="2" />
          {steps.map((s, i) => {
            const p = onArc(s.hour);
            return (
              <g key={s.hour} onClick={() => setActive(i)} className="cursor-pointer">
                <circle cx={p.x} cy={p.y} r="12" fill="transparent" />
                <circle cx={p.x} cy={p.y} r={i === active ? 6.5 : 4.5} fill={i === active ? "#a8362a" : "#8a5d14"} style={{ transition: "r 300ms ease" }} />
              </g>
            );
          })}
          <g className="tl-sun" style={{ transform: `translate(${sun.x}px, ${sun.y}px)` }}>
            {night ? (
              <>
                <circle r="17" fill="#1e4430" />
                <path d="M4 -10 A11 11 0 1 0 6 9 A9 9 0 1 1 4 -10 Z" fill="#fbefcf" />
              </>
            ) : (
              <>
                {Array.from({ length: 12 }, (_, k) => (
                  <line key={k} x1="0" y1="-24" x2="0" y2="-30" stroke="#e3a21a" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${k * 30})`} />
                ))}
                <circle r="17" fill="#e3a21a" />
                <circle r="11" fill="#f6c75a" />
              </>
            )}
          </g>
          {/* Labels over the sun, with a halo, so the chosen hour stays readable. */}
          {steps.map((s, i) => {
            const out = onArc(s.hour, 198);
            const side = out.x < 185 ? "end" : out.x > 215 ? "start" : "middle";
            return (
              <text key={`t${s.hour}`} x={out.x} y={out.y + 4} textAnchor={side} fontSize="12" fontWeight="700" fill={i === active ? "#a8362a" : "#4f6153"} stroke="#f1f6ea" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" onClick={() => setActive(i)} className="cursor-pointer">
                {s.time}
              </text>
            );
          })}
          <text x="0" y="222" fontSize="11" fontWeight="700" letterSpacing="2" fill="#8a5d14">
            DAWN
          </text>
          <text x="400" y="222" textAnchor="end" fontSize="11" fontWeight="700" letterSpacing="2" fill="#8a5d14">
            NIGHT
          </text>
        </svg>
      </div>
      <ol className="space-y-2">
        {steps.map((s, i) => (
          <li key={s.hour}>
            <button
              type="button"
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              aria-pressed={i === active}
              className="tl-pick flex w-full items-start gap-4 rounded-[18px] px-4 py-3 text-left transition hover:bg-tl-paper"
            >
              <span className="tl-pick-time w-16 shrink-0 pt-0.5 text-sm font-bold tabular-nums text-tl-brass">{s.time}</span>
              <span className="min-w-0">
                <span className="block font-display text-[19px] font-medium leading-snug">{s.title}</span>
                <span className="mt-0.5 block text-[14px] leading-relaxed opacity-80">{s.text}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ----------------------------------------------------------------- Seasons */

export interface Season {
  name: string;
  dev: string;
  english: string;
  months: string;
  /** First day of the season, as [month 1–12, day]. */
  from: [number, number];
  advice: string;
  tone: string;
}

/**
 * Ritucharya: the six Indian seasons, each with Ayurveda's advice for food and
 * routine; the season it is now (in the visitor's browser) is marked "Now".
 */
export function Seasons({ seasons }: { seasons: Season[] }) {
  const [now, setNow] = useState(-1);
  useEffect(() => {
    const d = new Date();
    const v = (d.getMonth() + 1) * 100 + d.getDate();
    const starts = seasons.map((s) => s.from[0] * 100 + s.from[1]);
    let i = starts.findLastIndex((x) => x <= v);
    if (i < 0) i = starts.indexOf(Math.max(...starts));
    setNow(i);
  }, [seasons]);
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {seasons.map((s, i) => (
        <li key={s.name} className="cm-reveal" style={{ ["--cm-delay" as string]: `${(i % 3) * 90}ms` }}>
          <article className={cn("relative h-full overflow-hidden rounded-[26px] p-6 ring-1 transition sm:p-7", i === now ? "bg-tl-ink text-white ring-tl-ink" : "bg-tl-paper ring-tl-line")}>
            <span aria-hidden className={cn("absolute -right-6 -top-6 size-28 rounded-full opacity-25", s.tone)} />
            <p className="relative flex items-center justify-between gap-3">
              <span className={cn("text-xs font-bold uppercase tracking-[0.16em]", i === now ? "text-tl-turmeric" : "text-tl-brass")}>{s.months}</span>
              {i === now && <span className="rounded-full bg-tl-turmeric px-2.5 py-0.5 text-xs font-bold text-tl-ink">Now</span>}
            </p>
            <h3 className="relative mt-3 flex items-baseline gap-2.5">
              <span className="font-display text-[26px] font-medium">{s.name}</span>
              <span aria-hidden className={cn("text-lg font-semibold", i === now ? "text-white/60" : "text-tl-kumkum/70")}>
                {s.dev}
              </span>
            </h3>
            <p className={cn("relative text-sm font-semibold", i === now ? "text-white/70" : "text-tl-muted")}>{s.english}</p>
            <p className={cn("relative mt-4 text-[15px] leading-relaxed", i === now ? "text-white/85" : "text-tl-text/80")}>{s.advice}</p>
          </article>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------- Notes */

const DEV = ["१", "२", "३", "४", "५", "६", "७", "८"];
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Tulsi's notes: the clinic's own notes (photos with a name and a few
 * paragraphs, lib/procedures.ts) as palm-leaf manuscript strips, the first
 * one wide, read in a reader that unrolls like a manuscript, with previous /
 * next and a link of its own (#t-eating-with-the-seasons). Every note's full
 * text is in the page for search engines (clamped in the strips).
 */
export function Manuscripts({ items, clinic }: { items: Article[]; clinic: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  const show = useCallback(
    (i: number) => {
      setOpen(i);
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

  const cur = open !== null ? items[open] : undefined;

  return (
    <>
      <ol className="grid gap-5 lg:grid-cols-2">
        {items.map((a, i) => {
          const wide = i === 0;
          return (
            <li key={`${a.name}-${i}`} id={articleId(a, i)} className={cn("cm-reveal", wide && "lg:col-span-2")} style={{ ["--cm-delay" as string]: `${(i % 2) * 100}ms` }}>
              <article className={cn("tl-card tl-palm group relative grid h-full items-center gap-5 rounded-[28px] p-4 sm:gap-7 sm:p-5", wide ? "sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : "sm:grid-cols-[150px_minmax(0,1fr)]")}>
                <span aria-hidden className="tl-hole absolute right-4 top-4 size-2.5 rounded-full" />
                <span aria-hidden className="tl-hole absolute bottom-4 right-4 size-2.5 rounded-full" />
                <button
                  type="button"
                  onClick={() => show(i)}
                  aria-label={`Read: ${a.name}`}
                  className={cn("tl-arch relative w-full overflow-hidden bg-tl-leaf-soft", wide ? "aspect-[4/3] sm:aspect-[5/4]" : "aspect-[4/3] sm:aspect-[4/5]")}
                >
                  <Image src={a.photo.url} alt={a.photo.alt} fill sizes={wide ? "(min-width:1024px) 480px, (min-width:640px) 40vw, 92vw" : "(min-width:640px) 150px, 92vw"} className="object-cover" />
                </button>
                <div className="min-w-0 px-2 pb-3 sm:px-0 sm:py-3 sm:pr-8">
                  <p className="flex items-center gap-3 text-xs font-semibold text-tl-muted">
                    <span className="flex items-baseline gap-1.5">
                      <span aria-hidden className="text-lg font-bold text-tl-kumkum">
                        {DEV[i] ?? i + 1}
                      </span>
                      <span className="font-bold uppercase tracking-[0.14em] text-tl-brass">Note {pad(i + 1)}</span>
                    </span>
                    <span aria-hidden className="h-px flex-1 bg-tl-brass/25" />
                    <span className="inline-flex items-center gap-1">
                      <Clock aria-hidden className="size-3.5" /> {minutes(a.description)} min
                    </span>
                  </p>
                  <h3 className={cn("mt-3 font-display font-medium leading-snug text-tl-ink", wide ? "text-[26px] sm:text-[34px]" : "text-[21px]")}>{a.name}</h3>
                  <p className={cn("mt-2 text-[15px] leading-relaxed text-tl-text/75", wide ? "line-clamp-4" : "line-clamp-3")}>{paragraphs(a.description).join(" ")}</p>
                  <button type="button" onClick={() => show(i)} className={cn("mt-4 inline-flex items-center gap-2 text-sm font-bold transition", wide ? "min-h-12 rounded-full bg-tl-leaf px-6 text-white hover:bg-tl-ink" : "text-tl-leaf hover:text-tl-kumkum")}>
                    <BookOpen aria-hidden className="size-4" /> Read the note
                  </button>
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      <dialog
        ref={dialog}
        aria-label={cur?.name ?? "Note from the clinic"}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        className="tl-reader m-auto h-[100dvh] max-h-[100dvh] w-full max-w-none overflow-hidden bg-transparent p-0 sm:h-[min(92dvh,900px)] sm:w-[min(94vw,820px)] sm:rounded-[28px]"
      >
        {cur && open !== null && (
          <div className="flex h-full flex-col bg-tl-cream sm:rounded-[28px]">
            <div ref={body} className="flex-1 overflow-y-auto">
              <div className="relative px-5 pt-5 sm:px-8 sm:pt-8">
                <div className="tl-arch relative mx-auto aspect-[16/10] max-h-[38vh] w-full max-w-[620px] overflow-hidden bg-tl-leaf-soft">
                  <Image key={open} src={cur.photo.url} alt={cur.photo.alt} fill sizes="(min-width:640px) 620px, 100vw" className="tl-in object-cover" />
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full bg-tl-paper text-tl-ink shadow-tl transition hover:bg-tl-leaf hover:text-white"
                >
                  <X aria-hidden className="size-5" />
                </button>
              </div>
              <div key={open} className="tl-in mx-auto max-w-[640px] px-6 pb-10 pt-7 sm:px-8">
                <p className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-tl-muted">
                  <span className="text-tl-kumkum">
                    Note {open + 1} of {items.length}
                  </span>
                  <span aria-hidden className="size-1 rotate-45 bg-tl-turmeric" />
                  <span className="inline-flex items-center gap-1 normal-case tracking-normal">
                    <Clock aria-hidden className="size-3.5" /> {minutes(cur.description)} min read · {clinic}
                  </span>
                </p>
                <h2 className="mt-4 font-display text-[30px] font-medium leading-[1.12] text-tl-ink sm:text-[40px]">{cur.name}</h2>
                <div className="tl-dropcap mt-7 space-y-5 text-[17px] leading-[1.8] text-tl-text/90">
                  {paragraphs(cur.description).map((p, k) => (
                    <p key={k}>{p}</p>
                  ))}
                </div>
                <div className="tl-palm relative mt-10 flex flex-col gap-4 rounded-[24px] p-7 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-display text-xl font-medium text-tl-ink">Questions about this?</p>
                    <p className="mt-1 text-sm text-tl-muted">Ask at your consultation; the physician will explain what suits you.</p>
                  </div>
                  <a
                    href="#appointment"
                    onClick={close}
                    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-tl-leaf px-6 text-sm font-bold text-white transition hover:bg-tl-ink"
                  >
                    <CalendarCheck aria-hidden className="size-4" /> Book a consultation
                  </a>
                </div>
              </div>
            </div>
            {items.length > 1 && (
              <div className="grid grid-cols-2 gap-2 border-t border-tl-line bg-tl-paper p-3 sm:px-5">
                <button
                  type="button"
                  onClick={() => show((open - 1 + items.length) % items.length)}
                  className="flex min-h-12 min-w-0 items-center gap-2 rounded-full px-4 text-left text-sm font-semibold text-tl-ink transition hover:bg-tl-sandal"
                >
                  <ArrowLeft aria-hidden className="size-4 shrink-0" />
                  <span className="truncate">{items[(open - 1 + items.length) % items.length]!.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => show((open + 1) % items.length)}
                  className="flex min-h-12 min-w-0 items-center justify-end gap-2 rounded-full px-4 text-right text-sm font-semibold text-tl-ink transition hover:bg-tl-sandal"
                >
                  <span className="truncate">{items[(open + 1) % items.length]!.name}</span>
                  <ArrowRight aria-hidden className="size-4 shrink-0" />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
