"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { ADULT_TEETH } from "@/templates/shared/dental";

const TOTAL = 120;
const QUARTERS = [
  { q: 1, name: "Upper right" },
  { q: 2, name: "Upper left" },
  { q: 3, name: "Lower left" },
  { q: 4, name: "Lower right" },
];
const R = 86;
/** 2πR, written out so the server and the browser print the same number. */
const C = 540.35;

/**
 * Two minutes, four quarters: press start and brush each quarter of the
 * mouth for 30 seconds while the ring fills and the quarter to brush lights
 * up on the little chart. The quarter's name is announced to screen readers
 * when it changes (not every second).
 */
export function BrushTimer() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setElapsed((e) => Math.min(TOTAL, e + 1)), 1000);
    return () => window.clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (elapsed >= TOTAL) setRunning(false);
  }, [elapsed]);

  const done = elapsed >= TOTAL;
  const step = Math.min(3, Math.floor(elapsed / 30));
  const started = elapsed > 0 || running;
  const left = TOTAL - elapsed;
  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  const status = done ? "Done. Spit out the toothpaste, but don't rinse it all away." : started ? `${QUARTERS[step]!.name}: outsides, insides and chewing tops` : "Press start and begin with the upper right";

  return (
    <div className="grid items-center gap-8 rounded-[32px] bg-zs-ink p-6 text-white sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] sm:p-10">
      <div className="flex flex-col items-center text-center sm:items-start sm:text-left">
        <div className="relative size-[210px]">
          <svg viewBox="0 0 200 200" aria-hidden className="size-full -rotate-90">
            <circle cx="100" cy="100" r={R} fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth="12" />
            <circle
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke="#c8f04a"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - elapsed / TOTAL)}
              className="zs-ring"
            />
            {[0, 1, 2, 3].map((k) => (
              <line key={k} x1="100" y1="6" x2="100" y2="22" stroke="#111511" strokeWidth="3" transform={`rotate(${k * 90} 100 100)`} />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span aria-hidden className="text-[52px] font-extrabold tabular-nums tracking-[-0.04em]">{time}</span>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-zs-lime">{done ? "All done" : started ? `Quarter ${step + 1} of 4` : "Two minutes"}</span>
          </div>
        </div>
        <p aria-live="polite" className="mt-6 min-h-[3.2em] max-w-xs text-[17px] font-semibold leading-snug">
          {status}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {!done && (
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full bg-zs-lime px-6 font-bold text-zs-ink transition hover:bg-zs-lime-2"
            >
              {running ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
              {running ? "Pause" : elapsed > 0 ? "Carry on" : "Start brushing"}
            </button>
          )}
          {started && (
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setElapsed(0);
              }}
              className="inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full bg-white/10 px-5 font-semibold text-white transition hover:bg-white/15"
            >
              <RotateCcw aria-hidden className="size-4" /> Start again
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-[280px]">
        <svg viewBox="0 0 400 480" role="img" aria-label="The four quarters of the mouth" className="w-full">
          <line x1="200" x2="200" y1="30" y2="450" stroke="rgb(255 255 255 / 0.15)" strokeDasharray="4 6" />
          <line x1="20" x2="380" y1="240" y2="240" stroke="rgb(255 255 255 / 0.15)" strokeDasharray="4 6" />
          {ADULT_TEETH.map(([fdi, , x, y, r, w, d]) => {
            const q = Math.floor(fdi / 10);
            const now = started && !done && q === QUARTERS[step]!.q;
            const past = done || (started && QUARTERS.findIndex((x) => x.q === q) < step);
            return (
              <rect
                key={fdi}
                x={-w / 2}
                y={-d / 2}
                width={w}
                height={d}
                rx={Math.min(w, d) * 0.35}
                transform={`translate(${x} ${y}) rotate(${r})`}
                fill={now ? "#c8f04a" : past ? "#5b6e2c" : "rgb(255 255 255 / 0.12)"}
                className={cn(now && "zs-glow")}
              />
            );
          })}
          {QUARTERS.map((qq, k) => {
            const x = k === 0 || k === 3 ? 140 : 260;
            const [jaw, side] = qq.name.split(" ");
            return (
              <text key={qq.q} x={x} y={k < 2 ? 178 : 286} textAnchor="middle" className={cn("text-[24px] font-bold", started && !done && k === step ? "fill-zs-lime" : "fill-white/45")}>
                <tspan x={x}>{jaw}</tspan>
                <tspan x={x} dy={28}>
                  {side}
                </tspan>
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
