"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { ADULT_TEETH, CHILD_TEETH, toothName, type Tooth, type ToothKind } from "@/templates/shared/dental";

const INFO: Record<ToothKind, { name: string; what: string; adult?: string; child?: string; watch: string[] }> = {
  incisor: {
    name: "Incisors",
    what: "The flat, thin teeth at the front. They bite into food and cut it, and help shape sounds like “f” and “th” when you speak.",
    adult: "6 to 8 years",
    child: "6 to 12 months",
    watch: ["Chips and cracks from falls or biting hard things", "Gaps and crowding", "Stains and worn edges"],
  },
  canine: {
    name: "Canines",
    what: "The pointed teeth at the corners of the mouth, with the longest roots of all. They grip and tear food and guide the jaw when it moves sideways.",
    adult: "9 to 12 years",
    child: "16 to 23 months",
    watch: ["Wear from grinding", "A canine that stays under the gum", "Gum pulling back from the root"],
  },
  premolar: {
    name: "Premolars",
    what: "Two on each side, top and bottom, between the canines and the molars. They crush and tear food. Children have none: the milk molars hold their place.",
    adult: "10 to 12 years",
    watch: ["Decay between the teeth", "Cracks around large fillings", "Sometimes taken out to make room for braces"],
  },
  molar: {
    name: "Molars",
    what: "The broad back teeth. Their grooved tops grind food, and food sticks in the grooves easily, so decay often starts here.",
    adult: "First molars at about 6 years, second molars at about 12",
    watch: ["Decay in the grooves", "Root canal treatment and crowns", "Cracks from grinding"],
  },
  wisdom: {
    name: "Wisdom teeth",
    what: "The third molars, last at the very back. Many people have fewer than four, and they often lack the room to come in straight.",
    adult: "17 to 25 years, if at all",
    watch: ["Swollen, painful gum over a tooth that is partly through", "Food trapped behind them", "Removal when they cause trouble"],
  },
  "milk-molar": {
    name: "Milk molars",
    what: "The back milk teeth. They chew until about 10 to 12 years, then fall out to make way for the premolars.",
    child: "13 to 33 months",
    watch: ["Decay in the grooves and between the teeth", "Losing one early, which lets other teeth drift", "Fillings and crowns made for milk teeth"],
  },
};

const KINDS = { adult: ["incisor", "canine", "premolar", "molar", "wisdom"], child: ["incisor", "canine", "milk-molar"] } as const;

