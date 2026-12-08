"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { concernArea, SKIN_AREA_LABEL, type SkinArea } from "@/templates/shared/skin-concerns";

/**
 * Terra concerns: skin, hair and nails, each with a labelled line drawing
 * (the layers of the skin, a hair in its root, a fingertip and nail) that
 * draws itself, a short plain explanation, and the doctor's concerns for
 * that area. With concerns in more than one area there is a tab per area;
 * the other panels stay in the page, hidden, so every concern is crawlable.
 */

const ORDER: SkinArea[] = ["skin", "hair", "nails"];

const ABOUT: Record<SkinArea, string> = {
  skin: "The skin has three layers: the thin outer epidermis, the dermis under it with its oil glands, sweat glands and hair roots, and a layer of fat. Rashes, acne and pigment changes start in different layers, which is why they are looked at and treated differently.",
  hair: "Each hair grows from a root in the scalp, in cycles of growing and resting. Hair fall can come from the scalp itself, from a disturbed growth cycle or from health problems elsewhere in the body, so the cause is looked for first.",
  nails: "A nail grows from its root under the cuticle, a few millimetres a month, more slowly on the toes. Changes in colour, thickness or shape can come from infections, skin conditions or injury, and take months to grow out.",
};

const LINE = "stroke-tr-ink";
const SOFT = "stroke-tr-sage";
const WARM = "stroke-tr-clay";

/** A path that draws itself (see .tr-draw in globals.css). */
function P({ d, className, delay = 0, width = 1.6 }: { d: string; className?: string; delay?: number; width?: number }) {
  return (
    <path
      data-line=""
      d={d}
      pathLength={1}
      fill="none"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? LINE}
      style={{ ["--tr-delay" as string]: `${delay}ms` }}
    />
  );
}

/** A labelled point: a pulsing dot, a leader line and the label. */
function Label({ x, y, tx, ty, text, anchor = "start", delay = 0 }: { x: number; y: number; tx: number; ty: number; text: string; anchor?: "start" | "end"; delay?: number }) {
  return (
    <g className="tr-pop" style={{ ["--tr-delay" as string]: `${900 + delay}ms` }}>
      <line x1={x} y1={y} x2={anchor === "start" ? tx - 4 : tx + 4} y2={ty - 4} strokeWidth={1} className="stroke-tr-clay/70" strokeDasharray="2 3" />
      <circle cx={x} cy={y} r={4} className="tr-ping fill-tr-clay" style={{ ["--tr-delay" as string]: `${delay}ms` }} />
      <circle cx={x} cy={y} r={3.6} className="fill-tr-clay stroke-white" strokeWidth={1.5} />
      <text x={tx} y={ty} textAnchor={anchor} className="fill-tr-ink text-[16px] font-semibold sm:text-[13px]" style={{ paintOrder: "stroke", stroke: "#f8f4ee", strokeWidth: 5, strokeLinejoin: "round" }}>
        {text}
      </text>
    </g>
  );
}

function SkinDrawing() {
  return (
    <>
      <P d="M20 72 C70 62 110 80 160 70 S250 62 300 72 S370 80 400 68" width={2} />
      <P d="M20 102 C40 112 55 96 75 108 S110 96 130 108 S165 96 185 108 S220 96 240 108 S275 96 295 108 S330 96 350 108 S385 96 400 104" delay={120} />
      <P d="M20 222 C90 214 150 230 220 220 S340 214 400 224" delay={240} className={SOFT} />
      <P d="M20 72 L20 300 L400 300 L400 68" delay={60} className="stroke-tr-line" />
      {[
        [50, 252, 15],
        [86, 270, 17],
        [124, 248, 14],
        [160, 274, 16],
        [200, 252, 15],
        [238, 276, 15],
        [276, 252, 16],
        [316, 272, 15],
        [356, 250, 16],
        [382, 282, 10],
      ].map(([cx, cy, r], i) => (
        <circle key={i} data-line="" cx={cx} cy={cy} r={r} pathLength={1} fill="none" strokeWidth={1.4} className={SOFT} style={{ ["--tr-delay" as string]: `${300 + i * 60}ms` }} />
      ))}
      {/* A hair in its follicle, with its oil gland */}
      <P d="M244 18 C247 44 250 64 253 196" delay={200} width={2.2} className={WARM} />
      <P d="M238 72 C236 120 240 160 243 192" delay={260} />
      <P d="M266 72 C268 120 264 160 262 192" delay={260} />
      <P d="M243 192 C232 214 274 214 262 192" delay={380} />
      <P d="M266 116 C292 104 302 136 282 142 C272 146 266 136 266 128" delay={460} className={SOFT} />
      {/* A sweat gland and a small blood vessel */}
      <P d="M126 72 L124 150 C114 166 138 170 126 182 C114 194 140 198 126 206" delay={320} className={SOFT} />
      <P d="M30 178 C64 160 92 196 132 176 S190 158 222 180" delay={420} className="stroke-tr-clay/60" />
    </>
  );
}

