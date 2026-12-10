"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Check, ExternalLink, ImagePlus, Info, Loader2, RotateCcw, Sparkles, Stethoscope } from "lucide-react";
import { cn } from "@/lib/cn";
import { SAMPLE_DESIGNS } from "@/lib/sample-designs";
import { siteDesignByValue } from "@/templates/site-designs";
import { designPhotoSlots, designPhotoSource, type DesignKind, type DesignPhoto, type DesignPhotoSlot } from "@/templates/design-photos";
import type { PhotoGroup } from "@/templates/shared/specialty-photos";

/** Upload one picked photo (compressed first) and return where it is. */
export type DesignPhotoUpload = (file: File) => Promise<{ publicId: string; url: string }>;

/** The chosen design in words, its demo card and sample site. */
export function designInfo(kind: DesignKind, value: string): { name: string; colours?: string; swatches?: readonly string[]; sampleHref: string; cardSrc: string } | undefined {
  if (kind === "doctor") {
    const d = SAMPLE_DESIGNS.find((x) => x.ready && x.key === value);
    return d ? { name: d.name, colours: d.colours, swatches: d.swatches, sampleHref: `/sample/${d.sample}?design=${d.key}`, cardSrc: `/sample/${d.sample}/card/print.png` } : undefined;
  }
  const d = siteDesignByValue(kind, value);
  return d?.sample ? { name: d.name, colours: d.colours, swatches: d.swatches, sampleHref: `/sample/${kind}/${d.sample}`, cardSrc: `/sample/${kind}/${d.sample}/card/print.png` } : undefined;
}

/**
 * Cross-fades between images: a new `src` fades in over the old one once it
 * has loaded, so switching designs never flashes an empty box.
 */
function CrossfadeImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [layers, setLayers] = useState<{ src: string; ready: boolean }[]>([{ src, ready: false }]);
  useEffect(() => {
    setLayers((l) => {
      if (l[l.length - 1]!.src === src) return l;
      // Back to a card still on screen (quick A → B → A): reuse its layer, never a second one with the same key.
      const again = l.find((x) => x.src === src);
      if (again?.ready) return [again];
      return [...l.filter((x) => x.ready && x.src !== src).slice(-1), again ?? { src, ready: false }];
    });
  }, [src]);
  const ready = (s: string) => {
    setLayers((l) => l.map((x) => (x.src === s ? { ...x, ready: true } : x)));
    // Drop the layers underneath once the new one has faded in.
    setTimeout(() => setLayers((l) => (l[l.length - 1]!.src === s ? l.filter((x) => x.src === s) : l)), 600);
  };
  const anyReady = layers.some((l) => l.ready);
  return (
    <div className={cn("relative overflow-hidden", className)}>
      {!anyReady && <div aria-hidden className="mr-shimmer absolute inset-0 bg-[linear-gradient(110deg,var(--mist)_30%,#ffffff_50%,var(--mist)_70%)] bg-[length:250%_100%]" />}
      {layers.map((l, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- a rendered PNG (the design's sample card), not a photo
        <img
          key={l.src}
          src={l.src}
          alt={i === layers.length - 1 ? alt : ""}
          aria-hidden={i === layers.length - 1 ? undefined : true}
          onLoad={() => ready(l.src)}
          className={cn("absolute inset-0 size-full object-contain transition-opacity duration-500 ease-out", l.ready ? "opacity-100" : "opacity-0")}
        />
      ))}
    </div>
  );
}

