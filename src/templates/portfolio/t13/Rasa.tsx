"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/cn";
import { DOSHAS, RASAS, RITUS, rituIndex } from "@/templates/shared/ayurveda";

// Petal colours, and where each label sits (hard-coded so the server and the browser draw the same).
const FILL = ["#f0c766", "#e2a82b", "#d9c9a6", "#a94c27", "#44602a", "#8ba75a"];
const INK = ["#232b17", "#232b17", "#232b17", "#ffffff", "#ffffff", "#232b17"];
const LABEL: [number, number][] = [
  [160, 62],
  [244.9, 111],
  [244.9, 209],
  [160, 258],
  [75.1, 209],
  [75.1, 111],
];
const PETAL = "M160 160 C 112 120, 112 46, 160 18 C 208 46, 208 120, 160 160 Z";

/**
 * Shad rasa: the six tastes as petals around a circle. Picking a petal (or
 * its button) shows everyday foods with that taste and how Ayurveda says it
 * moves each dosha. Food information only; a screen-reader list gives all six.
 */
export function SixTastes() {
  const [active, setActive] = useState(0);
  const r = RASAS[active]!;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
      <div className="relative mx-auto w-full max-w-[360px]" aria-hidden>
        <svg viewBox="0 0 320 320" className="w-full">
          {RASAS.map((x, i) => (
            <g key={x.key} transform={`rotate(${i * 60} 160 160)`}>
              <path
                d={PETAL}
                fill={FILL[i]}
                className="cd-petal cursor-pointer"
                style={{ transformOrigin: "160px 160px", transformBox: "view-box", transform: i === active ? "scale(1.06)" : "scale(0.94)", opacity: i === active ? 1 : 0.55 }}
                onClick={() => setActive(i)}
              />
            </g>
          ))}
          {RASAS.map((x, i) => (
            <text key={x.key} x={LABEL[i]![0]} y={LABEL[i]![1]} textAnchor="middle" className="pointer-events-none text-[13px] font-bold" fill={INK[i]} style={{ opacity: i === active ? 1 : 0.75 }}>
              {x.english}
            </text>
          ))}
          <circle cx="160" cy="160" r="50" fill="#fffaf2" stroke="#e5d9c3" />
          <text x="160" y="158" textAnchor="middle" className="text-[24px]" fill="#a94c27" lang="sa">
            {r.dev}
          </text>
          <text x="160" y="180" textAnchor="middle" className="text-[11px] font-bold uppercase tracking-[0.14em]" fill="#44602a">
            {r.name}
          </text>
        </svg>
      </div>

      <div className="min-w-0">
        <div role="tablist" aria-label="The six tastes" className="flex flex-wrap gap-2">
          {RASAS.map((x, i) => (
            <button
              key={x.key}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={cn("min-h-10 rounded-full px-4 text-sm font-bold ring-1 transition", i === active ? "bg-cd-deep text-white ring-cd-deep" : "bg-cd-paper text-cd-deep ring-cd-line hover:ring-cd-olive")}
            >
              {x.english}
            </button>
          ))}
        </div>
        <div key={r.key} role="tabpanel" aria-label={r.english} className="cd-in mt-6 rounded-[28px] bg-cd-paper p-6 ring-1 ring-cd-line sm:p-8">
          <p className="font-display text-[30px] font-semibold text-cd-deep">
            {r.english} <span className="font-normal italic text-cd-olive">· {r.name}</span>
          </p>
          <p className="mt-2 text-[16px] leading-relaxed text-cd-muted">{r.note}</p>
          <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.16em] text-cd-turmeric-ink">Found in</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {r.foods.map((f) => (
              <li key={f} className="rounded-full bg-cd-turmeric-soft px-3.5 py-1.5 text-sm font-semibold text-cd-deep">
                {f}
              </li>
            ))}
          </ul>
          <ul className="mt-5 grid grid-cols-3 gap-2">
            {DOSHAS.map((d) => {
              const up = r.effect[d.key] === "up";
              return (
                <li key={d.key} className={cn("rounded-2xl px-3 py-3 text-center", up ? "bg-cd-clay-soft" : "bg-cd-leaf-soft")}>
                  <span className="block text-[13px] font-bold text-cd-deep">{d.name}</span>
                  <span className={cn("mt-1 inline-flex items-center gap-1 text-[13px] font-semibold", up ? "text-cd-clay" : "text-cd-olive")}>
                    {up ? <ArrowUp aria-hidden className="size-3.5" /> : <ArrowDown aria-hidden className="size-3.5" />}
                    {up ? "Raises" : "Calms"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <ul className="sr-only">
          {RASAS.map((x) => (
            <li key={x.key}>
              {x.english} ({x.name}): {x.foods.join(", ")}. {x.note}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** This season (Ritucharya), worked out after the page loads so the server and the browser agree. */
export function SeasonNow() {
  const [i, setI] = useState<number | null>(null);
  useEffect(() => setI(rituIndex(new Date())), []);
  const r = i === null ? null : RITUS[i]!;
  return (
    <div className="relative overflow-hidden rounded-[28px] bg-cd-deep p-6 text-white sm:p-8">
      <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-cd-turmeric-2">{r ? "This season" : "Ritucharya"}</p>
      {r ? (
        <div className="cd-in">
          <p className="mt-3 flex flex-wrap items-baseline gap-x-3 font-display text-[30px] font-semibold">
            {r.english}
            <span lang="sa" className="font-sans text-[22px] font-normal text-cd-turmeric-2">
              {r.dev}
            </span>
          </p>
          <p className="mt-1 text-[13px] font-semibold text-white/55">
            {r.name} · {r.months}
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-white/80">{r.advice}</p>
        </div>
      ) : (
        <p className="mt-3 text-[16px] leading-relaxed text-white/80">Food and routine change with each of the six Indian seasons.</p>
      )}
      <ol className="mt-6 flex gap-1.5" aria-label="The six seasons">
        {RITUS.map((x, k) => (
          <li key={x.name} title={`${x.name}: ${x.english}`} className={cn("h-1.5 flex-1 rounded-full", k === i ? "bg-cd-turmeric" : "bg-white/15")}>
            <span className="sr-only">
              {x.name} ({x.english}, {x.months}){k === i ? ", now" : ""}: {x.advice}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