function HairDrawing() {
  return (
    <>
      <P d="M20 110 C120 100 300 120 400 106" width={2} />
      <P d="M20 132 C120 124 300 142 400 128" delay={100} />
      <P d="M20 300 L400 300" delay={60} className="stroke-tr-line" />
      {/* The hair: shaft, follicle, bulb and papilla */}
      <P d="M198 14 C202 60 203 100 204 262" delay={160} width={2.2} className={WARM} />
      <P d="M214 14 C216 60 216 100 216 262" delay={160} width={2.2} className={WARM} />
      <P d="M186 112 C182 170 186 220 190 252" delay={260} />
      <P d="M234 112 C238 170 234 220 230 252" delay={260} />
      <P d="M190 252 C174 292 246 292 230 252" delay={380} />
      <P d="M200 278 C202 262 218 262 220 278" delay={480} className={SOFT} />
      <P d="M236 150 C272 136 284 176 258 184 C246 188 238 176 238 168" delay={520} className={SOFT} />
      <P d="M238 206 L306 136" delay={600} className={SOFT} width={1.2} />
      {/* Smaller hairs either side */}
      <P d="M70 40 C74 80 78 110 82 196" delay={300} className="stroke-tr-clay/50" />
      <P d="M70 112 C68 150 72 178 76 198 M90 112 C92 150 90 178 88 198 M76 198 C70 212 94 212 88 198" delay={360} className="stroke-tr-ink/40" />
      <P d="M344 44 C342 80 340 110 338 190" delay={300} className="stroke-tr-clay/50" />
      <P d="M330 110 C328 150 330 172 332 192 M350 110 C352 150 348 172 346 192 M332 192 C326 206 352 206 346 192" delay={360} className="stroke-tr-ink/40" />
    </>
  );
}

function NailDrawing() {
  return (
    <>
      {/* A fingertip seen from above */}
      <P d="M120 320 L120 128 C120 36 300 36 300 128 L300 320" width={2} />
      <P d="M146 232 L146 122 C146 64 274 64 274 122 L274 232" delay={140} className={WARM} width={2} />
      <P d="M150 104 C180 90 240 90 270 104" delay={260} className="stroke-tr-clay/60" />
      <P d="M170 232 C176 204 244 204 250 232" delay={360} className={SOFT} />
      <P d="M140 236 C172 252 248 252 280 236" delay={440} />
      <P d="M130 254 C170 274 250 274 290 254" delay={520} className={SOFT} />
      <P d="M150 304 C180 310 240 310 270 304" delay={600} className="stroke-tr-ink/40" />
    </>
  );
}

const DRAWINGS: Record<SkinArea, { Drawing: () => React.JSX.Element; labels: Parameters<typeof Label>[0][]; alt: string }> = {
  skin: {
    Drawing: SkinDrawing,
    alt: "Drawing of the layers of the skin: the epidermis on top, the dermis with a hair root, an oil gland, a sweat gland and a blood vessel, and the fat layer below.",
    labels: [
      { x: 64, y: 88, tx: 30, ty: 44, text: "Epidermis" },
      { x: 84, y: 140, tx: 36, ty: 132, text: "Dermis" },
      { x: 286, y: 128, tx: 304, ty: 126, text: "Oil gland", delay: 200 },
      { x: 253, y: 204, tx: 280, ty: 202, text: "Hair root", delay: 400 },
      { x: 338, y: 238, tx: 396, ty: 316, text: "Fat layer", anchor: "end", delay: 600 },
    ],
  },
  hair: {
    Drawing: HairDrawing,
    alt: "Drawing of a hair growing from the scalp: the shaft above the surface, the root in the scalp with its oil gland, and the bulb where the hair grows.",
    labels: [
      { x: 208, y: 60, tx: 236, ty: 56, text: "Hair shaft" },
      { x: 130, y: 108, tx: 126, ty: 86, text: "Scalp", anchor: "end", delay: 200 },
      { x: 262, y: 170, tx: 290, ty: 196, text: "Oil gland", delay: 300 },
      { x: 188, y: 206, tx: 166, ty: 238, text: "Root", anchor: "end", delay: 400 },
      { x: 210, y: 284, tx: 246, ty: 306, text: "Bulb, where hair grows", delay: 600 },
    ],
  },
  nails: {
    Drawing: NailDrawing,
    alt: "Drawing of a fingertip seen from above: the free edge, the nail plate, the half-moon, the cuticle and the nail fold.",
    labels: [
      { x: 210, y: 96, tx: 310, ty: 82, text: "Free edge" },
      { x: 250, y: 160, tx: 312, ty: 160, text: "Nail plate", delay: 200 },
      { x: 220, y: 220, tx: 312, ty: 214, text: "Half-moon", delay: 300 },
      { x: 164, y: 244, tx: 108, ty: 236, text: "Cuticle", anchor: "end", delay: 400 },
      { x: 184, y: 266, tx: 108, ty: 280, text: "Nail fold", anchor: "end", delay: 600 },
    ],
  },
};