/** One stock photo of a design: the photo in use (theirs or the design's), with Replace and Use design photo. */
export function DesignPhotoTile({
  slot,
  own,
  onReplace,
  onReset,
  disabled,
}: {
  slot: Pick<DesignPhotoSlot, "key" | "label" | "src" | "alt" | "aspect" | "note">;
  own?: { url: string };
  onReplace: (file: File) => Promise<void>;
  onReset: () => void;
  disabled?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const src = own?.url ?? slot.src;
  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      await onReplace(file);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }
  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface">
      <div className="relative w-full overflow-hidden bg-mist" style={{ aspectRatio: String(Math.max(1, Math.min(slot.aspect, 2))) }}>
        <Image key={src} src={src} alt={slot.alt} fill sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw" className="animate-in fade-in-0 object-cover duration-500" />
        <span
          className={cn(
            "absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold shadow-sm",
            own ? "bg-leaf text-white" : "bg-white/90 text-ink",
          )}
        >
          {own ? <Check className="size-3" strokeWidth={3} aria-hidden /> : null}
          {own ? "Your photo" : "Design photo"}
        </span>
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center bg-ink/45 text-white">
            <Loader2 className="size-6 animate-spin" aria-hidden />
            <span className="sr-only">Uploading</span>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-2.5">
        <div>
          <p className="text-sm font-semibold leading-snug text-ink">{slot.label}</p>
          {slot.note && !own && <p className="mt-0.5 text-xs leading-snug text-body/70">{slot.note}</p>}
        </div>
        {error && (
          <p role="alert" className="text-xs text-clay-text">
            {error}
          </p>
        )}
        <div className="mt-auto flex flex-wrap gap-1.5">
          <button
            type="button"
            disabled={disabled || busy}
            onClick={() => input.current?.click()}
            aria-label={`${own ? "Change" : "Replace"} ${slot.label}`}
            className="inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded-lg border border-lagoon/40 px-2 text-xs font-semibold text-lagoon transition-colors hover:bg-lagoon/5 disabled:opacity-50"
          >
            <ImagePlus className="size-3.5" aria-hidden /> {own ? "Change" : "Replace"}
          </button>
          {own && (
            <button
              type="button"
              disabled={disabled || busy}
              onClick={onReset}
              aria-label={`Use the design photo for ${slot.label}`}
              className="inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded-lg px-2 text-xs font-semibold text-body transition-colors hover:bg-paper disabled:opacity-50"
            >
              <RotateCcw className="size-3.5" aria-hidden /> Design photo
            </button>
          )}
        </div>
        <input ref={input} type="file" accept="image/*" className="hidden" tabIndex={-1} onChange={(e) => void pick(e.target.files?.[0])} />
      </div>
    </div>
  );
}

/** Replace or reset one stored photo (one per design and slot). */
export function setDesignPhoto(list: readonly DesignPhoto[], design: string, slot: string, photo?: { publicId: string; url: string }): DesignPhoto[] {
  const rest = list.filter((p) => !(p.design === design && p.slot === slot));
  return photo ? [...rest, { design, slot, publicId: photo.publicId, url: photo.url }] : rest;
}


interface PhotoProps {
  kind: DesignKind;
  value: string;
  /** Own photos for every design (only `value`'s are shown). */
  photos: readonly DesignPhoto[];
  onPhotosChange: (next: DesignPhoto[]) => void;
  upload: DesignPhotoUpload;
  /** Doctors: the specialty photo set the design starts from; hospitals: their type's (maternity…). */
  group?: PhotoGroup;
  /** Doctors without a matched specialty: how to get specialty photos ("Add your specialty above"). */
  unmatchedHint?: ReactNode;
  disabled?: boolean;
}

/**
 * The chosen design's stock photos, grouped as on the page (top slideshow,
 * bands…), each with Replace / Design photo. Keyed by the photo set, so a
 * new specialty fades its photos in.
 */
