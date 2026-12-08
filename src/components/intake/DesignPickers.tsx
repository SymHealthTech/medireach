"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Check, ExternalLink, Expand, HelpCircle, Hourglass, Monitor, Smartphone, X, type LucideIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { ThemeMiniPreview } from "@/components/public/ThemeMiniPreview";
import { cn } from "@/lib/cn";
import type { IntakeKind } from "@/lib/constants";
import { pickerScreens, type DesignScreens } from "@/lib/design-screens";
import { DESIGN_GROUPS, DESIGN_TYPE_FIELD, DOCTOR_DESIGN_GROUPS, NOT_SURE, type DesignGroup, type FieldDef } from "@/lib/intake/form";
import { designPreviewTheme } from "@/templates/site-designs";
import { BrandLoader } from "@/components/loading/BrandLoader";
import { DOCTOR_CATEGORY_ICONS, THEME_ICONS } from "@/themes/icons";
import type { ThemeIconKey } from "@/themes/specialty";
import { GENERAL_DOCTOR_CATEGORY, doctorCategoryFor, type DoctorCategoryIcon } from "@/templates/doctor-categories";

const tile = (selected: boolean, disabled?: boolean) =>
  cn(
    "relative flex h-full w-full flex-col gap-2 rounded-xl border p-3 text-left transition-[border-color,box-shadow]",
    selected ? "border-lagoon ring-2 ring-lagoon" : "border-line hover:border-lagoon/50",
    disabled ? "cursor-not-allowed opacity-55" : "bg-surface",
  );

function Tick() {
  return (
    <span className="absolute right-2 top-2 z-10 flex size-6 items-center justify-center rounded-full bg-lagoon text-white">
      <Check className="size-4" strokeWidth={3} aria-hidden />
    </span>
  );
}

function NotSureTile({ selected, onSelect, text, className }: { selected: boolean; onSelect: () => void; text: string; className?: string }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onSelect} className={cn(tile(selected), "min-h-40 items-center justify-center text-center", className)}>
      {selected && <Tick />}
      <HelpCircle className="size-6 text-lagoon" aria-hidden />
      <span className="font-semibold text-ink">Not decided</span>
      <span className="text-xs text-body/75">{text}</span>
    </button>
  );
}

/** Doctor portfolio designs don't have a theme; a neutral page mock stands in. */
function DoctorDesignMock({ label }: { label: string }) {
  return (
    <div aria-hidden className="overflow-hidden rounded-lg border border-line bg-white text-[8px] leading-tight">
      <div className="flex items-center gap-1.5 bg-ink px-2 py-2 text-white">
        <span className="size-4 rounded-full bg-white/30" />
        <span className="truncate font-semibold">{label}</span>
      </div>
      <div className="space-y-1 bg-[#E0F2F1] px-2 py-2">
        <div className="h-1.5 w-3/4 rounded-full bg-ink/80" />
        <div className="h-1 w-1/2 rounded-full bg-ink/30" />
        <div className="mt-1 h-2.5 w-10 rounded bg-marigold" />
      </div>
      <div className="grid grid-cols-3 gap-1 p-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-3 rounded bg-[#E0F2F1]" />
        ))}
      </div>
    </div>
  );
}

/** A real screenshot of the design's demo website (computer, with the phone view in front). */
function ScreenThumb({ screens }: { screens: DesignScreens }) {
  return (
    <span aria-hidden className="relative block pb-2 pr-3">
      <span className="block overflow-hidden rounded-lg border border-line bg-white shadow-sm">
        <span className="flex items-center gap-1 border-b border-line bg-[#f3f6f7] px-1.5 py-1">
          <span className="size-1 rounded-full bg-[#ff5f57]" />
          <span className="size-1 rounded-full bg-[#febc2e]" />
          <span className="size-1 rounded-full bg-[#28c840]" />
        </span>
        <span className="relative block aspect-[16/10]">
          <Image src={screens.desktop} alt="" fill sizes="(min-width: 640px) 240px, 45vw" className="object-cover object-top" />
        </span>
      </span>
      <span className="absolute bottom-0 right-0 block w-[22%] overflow-hidden rounded-[6px] border-2 border-ink bg-white shadow-md">
        <span className="relative block aspect-[390/844]">
          <Image src={screens.phone} alt="" fill sizes="80px" className="object-cover object-top" />
        </span>
      </span>
    </span>
  );
}

