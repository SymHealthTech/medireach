import { MapPin } from "lucide-react";
import { LogoWordmark } from "@/components/brand/Logo";
import { CARD_SPOTLIGHT, MULTI_DOCTOR } from "@/content/marketing";
import { cardProps } from "@/lib/cards/render";
import { cn } from "@/lib/cn";
import { QrBlock } from "@/templates/card/parts";
import { resolveCardTemplate } from "@/templates/card-registry";
import { CARD_SIZE, type PublicDoctor } from "@/templates/types";
import { FitBox } from "./FitBox";

/** Server-rendered homepage pieces (no client JavaScript of their own). */

// ---------------------------------------------------------------------------
// Visiting card faces
// ---------------------------------------------------------------------------

/** QR scan line over the Classic print card's QR (left panel). Decorative. */
function ScanLine({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute overflow-hidden", className)}>
      <span className="mr-scan absolute inset-0">
        <span className="block h-[3px] rounded-full bg-marigold shadow-[0_0_10px_2px_rgba(242,153,74,.7)]" />
      </span>
    </span>
  );
}

/** Front: the doctor's real Classic print card (same template as the PDF), with the scan line. */
export function CardFront({ doctor, className, fallbackScale = 0.24 }: { doctor: PublicDoctor; className?: string; fallbackScale?: number }) {
  const Card = resolveCardTemplate(doctor.portfolioTemplateId);
  const { width, height } = CARD_SIZE.print;
  return (
    <div className={cn("relative", className)}>
      {/* FitBox (not CardFrame) so the card is visible before hydration. */}
      <FitBox width={width} height={height} fallbackScale={fallbackScale} className="rounded-xl shadow-[0_18px_40px_-10px_rgba(10,63,63,.35)]">
        <Card {...cardProps(doctor, "print", "html")} />
      </FitBox>
      {/* The QR sits in the left ink panel of the Classic card (1004 × 650 design). */}
      <ScanLine className="left-[8.6%] top-[52%] h-[28%] w-[15.5%]" />
    </div>
  );
}

/** Back: brand side with a large QR. Designed at the print card's 1004 × 650 and scaled. */
export function CardBack({ doctor }: { doctor: PublicDoctor }) {
  const { width, height } = CARD_SIZE.print;
  const qr = cardProps(doctor, "print", "html").qr;
  return (
    <div className="overflow-hidden rounded-xl shadow-[0_18px_40px_-10px_rgba(10,63,63,.35)]">
      <FitBox width={width} height={height} fallbackScale={0.4}>
        <div className="mr-ink-bg flex items-center justify-between gap-10 px-[70px] text-paper" style={{ width, height }}>
          <div className="min-w-0 max-w-[480px] space-y-6">
            <LogoWordmark tone="light" className="origin-left scale-[1.6]" />
            <p className="pt-10 font-display text-[54px] font-semibold leading-[1.05]">{doctor.fullName}</p>
            <p className="text-[30px] text-paper/75">{CARD_SPOTLIGHT.back.sub}</p>
          </div>
          <div className="relative flex flex-col items-center gap-5">
            <div className="relative rounded-[28px] bg-white p-4">
              <QrBlock qr={qr} px={300} radius={20} />
              <ScanLine className="inset-4" />
            </div>
            <p className="text-[28px] font-semibold text-marigold">{CARD_SPOTLIGHT.back.scan}</p>
          </div>
        </div>
      </FitBox>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Multi-doctor diagram (§4.11)
// ---------------------------------------------------------------------------

export function MultiDoctorDiagram({ centre = MULTI_DOCTOR.clinic }: { centre?: string }) {
  return (
    <div aria-hidden className="mx-auto w-full max-w-[480px]">
      <div className="mx-auto w-fit rounded-2xl bg-ink px-5 py-4 text-center text-paper shadow-lift">
        <MapPin className="mx-auto size-5 text-marigold" strokeWidth={2} />
        <p className="mt-1 font-display text-lg font-semibold">{centre}</p>
      </div>
      <svg viewBox="0 0 300 70" className="h-16 w-full" preserveAspectRatio="none">
        {[50, 150, 250].map((x) => (
          <path key={x} d={`M150 0 C150 35, ${x} 35, ${x} 70`} fill="none" className="stroke-ink/40" strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="grid grid-cols-3 gap-3">
        {MULTI_DOCTOR.doctors.map((d) => (
          <div key={d} className="rounded-xl bg-surface p-3 text-center shadow-soft">
            <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-sage font-display font-semibold text-ink">
              {d.replace(/^Dr\.\s*/, "")[0]}
            </span>
            <p className="mt-2 truncate text-sm font-semibold text-ink">{d}</p>
            <p className="text-[11px] text-muted-foreground">{MULTI_DOCTOR.doctorRole}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