export function DesignPhotoGrid({ kind, value, photos, onPhotosChange, upload, group, unmatchedHint, disabled, heading = true }: PhotoProps & { /** Its own "Photos in this design" heading (off where the page has one). */ heading?: boolean }) {
  // Concurrent uploads each add to the latest list, not the one they started with.
  const latest = useRef(photos);
  latest.current = photos;
  const slots = designPhotoSlots(kind, value, group);
  if (!slots.length) return null;
  const source = designPhotoSource(kind, value, group);
  const groups = [...new Set(slots.map((s) => s.group))];
  const ownCount = slots.filter((s) => photos.some((p) => p.design === value && p.slot === s.key)).length;
  const replace = async (slot: string, file: File) => {
    const up = await upload(file);
    onPhotosChange(setDesignPhoto(latest.current, value, slot, up));
  };

  return (
    <div>
      <div className={cn("flex flex-wrap items-baseline gap-2", heading ? "justify-between" : "justify-end")}>
        {heading && <h4 className="font-display text-lg font-semibold text-ink">Photos in this design</h4>}
        <span aria-live="polite" className="text-xs text-body/70">
          {ownCount ? `${ownCount} of ${slots.length} replaced` : "All design photos"}
        </span>
      </div>
      {source && (
        // Keyed by the set: a new specialty fades the line in with the new photos.
        <p
          key={source.label}
          aria-live="polite"
          className={cn("mt-2 flex items-start gap-2 rounded-lg px-3 py-2 text-sm animate-in fade-in-0 duration-500", source.matched ? "bg-leaf/10 text-leaf-text" : "bg-mist text-body")}
        >
          {source.matched ? <Stethoscope className="mt-0.5 size-4 shrink-0" aria-hidden /> : <Info className="mt-0.5 size-4 shrink-0 text-lagoon" aria-hidden />}
          <span>
            {source.matched ? (
              <>
                Photos chosen for {kind === "hospital" ? "your hospital type" : "your specialty"}: <strong>{source.label}</strong>
                {kind === "doctor" ? ". They change with your specialty." : "."}
              </>
            ) : (
              <>General clinic photos. {unmatchedHint ?? "Photos that suit your specialty are shown once it is added."}</>
            )}
          </span>
        </p>
      )}
      <p className="mt-2 text-sm text-body/80">
        These photos come with the design. Keep them, or replace any with your own (your clinic, your team). Photos are resized and compressed for you. No patient photos.
      </p>
      <div key={`${value}-${source?.label ?? ""}`} className="mt-3 space-y-4 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
        {groups.map((g) => (
          <div key={g} className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-body/70">
              {g}
              {g === "Top slideshow" && kind !== "doctor" ? <span className="font-normal normal-case tracking-normal"> · your main photo, if you add one, shows first</span> : null}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {slots
                .filter((s) => s.group === g)
                .map((s) => (
                  <DesignPhotoTile
                    key={s.key}
                    slot={s}
                    own={photos.find((p) => p.design === value && p.slot === s.key)}
                    disabled={disabled}
                    onReplace={(file) => replace(s.key, file)}
                    onReset={() => onPhotosChange(setDesignPhoto(latest.current, value, s.key))}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A glance at the design's photos (read-only): a strip of thumbnails that follows the specialty, with a link to change them. */
export function DesignPhotoStrip({ kind, value, photos, group, onEdit }: { kind: DesignKind; value: string; photos: readonly DesignPhoto[]; group?: PhotoGroup; onEdit?: () => void }) {
  const slots = designPhotoSlots(kind, value, group);
  if (!slots.length) return null;
  const source = designPhotoSource(kind, value, group);
  const ownCount = slots.filter((s) => photos.some((p) => p.design === value && p.slot === s.key)).length;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-display text-lg font-semibold text-ink">Photos in this design</h4>
        <span className="text-xs text-body/70">{ownCount ? `${ownCount} of ${slots.length} replaced` : `${slots.length} photos`}</span>
      </div>
      {source && (
        <p key={source.label} aria-live="polite" className={cn("mt-1 text-sm animate-in fade-in-0 duration-500", source.matched ? "text-leaf-text" : "text-body/75")}>
          {source.matched ? (
            <>
              Chosen for {kind === "hospital" ? "your hospital type" : "your specialty"}: <strong>{source.label}</strong>
            </>
          ) : (
            "General clinic photos until your specialty is chosen."
          )}
        </p>
      )}
      <ul key={`${value}-${source?.label ?? ""}`} className="mt-3 grid grid-cols-4 gap-2 animate-in fade-in-0 duration-500 sm:grid-cols-6">
        {slots.slice(0, 12).map((s, i) => {
          const own = photos.find((p) => p.design === value && p.slot === s.key);
          return (
            <li key={s.key} className="relative aspect-square overflow-hidden rounded-lg bg-mist ring-1 ring-ink/5 animate-in fade-in-0 zoom-in-95 duration-500" style={{ animationDelay: `${i * 40}ms`, animationFillMode: "both" }}>
              <Image src={own?.url ?? s.src} alt="" fill sizes="80px" className="object-cover" />
              {own && <span aria-label="Your photo" className="absolute right-1 top-1 size-2.5 rounded-full bg-leaf ring-2 ring-white" />}
            </li>
          );
        })}
      </ul>
      {onEdit && (
        <button type="button" onClick={onEdit} className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-lagoon hover:bg-lagoon/5">
          <ImagePlus className="size-4" aria-hidden /> Keep or replace them in the Photos step
        </button>
      )}
    </div>
  );
}

/**
 * Everything about the chosen design, shown right under the design picker in
 * every form (Get started, the team's editor, the owner's dashboard): its
 * visiting card (cross-fades when the design changes), its stock photos with
 * Keep / Replace, and any design options (`children`). Switching designs
 * slides the new design's panel in; photos chosen for a design stay with it.
 * Get started's first step shows the photos as a strip (`photosView="strip"`):
 * they are kept or replaced on its Photos step.
 */
export function ChosenDesignPanel({
  before,
  children,
  photosView = "edit",
  onEditPhotos,
  ...photo
}: PhotoProps & {
  /** Shown above the photos (Get started asks the specialty here, so the photos can follow it). */
  before?: ReactNode;
  children?: ReactNode;
  photosView?: "edit" | "strip";
  /** With the strip: opens the step where photos are changed. */
  onEditPhotos?: () => void;
}) {
  const { kind, value } = photo;
  const info = designInfo(kind, value);
  if (!info) {
    return children ? <div className="space-y-4">{children}</div> : null;
  }
  const hasPhotos = designPhotoSlots(kind, value, photo.group).length > 0;

  return (
    <section aria-label={`Your design: ${info.name}`} className="overflow-hidden rounded-2xl border border-lagoon/25 bg-gradient-to-b from-lagoon/[0.06] to-transparent">
      <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        {/* Card: outside the keyed part, so it cross-fades instead of remounting. */}
        <div className="min-w-0 space-y-3">
          <div key={`head-${value}`} className="animate-in fade-in-0 slide-in-from-left-2 duration-500">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-lagoon">
              <Sparkles className="size-3.5" aria-hidden /> Your design
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-ink">{info.name}</p>
            {info.swatches && (
              <div className="mt-2 flex items-center gap-2">
                <span className="flex -space-x-1.5">
                  {info.swatches.map((c) => (
                    <span key={c} aria-hidden className="size-5 rounded-full border-2 border-white shadow-sm transition-colors duration-500" style={{ background: c }} />
                  ))}
                </span>
                {info.colours && <span className="text-xs text-body/75">{info.colours}</span>}
              </div>
            )}
          </div>
          {info.cardSrc && (
            <figure className="space-y-1.5">
              <CrossfadeImage src={info.cardSrc} alt={`Sample visiting card in the ${info.name} design`} className="aspect-[1004/650] w-full rounded-xl shadow-soft ring-1 ring-ink/5" />
              <figcaption className="text-xs text-body/70">Your visiting card comes in the same design, with your own details.</figcaption>
            </figure>
          )}
          <a href={info.sampleHref} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-sm font-semibold text-lagoon underline-offset-2 hover:underline">
            Open the sample website <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </div>

        <div key={`photos-${value}`} className="min-w-0 animate-in fade-in-0 slide-in-from-bottom-3 duration-500">
          {before && <div className={cn(hasPhotos && "mb-5 border-b border-line pb-5")}>{before}</div>}
          {photosView === "strip" ? <DesignPhotoStrip kind={kind} value={value} photos={photo.photos} group={photo.group} onEdit={onEditPhotos} /> : <DesignPhotoGrid {...photo} />}
          {children && <div className={cn("space-y-4", (hasPhotos || before) && "mt-5 border-t border-line pt-5")}>{children}</div>}
        </div>
      </div>
    </section>
  );
}