/** One choice: preview (opens the viewer), name, and View + Select buttons. */
function OptionTile({
  name,
  sub,
  preview,
  selected,
  disabled,
  onView,
  onSelect,
}: {
  name: string;
  sub?: string;
  preview: ReactNode;
  selected: boolean;
  disabled?: boolean;
  onView?: () => void;
  onSelect: () => void;
}) {
  return (
    <div className={tile(selected, disabled)}>
      {selected && <Tick />}
      <button type="button" onClick={onView} disabled={!onView} tabIndex={-1} aria-hidden className="block w-full rounded-lg text-left disabled:cursor-not-allowed">
        {preview}
      </button>
      <span className="text-sm font-semibold text-ink">{name}</span>
      {sub && <span className="-mt-1.5 text-xs text-body/70">{sub}</span>}
      <span className="mt-auto grid grid-cols-2 gap-1.5 pt-1">
        <button
          type="button"
          onClick={onView}
          disabled={!onView}
          aria-label={`View ${name}`}
          className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-lagoon/40 px-2 text-sm font-semibold text-lagoon hover:bg-lagoon/5 disabled:opacity-50"
        >
          <Expand className="size-3.5" aria-hidden /> View
        </button>
        <button
          type="button"
          onClick={onSelect}
          disabled={disabled}
          aria-pressed={selected}
          aria-label={`${selected ? "Selected" : "Select"}: ${name}`}
          className={cn("inline-flex min-h-10 items-center justify-center gap-1 rounded-lg px-2 text-sm font-semibold", selected ? "bg-lagoon text-white" : "bg-ink text-white hover:bg-ink/85")}
        >
          {selected ? (
            <>
              <Check className="size-4" strokeWidth={3} aria-hidden /> Selected
            </>
          ) : (
            "Select"
          )}
        </button>
      </span>
    </div>
  );
}

/** Full-screen preview with a "Choose" button at the bottom. */
function FullScreenViewer({
  open,
  onClose,
  title,
  subtitle,
  tabs,
  children,
  selected,
  chooseLabel,
  onChoose,
  extra,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  tabs?: ReactNode;
  children: ReactNode;
  selected: boolean;
  chooseLabel: string;
  onChoose: () => void;
  extra?: ReactNode;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#062A2A]/95 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col text-white outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
            <div className="min-w-0 flex-1">
              <DialogPrimitive.Title className="truncate font-display text-lg font-semibold sm:text-xl">{title}</DialogPrimitive.Title>
              {subtitle && <p className="truncate text-sm text-white/70">{subtitle}</p>}
            </div>
            {tabs}
            <DialogPrimitive.Close className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20" aria-label="Close">
              <X className="size-5" strokeWidth={2} />
            </DialogPrimitive.Close>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto px-2 pb-2 sm:px-4">{children}</div>

          <div className="border-t border-white/10 bg-black/20 px-4 py-3 sm:px-6">
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-3 sm:justify-between">
              <div className="text-sm text-white/75">{extra}</div>
              <button
                type="button"
                onClick={() => {
                  onChoose();
                  onClose();
                }}
                className={cn(
                  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] px-6 font-semibold text-white transition-colors active:scale-[.98] sm:w-auto",
                  selected ? "bg-lagoon hover:bg-lagoon/90" : "bg-marigold hover:bg-marigold-700",
                )}
              >
                <Check className="size-5" strokeWidth={2.5} aria-hidden /> {selected ? "Selected. Close" : chooseLabel}
              </button>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

const switchTab = (active: boolean) =>
  cn("inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition", active ? "bg-white text-ink shadow-soft" : "text-white/80 hover:text-white");

/** The sample site in the viewer, with the loader until it has loaded (a cold sample page can take a few seconds). */
function SampleFrame({ src, title, className }: { src: string; title: string; className: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={cn("relative h-full w-full overflow-hidden rounded-xl shadow-2xl transition-colors duration-300", loaded ? "bg-white" : "bg-ink-900/90 ring-1 ring-white/10", className)}>
      {!loaded && (
        // On the viewer's dark overlay: a soft teal glow and a light loader, not a white box.
        <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(45%_45%_at_50%_45%,rgb(14_124_123/0.45),transparent_75%)]">
          <BrandLoader tone="light" label="Opening the sample website" />
        </div>
      )}
      <iframe src={src} title={title} onLoad={() => setLoaded(true)} className={cn("size-full transition-opacity duration-300", loaded ? "opacity-100" : "opacity-0")} />
    </div>
  );
}

