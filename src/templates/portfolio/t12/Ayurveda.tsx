"use client";

import { useEffect, useRef, useState } from "react";
import { Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import { ASHTAVIDHA, DINACHARYA, DOSHAS, RITUS, rituIndex, type DoshaKey } from "@/templates/shared/ayurveda";

/* ------------------------------------------------------------------ Doshas */

/** Circle centres (viewBox 0 0 300 280) and colours of the three doshas. */
const SPOT: Record<DoshaKey, [number, number]> = { vata: [150, 96], pitta: [100, 182], kapha: [200, 182] };
const TONE: Record<DoshaKey, { fill: string; text: string; chip: string }> = {
  vata: { fill: "#9db89a", text: "text-nm-moss", chip: "bg-nm-paper text-nm-forest ring-1 ring-nm-sage" },
  pitta: { fill: "#c9a45c", text: "text-nm-gold-ink", chip: "bg-nm-gold-soft text-nm-forest" },
  kapha: { fill: "#2f5d3e", text: "text-nm-moss", chip: "bg-nm-forest text-white" },
};

/**
 * The three doshas: three overlapping circles (every body has all three, in
 * its own balance), and tabs that show each one's elements, qualities, what
 * it governs and the signs when it is out of balance. Every panel is in the
 * page; the ones not chosen are hidden.
 */
export function Doshas() {
  const [active, setActive] = useState<DoshaKey>("vata");
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({});
  const move = (e: React.KeyboardEvent, i: number) => {
    const n = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!n) return;
    e.preventDefault();
    const next = DOSHAS[(i + n + DOSHAS.length) % DOSHAS.length]!;
    setActive(next.key);
    tabs.current[next.key]?.focus();
  };
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
      <svg viewBox="0 0 300 280" className="mx-auto w-full max-w-[420px]" aria-hidden>
        {DOSHAS.map((d) => {
          const [x, y] = SPOT[d.key];
          const on = d.key === active;
          return (
            <g key={d.key} className="cursor-pointer" onClick={() => setActive(d.key)}>
              <circle cx={x} cy={y} r={78} fill={TONE[d.key].fill} fillOpacity={on ? 0.92 : 0.22} stroke={TONE[d.key].fill} strokeWidth={1.5} style={{ transition: "fill-opacity 500ms ease" }} />
              <text x={x + (d.key === "vata" ? 0 : d.key === "pitta" ? -26 : 26)} y={y + (d.key === "vata" ? -22 : 18)} textAnchor="middle" fontSize="24" fontWeight="600" fill={on && d.key === "kapha" ? "#fffdf7" : "#0f2a1d"} style={{ transition: "fill 500ms ease" }}>
                {d.dev}
              </text>
              <text x={x + (d.key === "vata" ? 0 : d.key === "pitta" ? -26 : 26)} y={y + (d.key === "vata" ? -2 : 38)} textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="2" fill={on && d.key === "kapha" ? "#fffdf7" : "#0f2a1d"} style={{ transition: "fill 500ms ease" }}>
                {d.name.toUpperCase()}
              </text>
            </g>
          );
        })}
        <text x="150" y="162" textAnchor="middle" fontSize="9" fontWeight="700" letterSpacing="1.5" fill="#0f2a1d" fillOpacity="0.7">
          YOU
        </text>
      </svg>

      <div>
        <div role="tablist" aria-label="The three doshas" className="flex flex-wrap gap-2">
          {DOSHAS.map((d, i) => (
            <button
              key={d.key}
              ref={(el) => {
                tabs.current[d.key] = el;
              }}
              type="button"
              role="tab"
              id={`nm-dosha-tab-${d.key}`}
              aria-selected={d.key === active}
              aria-controls={`nm-dosha-${d.key}`}
              tabIndex={d.key === active ? 0 : -1}
              onClick={() => setActive(d.key)}
              onKeyDown={(e) => move(e, i)}
              className={cn(
                "inline-flex min-h-12 items-center gap-2.5 rounded-full px-5 font-semibold transition",
                d.key === active ? "bg-nm-forest text-white shadow-nm" : "bg-nm-paper text-nm-forest ring-1 ring-nm-line hover:ring-nm-moss",
              )}
            >
              <span aria-hidden className="size-2.5 rounded-full" style={{ background: TONE[d.key].fill }} />
              {d.name}
            </button>
          ))}
        </div>
        {DOSHAS.map((d) => (
          <div key={d.key} id={`nm-dosha-${d.key}`} role="tabpanel" aria-labelledby={`nm-dosha-tab-${d.key}`} hidden={d.key !== active} className="nm-in mt-8">
            <p className="flex items-baseline gap-4">
              <span className="font-display text-[44px] font-semibold leading-none text-nm-forest">{d.name}</span>
              <span lang="sa" className={cn("text-[26px]", TONE[d.key].text)}>
                {d.dev}
              </span>
            </p>
            <p className="mt-2 text-[15px] font-semibold uppercase tracking-[0.16em] text-nm-gold-ink">{d.elements}</p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Qualities">
              {d.qualities.map((q) => (
                <li key={q} className={cn("rounded-full px-3.5 py-1.5 text-sm font-semibold", TONE[d.key].chip)}>
                  {q}
                </li>
              ))}
            </ul>
            <dl className="mt-7 grid gap-5 sm:grid-cols-2">
              <div className="rounded-[22px] bg-nm-paper p-5 ring-1 ring-nm-line">
                <dt className="text-[12px] font-bold uppercase tracking-[0.16em] text-nm-moss">Governs</dt>
                <dd className="mt-2 leading-relaxed text-nm-text">{d.governs}</dd>
              </div>
              <div className="rounded-[22px] bg-nm-paper p-5 ring-1 ring-nm-line">
                <dt className="text-[12px] font-bold uppercase tracking-[0.16em] text-nm-moss">When it is out of balance</dt>
                <dd className="mt-2 leading-relaxed text-nm-text">{d.imbalance}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------- Eight-fold wheel */

/** Where the eight examinations sit around the wheel (percent of its size, from the top, clockwise). Hard-coded so the server and the browser agree. */
const RING: [number, number][] = [
  [50, 8],
  [79.7, 20.3],
  [92, 50],
  [79.7, 79.7],
  [50, 92],
  [20.3, 79.7],
  [8, 50],
  [20.3, 20.3],
];

/**
 * Ashtavidha pariksha: the eight examinations around a wheel. The middle
 * shows the one chosen; a gold hand points at it. It steps round on its own
 * while in view, until the visitor picks one. Every examination is listed
 * for screen readers and search engines.
 */
export function Eightfold() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAuto(false);
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(!!e?.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !seen) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % ASHTAVIDHA.length), 3200);
    return () => window.clearTimeout(t);
  }, [active, auto, seen]);

  const pick = (i: number) => {
    setAuto(false);
    setActive(i);
  };
  const cur = ASHTAVIDHA[active]!;

  return (
    <div>
      <ul className="sr-only">
        {ASHTAVIDHA.map((x) => (
          <li key={x.name}>{`${x.name} (${x.english}): ${x.text}`}</li>
        ))}
      </ul>
      <div ref={box} aria-hidden className="relative mx-auto aspect-square w-full max-w-[520px]">
        <span className="absolute inset-[8%] rounded-full border border-dashed border-nm-gold/40" />
        <span className="nm-spin absolute inset-[20%] rounded-full border border-white/10" />
        {/* The hand */}
        <span className="nm-wheel-hand absolute inset-0" style={{ transform: `rotate(${active * 45}deg)` }}>
          <span className="absolute left-1/2 top-[15%] h-[35%] w-px -translate-x-1/2 bg-gradient-to-t from-transparent to-nm-gold" />
        </span>
        {/* The middle */}
        <div className="absolute inset-[24%] flex flex-col items-center justify-center rounded-full bg-nm-forest-2 p-4 text-center shadow-nm-lg ring-1 ring-nm-gold/30">
          <div key={cur.name} className="nm-in">
            <p lang="sa" className="text-[30px] leading-none text-nm-gold-2 sm:text-[40px]">
              {cur.dev}
            </p>
            <p className="mt-2 font-display text-[20px] font-semibold text-white sm:text-[24px]">
              {cur.name} <span className="font-normal italic text-white/60">· {cur.english}</span>
            </p>
            <p className="mx-auto mt-2 max-w-[220px] text-[12.5px] leading-snug text-white/75 sm:text-[14px]">{cur.text}</p>
          </div>
        </div>
        {ASHTAVIDHA.map((x, i) => {
          const [l, t] = RING[i]!;
          const on = i === active;
          return (
            <button
              key={x.name}
              type="button"
              tabIndex={-1}
              onClick={() => pick(i)}
              className={cn(
                "absolute flex size-[17%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full text-center transition duration-500",
                on ? "scale-110 bg-nm-gold text-nm-forest shadow-nm-lg" : "bg-white/[0.07] text-white ring-1 ring-white/15 hover:bg-white/15",
              )}
              style={{ left: `${l}%`, top: `${t}%` }}
            >
              <span className="text-[10px] font-bold tabular-nums opacity-60 sm:text-[11px]">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[11px] font-bold leading-tight sm:text-[13px]">{x.name}</span>
            </button>
          );
        })}
      </div>
      {/* Keyboard and phone: the same choice as a row of buttons */}
      <div className="nm-scroll -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
        {ASHTAVIDHA.map((x, i) => (
          <button
            key={x.name}
            type="button"
            aria-pressed={i === active}
            onClick={() => pick(i)}
            className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition", i === active ? "bg-nm-gold text-nm-forest" : "bg-white/[0.07] text-white/80 ring-1 ring-white/15 hover:text-white")}
          >
            {x.english}
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- Day rhythm */

const START = 5;
const SPAN = 18;
const pos = (h: number) => Math.min(100, Math.max(0, ((h - START) / SPAN) * 100));

/**
 * Dinacharya: the day as a line from 5 am to 11 pm with the six steps of the
 * routine on it. The sun sits at the time it is now in India (worked out
 * after the page loads) and the step it has reached is shown; any step can
 * be picked. All six are listed in full for screen readers.
 */
export function DayRhythm() {
  const [active, setActive] = useState(0);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const parts = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour")?.value ?? 12) + Number(parts.find((p) => p.type === "minute")?.value ?? 0) / 60;
    setNow(h);
    let i = 0;
    DINACHARYA.forEach((s, k) => {
      if (h >= s.hour) i = k;
    });
    setActive(i);
  }, []);
  const cur = DINACHARYA[active]!;
  const night = now !== null && (now < START || now >= 21);

  return (
    <div>
      <ol className="sr-only">
        {DINACHARYA.map((s) => (
          <li key={s.title}>{`${s.time}: ${s.title}. ${s.text}`}</li>
        ))}
      </ol>
      <div aria-hidden className="relative h-28 px-3">
        <span className="absolute inset-x-3 top-12 h-[3px] rounded-full bg-gradient-to-r from-nm-sage-soft via-nm-gold-soft to-nm-forest/30" />
        {now !== null && now >= START && now <= START + SPAN && (
          <span className="nm-sun absolute top-12 -translate-x-1/2 -translate-y-1/2" style={{ left: `calc(12px + (100% - 24px) * ${pos(now) / 100})` }}>
            <span className={cn("flex size-9 items-center justify-center rounded-full shadow-nm", night ? "bg-nm-forest text-nm-gold-2" : "bg-nm-gold text-nm-forest")}>
              <Sun className="size-4" />
            </span>
            <span className="absolute left-1/2 top-[-22px] -translate-x-1/2 text-[10px] font-bold uppercase tracking-[0.16em] text-nm-gold-ink">Now</span>
          </span>
        )}
        {DINACHARYA.map((s, i) => (
          <button
            key={s.title}
            type="button"
            tabIndex={-1}
            onClick={() => setActive(i)}
            className="group absolute top-12 flex -translate-x-1/2 flex-col items-center"
            style={{ left: `calc(12px + (100% - 24px) * ${pos(s.hour) / 100})` }}
          >
            <span className={cn("-mt-[7px] block size-[17px] rounded-full border-[3px] transition", i === active ? "scale-125 border-nm-moss bg-nm-gold" : "border-nm-moss/50 bg-nm-paper group-hover:border-nm-moss")} />
            <span className={cn("mt-3 whitespace-nowrap text-[11px] font-bold tabular-nums sm:block sm:text-[12px]", i === active ? "text-nm-forest" : "hidden text-nm-muted")}>{s.time}</span>
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {DINACHARYA.map((s, i) => (
          <button
            key={s.title}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={cn("rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition", i === active ? "bg-nm-forest text-white" : "bg-nm-paper text-nm-forest ring-1 ring-nm-line hover:ring-nm-moss")}
          >
            {s.title}
          </button>
        ))}
      </div>
      <div key={cur.title} className="nm-in mt-6 rounded-[24px] bg-nm-paper p-6 ring-1 ring-nm-line">
        <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-nm-gold-ink">{cur.time}</p>
        <p className="mt-1 font-display text-[26px] font-semibold text-nm-forest">{cur.title}</p>
        <p className="mt-2 leading-relaxed text-nm-text/85">{cur.text}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Season wheel */

const C = 160;
const RO = 150;
const RI = 96;
/** Unit vectors at -90°, -30°, 30°, 90°, 150°, 210° (segment edges), and at the segment middles. Hard-coded so the server and the browser agree. */
const EDGE: [number, number][] = [
  [0, -1],
  [0.866, -0.5],
  [0.866, 0.5],
  [0, 1],
  [-0.866, 0.5],
  [-0.866, -0.5],
];
const MID: [number, number][] = [
  [0.5, -0.866],
  [1, 0],
  [0.5, 0.866],
  [-0.5, 0.866],
  [-1, 0],
  [-0.5, -0.866],
];
const pt = (u: [number, number], r: number) => `${(C + u[0] * r).toFixed(1)} ${(C + u[1] * r).toFixed(1)}`;
const segment = (k: number) => {
  const a = EDGE[k]!;
  const b = EDGE[(k + 1) % 6]!;
  return `M${pt(a, RO)} A${RO} ${RO} 0 0 1 ${pt(b, RO)} L${pt(b, RI)} A${RI} ${RI} 0 0 0 ${pt(a, RI)} Z`;
};

/**
 * Ritucharya: the six Indian seasons as a ring. The season it is now (in
 * the visitor's browser) is marked "Now" and opens first; any season can be
 * picked from the list beside it. All six are in the page.
 */
export function SeasonWheel() {
  const [now, setNow] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const i = rituIndex(new Date());
    setNow(i);
    setActive(i);
  }, []);
  const cur = RITUS[active]!;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
      <svg viewBox="0 0 320 320" className="mx-auto w-full max-w-[340px]" aria-hidden>
        {RITUS.map((r, k) => {
          const m = MID[k]!;
          const on = k === active;
          return (
            <g key={r.name} className="cursor-pointer" onClick={() => setActive(k)}>
              <path d={segment(k)} fill={on ? "#c9a45c" : k % 2 ? "#e4ecdc" : "#d5e1cb"} stroke="#fffdf7" strokeWidth={3} style={{ transition: "fill 500ms ease" }} />
              <text x={C + m[0] * 123} y={C + m[1] * 123 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f2a1d">
                {r.name}
              </text>
            </g>
          );
        })}
        <circle cx={C} cy={C} r={84} fill="#0f2a1d" />
        <text x={C} y={C - 8} textAnchor="middle" fontSize="30" fill="#ddbd7c" lang="sa">
          {cur.dev}
        </text>
        <text x={C} y={C + 20} textAnchor="middle" fontSize="13" fontWeight="600" fill="#fffdf7">
          {cur.english}
        </text>
        {now === active && (
          <text x={C} y={C + 42} textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="2" fill="#c9a45c">
            NOW
          </text>
        )}
      </svg>
      <div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {RITUS.map((r, k) => (
            <li key={r.name}>
              <button
                type="button"
                aria-pressed={k === active}
                onClick={() => setActive(k)}
                className={cn("relative w-full rounded-[16px] px-3 py-2.5 text-left transition", k === active ? "bg-nm-forest text-white" : "bg-nm-paper text-nm-forest ring-1 ring-nm-line hover:ring-nm-moss")}
              >
                <span className="block text-[14px] font-bold">{r.name}</span>
                <span className={cn("block text-[12px]", k === active ? "text-white/70" : "text-nm-muted")}>{r.english}</span>
                {now === k && <span className="absolute right-2 top-2 rounded-full bg-nm-gold px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-nm-forest">Now</span>}
              </button>
            </li>
          ))}
        </ul>
        <ul className="sr-only">
          {RITUS.map((r) => (
            <li key={r.name}>{`${r.name} (${r.english}, ${r.months}): ${r.advice}`}</li>
          ))}
        </ul>
        <div key={cur.name} aria-hidden className="nm-in mt-5 rounded-[24px] bg-nm-paper p-6 ring-1 ring-nm-line">
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-nm-gold-ink">{cur.months}</p>
          <p className="mt-1 font-display text-[24px] font-semibold text-nm-forest">
            {cur.name} <span className="font-normal italic text-nm-moss">· {cur.english}</span>
          </p>
          <p className="mt-2 leading-relaxed text-nm-text/85">{cur.advice}</p>
        </div>
      </div>
    </div>
  );
}