function ToothShape({ t, on, hover, onPick, onHover }: { t: Tooth; on: boolean; hover: boolean; onPick: () => void; onHover: (h: boolean) => void }) {
  const [fdi, kind, x, y, r, w, d] = t;
  const round = kind === "incisor" ? 0.42 : kind === "canine" ? 0.5 : 0.3;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`} onClick={onPick} onMouseEnter={() => onHover(true)} onMouseLeave={() => onHover(false)} className="cursor-pointer">
      <rect
        x={-w / 2}
        y={-d / 2}
        width={w}
        height={d}
        rx={Math.min(w, d) * round}
        className="zs-tooth"
        data-on={on}
        fill={on ? "#c8f04a" : "#ffffff"}
        stroke={hover ? "#3d6912" : on ? "#111511" : "#b7bfac"}
        strokeWidth={hover ? 2.4 : 1.4}
        style={{ ["--zs-delay" as string]: `${(fdi % 10) * 35}ms` }}
      />
      {(kind === "molar" || kind === "wisdom" || kind === "milk-molar") && (
        <path d={`M ${-w / 4} 0 H ${w / 4} M 0 ${-d / 4} V ${d / 4}`} stroke={on ? "#111511" : "#cfd5c5"} strokeWidth={1.2} strokeLinecap="round" pointerEvents="none" />
      )}
      {kind === "premolar" && <path d={`M ${-w / 4} 0 H ${w / 4}`} stroke={on ? "#111511" : "#cfd5c5"} strokeWidth={1.2} strokeLinecap="round" pointerEvents="none" />}
    </g>
  );
}

/**
 * The teeth seen from above, upper and lower, for adults (32) or children
 * (20 milk teeth). Pick a kind of tooth (or tap any tooth) to light up all of
 * that kind and read what they do, when they come in and what to watch for.
 * The buttons are the keyboard path; the teeth are a picture you can also
 * tap.
 */
export function SmileMap() {
  const [set, setSet] = useState<"adult" | "child">("adult");
  const [kind, setKind] = useState<ToothKind>("molar");
  const [hover, setHover] = useState<number | null>(null);
  const teeth = set === "adult" ? ADULT_TEETH : CHILD_TEETH;
  const kinds = KINDS[set] as readonly ToothKind[];
  const active = kinds.includes(kind) ? kind : kinds[0]!;
  const info = INFO[active];
  const count = teeth.filter((t) => t[1] === active).length;
  const when = set === "adult" ? info.adult : info.child;

  const switchSet = (s: "adult" | "child") => {
    setSet(s);
    setHover(null);
    if (s === "child" && !KINDS.child.includes(kind as never)) setKind(kind === "premolar" || kind === "molar" || kind === "wisdom" ? "milk-molar" : kind);
    if (s === "adult" && kind === "milk-molar") setKind("molar");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
      <div className="relative overflow-hidden rounded-[28px] bg-white p-5 ring-1 ring-zs-line sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Adult or milk teeth" className="inline-flex rounded-full bg-zs-chalk p-1 ring-1 ring-zs-line">
            {(["adult", "child"] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={set === s}
                onClick={() => switchSet(s)}
                className={cn("min-h-10 rounded-full px-4 text-sm font-bold transition", set === s ? "bg-zs-ink text-zs-lime" : "text-zs-muted hover:text-zs-ink")}
              >
                {s === "adult" ? "Adult · 32" : "Child · 20"}
              </button>
            ))}
          </div>
          <p className="text-xs font-semibold text-zs-muted">Seen from above</p>
        </div>
        <svg viewBox="0 0 400 480" role="img" aria-label={`Chart of ${teeth.length} ${set === "adult" ? "adult" : "milk"} teeth with the ${info.name.toLowerCase()} lit up`} className="mx-auto mt-2 block w-full max-w-[420px]">
          <ellipse cx="200" cy="240" rx="86" ry="54" fill="#f6f7f2" />
          <text x="200" y="226" textAnchor="middle" className="fill-zs-muted text-[12px] font-bold uppercase tracking-[0.14em]">
            Upper
          </text>
          <text x="200" y="262" textAnchor="middle" className="fill-zs-muted text-[12px] font-bold uppercase tracking-[0.14em]">
            Lower
          </text>
          <line x1="150" x2="250" y1="241" y2="241" stroke="#dde2d3" strokeDasharray="3 4" />
          <text x="14" y="244" className="fill-zs-muted text-[11px] font-semibold">
            Your right
          </text>
          <text x="386" y="244" textAnchor="end" className="fill-zs-muted text-[11px] font-semibold">
            Your left
          </text>
          {teeth.map((t) => (
            <ToothShape key={`${set}-${t[0]}`} t={t} on={t[1] === active} hover={hover === t[0]} onPick={() => setKind(t[1])} onHover={(h) => setHover(h ? t[0] : null)} />
          ))}
        </svg>
        <p aria-hidden className="mt-1 min-h-6 text-center text-sm font-semibold text-zs-ink">
          {hover ? (
            <>
              <span className="mr-2 rounded-full bg-zs-ink px-2 py-0.5 text-xs tabular-nums text-zs-lime">{hover}</span>
              {toothName(hover)}
            </>
          ) : (
            <span className="font-normal text-zs-muted">Tap a tooth to see its kind</span>
          )}
        </p>
      </div>

      <div className="min-w-0">
        <div role="group" aria-label="Kinds of teeth" className="flex flex-wrap gap-2">
          {kinds.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={active === k}
              onClick={() => setKind(k)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition",
                active === k ? "bg-zs-lime text-zs-ink" : "bg-white text-zs-ink ring-1 ring-zs-line hover:ring-zs-ink/40",
              )}
            >
              {INFO[k].name}
              <span className={cn("rounded-full px-1.5 text-[11px] tabular-nums", active === k ? "bg-zs-ink text-zs-lime" : "bg-zs-chalk text-zs-muted")}>{teeth.filter((t) => t[1] === k).length}</span>
            </button>
          ))}
        </div>
        <div key={`${set}-${active}`} aria-live="polite" className="zs-pop mt-6 rounded-[28px] bg-zs-ink p-6 text-white sm:p-8">
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-zs-lime">
            {count} {set === "adult" ? "adult" : "milk"} {count === 1 ? "tooth" : "teeth"}
          </p>
          <h3 className="mt-2 text-[30px]/[1.1] font-extrabold tracking-[-0.03em]">{info.name}</h3>
          <p className="mt-4 text-[17px] leading-relaxed text-white/75">{info.what}</p>
          {when && (
            <p className="mt-5 flex flex-wrap items-baseline gap-x-3 border-t border-white/10 pt-5">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">Come in at</span>
              <span className="font-semibold">{when}</span>
            </p>
          )}
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">What to watch for</p>
          <ul className="mt-3 space-y-2">
            {info.watch.map((w) => (
              <li key={w} className="flex gap-3 text-[15px] leading-snug text-white/85">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-zs-lime" />
                {w}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