/** A sample website, full screen, with a Computer / Phone switch. */
function WebsiteViewer({
  design,
  title,
  selected,
  onChoose,
  onClose,
}: {
  design: { value: string; sampleHref: string };
  title: string;
  selected: boolean;
  onChoose: () => void;
  onClose: () => void;
}) {
  const [device, setDevice] = useState<"desktop" | "phone">("desktop");
  return (
    <FullScreenViewer
      open
      onClose={onClose}
      title={title}
      subtitle="Sample website with made-up details. Yours will have your own."
      tabs={
        <div role="tablist" aria-label="Preview size" className="hidden rounded-full bg-white/10 p-1 sm:flex">
          <button type="button" role="tab" aria-selected={device === "desktop"} onClick={() => setDevice("desktop")} className={switchTab(device === "desktop")}>
            <Monitor className="size-4" aria-hidden /> Computer
          </button>
          <button type="button" role="tab" aria-selected={device === "phone"} onClick={() => setDevice("phone")} className={switchTab(device === "phone")}>
            <Smartphone className="size-4" aria-hidden /> Phone
          </button>
        </div>
      }
      selected={selected}
      chooseLabel="Choose this design"
      onChoose={onChoose}
      extra={
        <a href={design.sampleHref} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-white underline-offset-2 hover:underline">
          Open in a new tab <ExternalLink className="size-3.5" aria-hidden />
        </a>
      }
    >
      <SampleFrame key={design.value} src={design.sampleHref} title={`${title} sample website`} className={device === "phone" ? "max-w-[400px]" : "max-w-6xl"} />
    </FullScreenViewer>
  );
}

const text = (v: unknown) => (typeof v === "string" ? v : "");

/**
 * Website design: the doctor's category (general physician / consultant,
 * gynaecologist…) or the clinic / hospital type first (chips), then its
 * designs. Each tile has View (the sample site, full screen) and Select;
 * plus "Not decided". Doctors' `context` carries `specialty` (slug or name)
 * and `systemOfMedicine`, so the picker opens on their category.
 */
export function DesignPicker({
  id,
  field,
  value,
  onChange,
  context = {},
  undecided = true,
  onTypeChange,
}: {
  id: string;
  field: FieldDef;
  value: string;
  /** `type`: the clinic or hospital type (doctors: the category) whose designs were showing when it was picked. */
  onChange: (v: string, type?: string) => void;
  context?: Record<string, unknown>;
  /** Show the "Not decided" tile (the form); off on the product pages. */
  undecided?: boolean;
  /** A type (doctors: category) chip was opened, before any design is picked. */
  onTypeChange?: (type: string) => void;
}) {
  const kind: IntakeKind = field.kind ?? "doctor";
  if (kind === "doctor") {
    return (
      <TypedDesignPicker
        id={id}
        field={field}
        kind="doctor"
        groups={DOCTOR_DESIGN_GROUPS}
        iconOf={(g) => DOCTOR_CATEGORY_ICONS[g.icon as DoctorCategoryIcon]}
        formType={doctorCategoryFor(text(context.specialty), text(context.systemOfMedicine))}
        initialType={text(context.designCategory)}
        value={value}
        onChange={onChange}
        onTypeChange={onTypeChange}
        undecided={undecided}
      />
    );
  }
  return (
    <TypedDesignPicker
      id={id}
      field={field}
      kind={kind}
      groups={DESIGN_GROUPS[kind]}
      iconOf={(g) => THEME_ICONS[g.icon as ThemeIconKey]}
      formType={text(context[DESIGN_TYPE_FIELD[kind]])}
      value={value}
      onChange={onChange}
      onTypeChange={onTypeChange}
      undecided={undecided}
    />
  );
}

