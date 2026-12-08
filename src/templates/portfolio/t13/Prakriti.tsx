"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { DOSHAS, PRAKRITI_QUESTIONS, type DoshaKey } from "@/templates/shared/ayurveda";

const KEYS: DoshaKey[] = ["vata", "pitta", "kapha"];
const BAR: Record<DoshaKey, string> = { vata: "bg-cd-leaf", pitta: "bg-cd-clay", kapha: "bg-cd-olive" };
const DOT: Record<DoshaKey, string> = { vata: "bg-cd-leaf", pitta: "bg-cd-clay", kapha: "bg-cd-olive" };

/**
 * A short prakriti self-check: eight questions, one at a time, each with an
 * answer for every dosha (in a fixed order, not labelled, so the answers are
 * read rather than picked by dosha). At the end, how the answers split across
 * the three, with a reminder that it is a general guide and the physician
 * assesses prakriti properly at the consultation. Nothing is saved or sent.
 */
export function PrakritiCheck() {
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => PRAKRITI_QUESTIONS.map(() => undefined));
  const [step, setStep] = useState(0);
  const total = PRAKRITI_QUESTIONS.length;
  const done = step >= total;
  const q = PRAKRITI_QUESTIONS[Math.min(step, total - 1)]!;
  const answered = answers.filter((a) => a !== undefined).length;

  const pick = (i: number) => {
    setAnswers((a) => a.map((v, k) => (k === step ? i : v)));
    window.setTimeout(() => setStep((s) => Math.min(s + 1, total)), 260);
  };
  const counts = KEYS.map((_, k) => answers.filter((a) => a === k).length);
  const top = Math.max(...counts);
  const leading = KEYS.filter((_, k) => counts[k] === top && top > 0);

  return (
    <div className="overflow-hidden rounded-[32px] bg-cd-paper shadow-cd-lg ring-1 ring-cd-line">
      <div className="flex items-center justify-between gap-4 border-b border-cd-line px-6 py-4 sm:px-8">
        <p className="whitespace-nowrap text-[12px] font-bold uppercase tracking-[0.14em] text-cd-olive sm:text-[13px] sm:tracking-[0.16em]">{done ? "Your answers" : `Question ${step + 1} of ${total}`}</p>
        <ol className="flex shrink-0 gap-1" aria-hidden>
          {PRAKRITI_QUESTIONS.map((x, i) => (
            <li key={x.q} className={cn("h-1.5 w-2.5 rounded-full transition sm:w-6", answers[i] !== undefined ? "bg-cd-turmeric" : i === step ? "bg-cd-olive/40" : "bg-cd-line")} />
          ))}
        </ol>
      </div>

      {!done ? (
        <div key={step} className="cd-in p-6 sm:p-8">
          <fieldset>
            <legend className="font-display text-[28px]/[1.15] font-semibold text-cd-deep sm:text-[32px]">{q.q}</legend>
            <div className="mt-6 grid gap-2.5">
              {q.options.map((o, i) => (
                <label
                  key={o}
                  className={cn(
                    "flex min-h-[56px] cursor-pointer items-center gap-4 rounded-2xl px-4 py-3 text-[16px] font-semibold ring-1 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cd-olive",
                    answers[step] === i ? "bg-cd-leaf-soft text-cd-deep ring-cd-olive" : "bg-white text-cd-text ring-cd-line hover:ring-cd-leaf",
                  )}
                >
                  <input type="radio" name={`prakriti-${step}`} className="sr-only" checked={answers[step] === i} onChange={() => pick(i)} />
                  <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center rounded-full ring-2", answers[step] === i ? "bg-cd-olive ring-cd-olive" : "ring-cd-line")}>
                    {answers[step] === i && <span className="size-2 rounded-full bg-white" />}
                  </span>
                  {o}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="mt-4 text-[13px] text-cd-muted">A general guide only, not a diagnosis. Nothing you pick is saved or sent.</p>
          <div className="mt-5 flex items-center justify-between gap-3">
            <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-cd-olive transition hover:bg-cd-leaf-soft disabled:opacity-40">
              <ArrowLeft aria-hidden className="size-4" /> Back
            </button>
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(s + 1, total))}
              disabled={answers[step] === undefined}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cd-deep px-5 text-sm font-bold text-white transition hover:bg-cd-olive disabled:opacity-40"
            >
              {step === total - 1 ? "See the result" : "Next"} <ArrowRight aria-hidden className="size-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="cd-in p-6 sm:p-8" aria-live="polite">
          <p className="font-display text-[28px]/[1.15] font-semibold text-cd-deep sm:text-[32px]">
            {leading.length === 1 ? `Mostly ${DOSHAS.find((d) => d.key === leading[0])!.name}` : leading.length ? `${leading.map((k) => DOSHAS.find((d) => d.key === k)!.name).join(" and ")}, evenly` : "No answers yet"}
          </p>
          <p className="mt-2 text-[15px] text-cd-muted">
            {answered} of {total} questions answered.
          </p>
          <ul className="mt-6 space-y-4">
            {KEYS.map((k, i) => {
              const d = DOSHAS.find((x) => x.key === k)!;
              const pct = answered ? Math.round((counts[i]! / answered) * 100) : 0;
              return (
                <li key={k}>
                  <div className="flex items-baseline justify-between gap-3 text-[15px]">
                    <span className="flex items-center gap-2 font-bold text-cd-deep">
                      <span aria-hidden className={cn("size-2.5 rounded-full", DOT[k])} />
                      {d.name} <span className="font-normal text-cd-muted">· {d.elements.toLowerCase()}</span>
                    </span>
                    <span className="font-bold tabular-nums text-cd-deep">{pct}%</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-cd-sand">
                    <div className={cn("cd-bar h-full rounded-full", BAR[k])} style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          {leading.length === 1 && (
            <p className="mt-6 rounded-2xl bg-cd-sand p-4 text-[15px] leading-relaxed text-cd-text/85">
              <strong className="text-cd-deep">{DOSHAS.find((d) => d.key === leading[0])!.name}</strong> governs {DOSHAS.find((d) => d.key === leading[0])!.governs.charAt(0).toLowerCase() + DOSHAS.find((d) => d.key === leading[0])!.governs.slice(1)}
            </p>
          )}
          <p className="mt-4 text-[14px] leading-relaxed text-cd-muted">A general guide only, not a diagnosis. Your prakriti is assessed at the consultation, with the examination and your history.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href="#appointment" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cd-deep px-5 text-sm font-bold text-white transition hover:bg-cd-olive">
              Have it assessed <ArrowRight aria-hidden className="size-4 text-cd-turmeric-2" />
            </a>
            <button
              type="button"
              onClick={() => {
                setAnswers(PRAKRITI_QUESTIONS.map(() => undefined));
                setStep(0);
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-cd-olive ring-1 ring-cd-line transition hover:ring-cd-olive"
            >
              <RotateCcw aria-hidden className="size-4" /> Start again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
