"use client";

import { useId, useState } from "react";
import { PhoneCall, Siren } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPhone } from "@/lib/phone";
import { FIRST_AID } from "@/templates/shared/dental";

/**
 * "If it happens tonight": dental first aid. Pick what happened; the card
 * says what to do now and when to call the clinic or go to a hospital. Every
 * card is in the page (hidden ones too). Sits on the deep-blue band.
 */
export function FirstAid({ phone }: { phone?: string }) {
  const [active, setActive] = useState(FIRST_AID[0]!.key);
  const id = useId();
  const n = FIRST_AID.length;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)] lg:gap-10">
      <div role="tablist" aria-label="What happened" className="grid grid-cols-1 content-start gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {FIRST_AID.map((f, k) => {
          const on = f.key === active;
          return (
            <button
              key={f.key}
              id={`${id}-tab-${f.key}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`${id}-panel-${f.key}`}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(f.key)}
              onKeyDown={(e) => {
                const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"];
                if (!keys.includes(e.key)) return;
                e.preventDefault();
                const next = FIRST_AID[(k + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : n - 1)) % n]!;
                setActive(next.key);
                document.getElementById(`${id}-tab-${next.key}`)?.focus();
              }}
              className={cn(
                "flex min-h-[64px] items-center gap-3 rounded-[20px] px-4 py-3 text-left transition",
                on ? "bg-cr-coral text-cr-deep" : "bg-white/[0.07] text-white hover:bg-white/[0.12]",
              )}
            >
              <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold tabular-nums", on ? "bg-cr-deep text-white" : "bg-white/10 text-white/80")}>{k + 1}</span>
              <span className="flex-1 font-semibold leading-snug">{f.title}</span>
              {f.urgent && <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]", on ? "bg-cr-deep/15 text-cr-deep" : "bg-cr-coral/20 text-cr-coral")}>Urgent</span>}
            </button>
          );
        })}
      </div>

      <div>
        {FIRST_AID.map((f) => (
          <article
            key={f.key}
            id={`${id}-panel-${f.key}`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${f.key}`}
            hidden={f.key !== active}
            className="cr-in overflow-hidden rounded-[32px] bg-cr-shell text-cr-text"
          >
            <div className="p-6 sm:p-9">
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-cr-coral-ink">Do this now</p>
              <h3 className="mt-3 font-display text-[28px]/[1.15] font-medium text-cr-deep sm:text-[34px]/[1.1]">{f.title}</h3>
              <ol className="mt-6 space-y-3">
                {f.now.map((s, k) => (
                  <li key={s} className="cr-in flex gap-4 rounded-2xl bg-white px-4 py-3.5 ring-1 ring-cr-line" style={{ ["--cr-delay" as string]: `${80 + k * 70}ms` }}>
                    <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-cr-sky text-[13px] font-bold text-cr-deep">
                      {k + 1}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className={cn("flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:px-9", f.urgent ? "bg-cr-coral-soft" : "bg-cr-sky")}>
              <p className="flex gap-3 leading-relaxed text-cr-deep">
                {f.urgent ? <Siren aria-hidden className="mt-0.5 size-5 shrink-0 text-cr-coral-ink" /> : <PhoneCall aria-hidden className="mt-0.5 size-5 shrink-0 text-cr-sea" />}
                <span className="font-semibold">{f.call}</span>
              </p>
              {phone && (
                <a href={`tel:+${phone}`} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-cr-deep px-5 text-sm font-bold text-white transition hover:bg-cr-deep-2">
                  <PhoneCall aria-hidden className="size-4" /> {formatPhone(phone)}
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
