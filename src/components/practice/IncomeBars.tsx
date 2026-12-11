"use client";

import { useState } from "react";
import Link from "next/link";
import { rupees } from "@/lib/appointments/constants";
import { cn } from "@/lib/cn";

export interface IncomeBar {
  key: string;
  label: string;
  title: string;
  value: number;
  patients: number;
  fees: number;
  balance: number;
  href: string;
}

/**
 * Income per day / month / year: one series in the brand teal, thin bars
 * with rounded tops on a quiet baseline, a hover/tap tooltip with the
 * figures, and every bar a link one level down. The page also offers the
 * same numbers as a table.
 */
export function IncomeBars({ bars }: { bars: IncomeBar[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...bars.map((b) => b.value));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const h = hover !== null ? bars[hover] : null;
  const many = bars.length > 16;

  return (
    <div className="relative mt-5">
      <div className="flex gap-2">
        {/* Axis */}
        <div className="relative h-52 w-12 shrink-0 text-right text-[11px] tabular-nums text-muted-foreground">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(t / top) * 100}%` }}>
              {compact(t)}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          {/* Grid */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-52">
            {ticks.map((t) => (
              <span key={t} className={cn("absolute inset-x-0 border-t", t === 0 ? "border-line" : "border-dashed border-line/60")} style={{ bottom: `${(t / top) * 100}%` }} />
            ))}
          </div>
          <div className="relative flex h-52 items-end gap-[2px]" onMouseLeave={() => setHover(null)}>
            {bars.map((b, i) => (
              <Link
                key={b.key}
                href={b.href}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`${b.title}: income ${rupees(b.value)}, ${b.patients} patients`}
                className="group relative flex h-full min-w-0 flex-1 items-end justify-center"
              >
                <span
                  className={cn("block w-full max-w-7 rounded-t-[4px] transition-colors", b.value ? (hover === i ? "bg-lagoon-700 dark:bg-mint" : "bg-lagoon") : "bg-transparent")}
                  style={{ height: b.value ? `${Math.max(1.5, (b.value / top) * 100)}%` : 0 }}
                />
              </Link>
            ))}
          </div>
          <div className="mt-1.5 flex gap-[2px] text-[11px] text-muted-foreground">
            {bars.map((b, i) => (
              <span key={b.key} className="min-w-0 flex-1 truncate text-center">
                {many && i % 5 !== 0 && i !== bars.length - 1 ? "" : b.label}
              </span>
            ))}
          </div>
          {h && hover !== null && (
            <div
              role="status"
              className="pointer-events-none absolute -top-2 z-10 w-48 -translate-x-1/2 -translate-y-full rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-lift"
              style={{ left: `clamp(96px, ${((hover + 0.5) / bars.length) * 100}%, calc(100% - 96px))` }}
            >
              <p className="font-semibold text-ink">{h.title}</p>
              <p className="mt-1 flex justify-between text-body">
                <span>Income</span>
                <span className="font-semibold tabular-nums">{rupees(h.value)}</span>
              </p>
              <p className="flex justify-between text-muted-foreground">
                <span>Patients</span>
                <span className="tabular-nums">{h.patients}</span>
              </p>
              <p className="flex justify-between text-muted-foreground">
                <span>Fees</span>
                <span className="tabular-nums">{rupees(h.fees)}</span>
              </p>
              {h.balance > 0 && (
                <p className="flex justify-between text-clay-text">
                  <span>Balance</span>
                  <span className="tabular-nums">{rupees(h.balance)}</span>
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function niceStep(max: number): number {
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}

function compact(n: number): string {
  if (n >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(n % 1_00_00_000 ? 1 : 0)}Cr`;
  if (n >= 1_00_000) return `₹${(n / 1_00_000).toFixed(n % 1_00_000 ? 1 : 0)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(n % 1000 ? 1 : 0)}k`;
  return `₹${n}`;
}
