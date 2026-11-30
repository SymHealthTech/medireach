"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface PickerOption {
  value: string;
  label: string;
  sub?: string;
}

/**
 * The hospital designs' dropdown (Find a doctor, booking bar): closes as soon
 * as an option is picked, or on a click outside, Escape or Tab. Its list
 * floats over what is below. Keyboard: arrows move, Enter picks. Coloured by
 * the Bright Care variables each design's theme class re-colours
 * (`.pc-theme`, `.gc-theme`).
 */
export function Picker({
  label,
  value,
  options,
  onChange,
  className,
  buttonClassName,
  dark,
}: {
  label: string;
  value: string;
  options: PickerOption[];
  onChange: (v: string) => void;
  className?: string;
  buttonClassName?: string;
  /** Label colour for dark backgrounds. */
  dark?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0]!;

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const choose = (v: string) => {
    onChange(v);
    setOpen(false);
    button.current?.focus();
  };
  const show = () => {
    setActive(
      Math.max(
        0,
        options.findIndex((o) => o.value === value),
      ),
    );
    setOpen(true);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" || e.key === "Tab") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return show();
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length);
    }
    if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      choose(options[active]!.value);
    }
  };

  return (
    <div ref={root} className={cn("relative", className)} onKeyDown={onKey}>
      <span id={`${id}-label`} className={cn("text-xs font-bold uppercase tracking-[0.12em]", dark ? "text-white/70" : "text-bc-muted")}>
        {label}
      </span>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? setOpen(false) : show())}
        className={cn(
          "mt-1 flex h-11 w-full items-center gap-2 rounded-lg border bg-bc-ice pl-3.5 pr-3 text-left font-semibold text-bc-navy outline-none transition",
          open ? "border-bc-blue ring-2 ring-bc-blue/20" : "border-bc-line hover:border-bc-blue/50 focus-visible:border-bc-blue focus-visible:ring-2 focus-visible:ring-bc-blue/20",
          buttonClassName,
        )}
      >
        <span id={`${id}-value`} className="min-w-0 flex-1 truncate">
          {current.label}
          {current.sub && <span className="font-normal text-bc-muted"> · {current.sub}</span>}
        </span>
        <ChevronDown aria-hidden className={cn("size-5 shrink-0 text-bc-muted transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-labelledby={`${id}-label`}
          className="absolute inset-x-0 top-full z-50 mt-1.5 max-h-64 min-w-56 overflow-y-auto rounded-xl bg-white py-1.5 text-bc-text shadow-bc-lg ring-1 ring-bc-line"
        >
          {options.map((o, i) => (
            <li
              key={o.value || "all"}
              role="option"
              aria-selected={o.value === value}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(o.value)}
              className={cn("flex cursor-pointer items-center gap-2 px-3.5 py-2.5 text-sm", i === active && "bg-bc-sky/70", o.value === value ? "font-bold text-bc-navy" : "text-bc-text")}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate">{o.label}</span>
                {o.sub && <span className="block truncate text-xs font-normal text-bc-muted">{o.sub}</span>}
              </span>
              {o.value === value && <Check aria-hidden className="size-4 shrink-0 text-bc-coral-2" strokeWidth={2.6} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