/** A design slot that isn't built yet: the same frame as a screenshot, with "Coming soon". */
function ComingSoonPreview() {
  return (
    <span aria-hidden className="relative block pb-2 pr-3">
      <span className="block overflow-hidden rounded-lg border border-dashed border-ink/20 bg-white">
        <span className="flex items-center gap-1 border-b border-line bg-[#f3f6f7] px-1.5 py-1">
          <span className="size-1 rounded-full bg-ink/15" />
          <span className="size-1 rounded-full bg-ink/15" />
          <span className="size-1 rounded-full bg-ink/15" />
        </span>
        <span className="mr-shimmer relative flex aspect-[16/10] items-center justify-center bg-[linear-gradient(110deg,var(--mist)_30%,#ffffff_50%,var(--mist)_70%)] bg-[length:250%_100%]">
          <span className="rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">Coming soon</span>
        </span>
      </span>
    </span>
  );
}

type AnyGroup = DesignGroup<string>;

function TypedDesignPicker({
  id,
  field,
  kind,
  groups,
  iconOf,
  formType,
  initialType,
  value,
  onChange,
  onTypeChange,
  undecided,
}: {
  id: string;
  field: FieldDef;
  kind: IntakeKind;
  groups: readonly AnyGroup[];
  iconOf: (g: AnyGroup) => LucideIcon;
  /** The type chosen in "About" (doctors: the category of their specialty); the picker opens on it. */
  formType: string;
  /** The type they last looked at (a saved form), opened first when it is still a type. */
  initialType?: string;
  value: string;
  onChange: (v: string, type?: string) => void;
  onTypeChange?: (type: string) => void;
  undecided: boolean;
}) {
  const has = (g: AnyGroup) => value !== NOT_SURE && g.designs.some((d) => d.ready && d.value === value);
  const isType = (t: string) => groups.some((g) => g.value === t);
  // Open on their own type, unless the chosen design is only under another type.
  const [active, setActiveState] = useState(() => {
    const own = groups.find((g) => g.value === (initialType && isType(initialType) ? initialType : formType));
    return (own && (value === NOT_SURE || has(own)) ? own : (groups.find(has) ?? own ?? groups[0]!)).value;
  });
  const setActive = (t: string) => {
    setActiveState(t);
    onTypeChange?.(t);
  };
  // Changing the type in "About" (doctors: the specialty) moves the picker to it.
  const [seenType, setSeenType] = useState(formType);
  if (formType !== seenType) {
    setSeenType(formType);
    // Doctors who already chose a design stay on it (a cardiologist on a general design isn't sent to the coming-soon cardiology slots).
    if (isType(formType) && !(kind === "doctor" && groups.some(has))) setActiveState(formType);
  }
  const group = groups.find((g) => g.value === active) ?? groups[0]!;
  const chosenElsewhere = has(group) ? undefined : groups.find(has);
  // A tick on the type's chip, when the chosen design belongs to that type only (some types share a design today).
  const owners = groups.filter(has);
  const tickOn = owners.length === 1 ? owners[0]!.value : undefined;
  const chosen = chosenElsewhere?.designs.find((d) => d.value === value);

  const [viewing, setViewing] = useState<string | null>(null);
  const current = group.designs.find((d) => d.ready && d.value === viewing);

  // Keep the active chip in view in the sideways-scrolling row (phones), without scrolling the page.
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row.current && el && row.current.scrollWidth > row.current.clientWidth) {
      row.current.scrollLeft = el.offsetLeft - row.current.clientWidth / 2 + el.offsetWidth / 2;
    }
  }, [active]);

  const typeWord = kind === "clinic" ? "clinic" : "hospital";
  const doctor = kind === "doctor";
  // Doctors: a category whose designs aren't built yet points to the general designs meanwhile.
  const general = doctor ? groups.find((g) => g.value === GENERAL_DOCTOR_CATEGORY) : undefined;
  const soon = doctor && general && group.value !== general.value && !group.designs.some((d) => d.ready);
  return (
    <>
      <div id={id} role="group" aria-label={field.label} className="space-y-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-body/70">{doctor ? "1. Design category" : `1. Type of ${typeWord}`}</p>
          <div ref={row} role="group" aria-label={doctor ? "Design category" : `Type of ${typeWord}`} className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible">
            {groups.map((g) => {
              const Icon = iconOf(g);
              const on = g.value === group.value;
              return (
                <button
                  key={g.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(g.value)}
                  className={cn(
                    "inline-flex min-h-10 shrink-0 snap-start items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors",
                    on ? "border-lagoon bg-lagoon text-white" : "border-line bg-surface text-body hover:border-lagoon/50 hover:text-ink",
                  )}
                >
                  <Icon className="size-4" strokeWidth={2} aria-hidden />
                  {g.label}
                  {g.value === tickOn && !on && (
                    <>
                      <Check className="size-3.5 text-lagoon" strokeWidth={3} aria-hidden />
                      <span className="sr-only">(your design)</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
          {!doctor && !isType(formType) && formType && <p className="text-xs text-body/70">Your {typeWord} type isn&apos;t listed. Pick the closest one, or choose “Not decided”.</p>}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-body/70">2. Designs for {group.label}</p>
          {soon && general && (
            <p className="flex flex-wrap items-start gap-x-2 gap-y-1 rounded-lg bg-marigold/10 px-3 py-2 text-sm text-ink">
              <Hourglass className="mt-0.5 size-4 shrink-0 text-marigold-700" aria-hidden />
              <span className="min-w-0 flex-1">
                {group.label} designs are coming soon. Until then, any {general.label} design works for you: it shows your own specialty, photos that suit it and your details.
              </span>
              <button type="button" onClick={() => setActive(general.value)} className="font-semibold text-lagoon underline underline-offset-2">
                Show {general.label} designs
              </button>
            </p>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {group.designs.map((d) => (
              <OptionTile
                key={d.value}
                name={d.label}
                sub={d.ready ? d.sub : "Coming soon"}
                preview={(() => {
                  if (!d.ready) return <ComingSoonPreview />;
                  const shots = pickerScreens(kind, d.value);
                  if (shots) return <ScreenThumb screens={shots} />;
                  return kind === "doctor" ? <DoctorDesignMock label={d.sub ?? d.label} /> : <ThemeMiniPreview theme={designPreviewTheme(d.value, kind)} />;
                })()}
                selected={d.ready && value === d.value}
                disabled={!d.ready}
                onView={d.ready ? () => setViewing(d.value) : undefined}
                onSelect={() => onChange(d.value, group.value)}
              />
            ))}
            {undecided && (
              <NotSureTile selected={value === NOT_SURE} onSelect={() => onChange(NOT_SURE)} text="Help me choose" className="sm:col-span-3 sm:min-h-0 sm:flex-row sm:py-3" />
            )}
          </div>
          {chosenElsewhere && chosen && (
            <p className="text-sm text-body/80">
              Your choice: <strong className="text-ink">{chosen.sub}</strong> ({chosenElsewhere.label}, {chosen.label}).{" "}
              <button type="button" onClick={() => setActive(chosenElsewhere.value)} className="font-semibold text-lagoon underline underline-offset-2">
                Show it
              </button>
            </p>
          )}
        </div>
      </div>
      {current && (
        <WebsiteViewer
          design={current}
          title={`${group.label}: ${current.label} (${current.sub})`}
          selected={value === current.value}
          onChoose={() => onChange(current.value, group.value)}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
}

/** A few options as large radio cards (label + one line). */
export function ChoiceCards({ id, field, value, onChange }: { id: string; field: FieldDef; value: string; onChange: (v: string) => void }) {
  return (
    <div id={id} role="radiogroup" aria-label={field.label} className="grid gap-3 sm:grid-cols-2">
      {(field.options as readonly { value: string; label: string; description?: string }[] | undefined)?.map((o) => {
        const selected = value === o.value;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={selected} onClick={() => onChange(o.value)} className={cn(tile(selected), "flex-row items-start gap-3 p-4")}>
            <span className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2", selected ? "border-lagoon" : "border-line")}>
              {selected && <span className="size-2.5 rounded-full bg-lagoon" />}
            </span>
            <span>
              <span className="block font-semibold text-ink">{o.label}</span>
              {o.description && <span className="block text-sm text-body/80">{o.description}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