export function AreaExplorer({ conditions }: { conditions: string[] }) {
  const groups = ORDER.map((area) => ({ area, items: conditions.filter((c) => concernArea(c) === area) })).filter((g) => g.items.length > 0);
  const [active, setActive] = useState<SkinArea>(groups[0]?.area ?? "skin");
  const id = useId();
  const many = groups.length > 1;

  return (
    <div>
      {many && (
        <div role="tablist" aria-label="Skin, hair and nails" className="grid grid-cols-3 gap-1 rounded-full border border-tr-line bg-white p-1 sm:inline-grid sm:min-w-[460px]">
          {groups.map((g) => (
            <button
              key={g.area}
              id={`${id}-tab-${g.area}`}
              type="button"
              role="tab"
              aria-selected={active === g.area}
              aria-controls={`${id}-panel-${g.area}`}
              onClick={() => setActive(g.area)}
              className={cn(
                "flex min-h-11 items-center justify-center gap-2 rounded-full px-3 text-[13px] font-semibold transition sm:text-sm",
                active === g.area ? "bg-tr-ink text-white" : "text-tr-muted hover:text-tr-ink",
              )}
            >
              {g.area === "hair" ? "Hair" : SKIN_AREA_LABEL[g.area]}
              <span className={cn("rounded-full px-1.5 text-[11px] tabular-nums", active === g.area ? "bg-white/15" : "bg-tr-sand")}>{g.items.length}</span>
            </button>
          ))}
        </div>
      )}

      {groups.map((g) => {
        const { Drawing, labels, alt } = DRAWINGS[g.area];
        return (
          <div
            key={g.area}
            id={`${id}-panel-${g.area}`}
            {...(many ? { role: "tabpanel", "aria-labelledby": `${id}-tab-${g.area}` } : {})}
            hidden={active !== g.area}
            className={cn("tr-pop grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12", many && "mt-8")}
          >
            <figure className="relative overflow-hidden rounded-[24px] border border-tr-line bg-tr-stone p-3 sm:p-6">
              <svg viewBox="0 0 420 320" role="img" aria-label={alt} className="tr-draw relative block h-auto w-full">
                <Drawing />
                {labels.map((l) => (
                  <Label key={l.text} {...l} />
                ))}
              </svg>
              {/* A lamp's light sweeping down the drawing */}
              <span aria-hidden className="tr-scan pointer-events-none absolute inset-x-0 top-0 h-[10%] bg-gradient-to-b from-transparent via-tr-clay/10 to-transparent" />
              <figcaption className="mt-2 flex items-center gap-2 px-1 text-[11px] font-bold uppercase tracking-[0.2em] text-tr-muted">
                <span aria-hidden className="h-px w-5 bg-tr-muted/60" />
                {g.area === "skin" ? "The skin, in layers" : g.area === "hair" ? "A hair and its root" : "A fingertip, from above"}
              </figcaption>
            </figure>
            <div className="min-w-0">
              <h3 className="text-[26px] font-bold tracking-[-0.02em] text-tr-ink">{SKIN_AREA_LABEL[g.area]}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-tr-muted">{ABOUT[g.area]}</p>
              <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.2em] text-tr-clay">Seen at the clinic</p>
              <ul className="mt-3 grid border-t border-tr-line sm:grid-cols-2 sm:gap-x-6">
                {g.items.map((c, i) => (
                  <li key={c} className="tr-pop flex items-baseline gap-3 border-b border-tr-line py-3" style={{ ["--tr-delay" as string]: `${Math.min(i, 10) * 40}ms` }}>
                    <span className="w-6 shrink-0 text-xs font-bold tabular-nums text-tr-clay">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-semibold text-tr-ink">{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}
