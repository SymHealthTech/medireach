"use client";

import { useRef, useState } from "react";
import { DndContext, PointerSensor, TouchSensor, KeyboardSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { isDetailedPhoto, PHOTO_DESCRIPTION_MAX, PHOTO_DETAILS_HELP } from "@/lib/procedures";
import { useUploadSigner } from "@/components/admin/form/upload-signer";
import { uploadImage } from "@/lib/client/upload-image";
import type { DoctorForm } from "@/lib/doctors/form";

type Item = DoctorForm["gallery"][number] & { description?: string };

function SortablePhoto({
  item,
  index,
  onCaption,
  onDescription,
  onRemove,
  disabled,
  error,
  descriptionError,
  details,
}: {
  item: Item;
  index: number;
  onCaption: (c: string) => void;
  onDescription: (d: string) => void;
  onRemove: () => void;
  disabled?: boolean;
  error?: string;
  descriptionError?: string;
  /** Specialty clinics and hospitals: a name and a description ("Treatments and procedures"). */
  details?: boolean;
}) {
  const detailed = details && isDetailedPhoto(item);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.publicId, disabled });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-xl border border-line bg-card p-2 ${isDragging ? "z-10 shadow-soft" : ""}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-sage">
        {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
        <img src={item.url} alt={item.caption || `Photo ${index + 1}`} className="size-full object-cover" />
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder photo ${index + 1}`}
          className="absolute left-1.5 top-1.5 flex size-9 cursor-grab touch-none items-center justify-center rounded-md bg-paper/90 text-ink active:cursor-grabbing"
        >
          <GripVertical className="size-4" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`Remove photo ${index + 1}`}
          className="absolute right-1.5 top-1.5 flex size-9 items-center justify-center rounded-md bg-paper/90 text-clay-text"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
      {details && (
        <label htmlFor={`gallery.${index}.caption`} className="mt-2 block text-xs font-semibold text-ink">
          Name
        </label>
      )}
      <Input
        id={`gallery.${index}.caption`}
        value={item.caption}
        disabled={disabled}
        onChange={(e) => onCaption(e.target.value)}
        placeholder={details ? "e.g. Root canal treatment, ICU" : "Caption (e.g. Clinic reception)"}
        className={details ? "mt-1 h-10" : "mt-2 h-10"}
        aria-invalid={error ? true : undefined}
      />
      {error && <p className="mt-1 text-xs text-clay-text">{error}</p>}
      {details && (
        <>
          <label htmlFor={`gallery.${index}.description`} className="mt-2 block text-xs font-semibold text-ink">
            Description <span className="font-normal text-muted-foreground">(optional, a few lines or paragraphs)</span>
          </label>
          <Textarea
            id={`gallery.${index}.description`}
            value={item.description ?? ""}
            disabled={disabled}
            maxLength={PHOTO_DESCRIPTION_MAX}
            rows={5}
            onChange={(e) => onDescription(e.target.value)}
            placeholder="What it is, how it is done, how long it takes and how it helps"
            className="mt-1 text-sm"
            aria-invalid={descriptionError ? true : undefined}
          />
          {descriptionError && <p className="mt-1 text-xs text-clay-text">{descriptionError}</p>}
          <p className={`mt-1.5 rounded-md px-2 py-1 text-xs font-medium ${detailed ? "bg-leaf/10 text-leaf-text" : "bg-mist text-muted-foreground"}`}>
            {detailed ? "Shown in Treatments and procedures" : "Shown in the gallery"}
          </p>
        </>
      )}
    </li>
  );
}

/**
 * Up to 5 photos (award photos count toward the limit), drag to reorder,
 * captions checked by the compliance scanner. No patient photos.
 */
export function GalleryEditor({
  value,
  onChange,
  maxPhotos,
  disabled,
  errorFor,
  note,
  details,
}: {
  value: Item[];
  onChange: (v: Item[]) => void;
  maxPhotos: number;
  disabled?: boolean;
  errorFor: (path: string) => string | undefined;
  /** Replaces the default (doctor) guidance under the photos. */
  note?: string;
  /** Specialty clinics and hospitals: each photo gets a name and description (lib/procedures.ts). */
  details?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const ctxSign = useUploadSigner();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragEnd(e: DragEndEvent) {
    if (!e.over || e.active.id === e.over.id) return;
    const from = value.findIndex((x) => x.publicId === e.active.id);
    const to = value.findIndex((x) => x.publicId === e.over!.id);
    onChange(arrayMove(value, from, to));
  }

  async function add(files: FileList | null) {
    if (!files?.length) return;
    const room = maxPhotos - value.length;
    if (room <= 0) return toast.error(`At most ${maxPhotos} photos.`);
    setBusy(true);
    const added: Item[] = [];
    try {
      for (const file of Array.from(files).slice(0, room)) {
        const up = await uploadImage(file, "gallery", ctxSign);
        added.push({ publicId: up.publicId, url: up.url, caption: "" });
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      if (added.length) onChange([...value, ...added]);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {details && <p className="rounded-lg bg-mist px-3 py-2 text-sm text-body">{PHOTO_DETAILS_HELP}</p>}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={value.map((x) => x.publicId)} strategy={rectSortingStrategy}>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {value.map((item, i) => (
              <SortablePhoto
                key={item.publicId}
                item={item}
                index={i}
                disabled={disabled}
                error={errorFor(`gallery.${i}.caption`)}
                descriptionError={errorFor(`gallery.${i}.description`)}
                details={details}
                onCaption={(caption) => onChange(value.map((x, j) => (j === i ? { ...x, caption } : x)))}
                onDescription={(description) => onChange(value.map((x, j) => (j === i ? { ...x, description } : x)))}
                onRemove={() => onChange(value.filter((_, j) => j !== i))}
              />
            ))}
            {value.length < maxPhotos && (
              <li>
                <button
                  type="button"
                  disabled={disabled || busy}
                  onClick={() => input.current?.click()}
                  className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line bg-card text-sm text-muted-foreground hover:border-ink/40 hover:text-ink"
                >
                  {busy ? <Loader2 className="size-6 animate-spin" /> : <ImagePlus className="size-6" strokeWidth={1.5} />}
                  Add photos
                </button>
              </li>
            )}
          </ul>
        </SortableContext>
      </DndContext>
      <p className="text-xs text-muted-foreground">
        {value.length} of {maxPhotos} photos
        {note
          ? `. ${note}`
          : " (award photos count toward the 5). Clinic, team, certificates and events only — never patients or before/after pictures."}
      </p>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          void add(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
