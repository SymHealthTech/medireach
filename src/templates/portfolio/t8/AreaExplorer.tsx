"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { concernArea, SKIN_AREA_LABEL, type SkinArea } from "@/templates/shared/skin-concerns";

/**
 * Terra concerns: skin, hair and nails, each with a photo, a short plain
 * explanation, and the doctor's concerns for that area. With concerns in
 * more than one area there is a tab per area; the other panels stay in the
 * page, hidden, so every concern is crawlable.
 */

const ORDER: SkinArea[] = ["skin", "hair", "nails"];

const ABOUT: Record<SkinArea, string> = {
  skin: "The skin has three layers: the thin outer epidermis, the dermis under it with its oil glands, sweat glands and hair roots, and a layer of fat. Rashes, acne and pigment changes start in different layers, which is why they are looked at and treated differently.",
  hair: "Each hair grows from a root in the scalp, in cycles of growing and resting. Hair fall can come from the scalp itself, from a disturbed growth cycle or from health problems elsewhere in the body, so the cause is looked for first.",
  nails: "A nail grows from its root under the cuticle, a few millimetres a month, more slowly on the toes. Changes in colour, thickness or shape can come from infections, skin conditions or injury, and take months to grow out.",
};

const PHOTO: Record<SkinArea, { src: string; alt: string }> = {
  skin: { src: "/templates/specialty/skin/area-skin.jpg", alt: "A smiling woman with her hands framing her face" },
  hair: { src: "/templates/specialty/skin/area-hair.jpg", alt: "A woman in a sari having her long dark hair combed" },
  nails: { src: "/templates/specialty/skin/area-nails.jpg", alt: "A woman smoothing cream over her hands and nails" },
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
        const photo = PHOTO[g.area];
        return (
          <div
            key={g.area}
            id={`${id}-panel-${g.area}`}
            {...(many ? { role: "tabpanel", "aria-labelledby": `${id}-tab-${g.area}` } : {})}
            hidden={active !== g.area}
            className={cn("tr-pop grid items-start gap-8 lg:grid-cols-2 lg:gap-14", many && "mt-8")}
          >
            <div className="relative aspect-[5/4] overflow-hidden rounded-[24px] bg-tr-sand">
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 570px, 92vw" className="object-cover" />
            </div>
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
