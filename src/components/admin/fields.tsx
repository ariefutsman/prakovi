"use client";

import { useId } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { cn } from "@/lib/cn";

const ACCENTS = [
  { value: "MAGENTA", label: "Magenta", swatch: "bg-prakovi-magenta" },
  { value: "CYAN", label: "Cyan", swatch: "bg-prakovi-cyan" },
  { value: "GOLD", label: "Emas", swatch: "bg-prakovi-gold" },
] as const;

/** Pilihan warna aksen (radio dengan contoh warna). */
export function AccentField({ registration, label = "Warna aksen" }: { registration: UseFormRegisterReturn; label?: string }) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-semibold text-prakovi-navy">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {ACCENTS.map((a) => (
          <label
            key={a.value}
            className="flex cursor-pointer items-center gap-2 rounded-btn border border-border-subtle px-3 py-2 text-sm has-checked:border-prakovi-navy has-checked:ring-1 has-checked:ring-prakovi-navy has-focus-visible:outline-2 has-focus-visible:outline-prakovi-navy"
          >
            <input type="radio" value={a.value} className="sr-only" {...registration} />
            <span aria-hidden className={cn("size-4 rounded-full", a.swatch)} />
            {a.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Status tayang: Draf / Tayang. */
export function StatusField({ registration, hint }: { registration: UseFormRegisterReturn; hint?: string }) {
  const options = [
    { value: "DRAFT", label: "Draf", desc: "Tidak tampil di situs" },
    { value: "PUBLISHED", label: "Tayang", desc: "Tampil di situs" },
  ];
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-semibold text-prakovi-navy">Status</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex cursor-pointer flex-col rounded-btn border border-border-subtle px-3 py-2 text-sm has-checked:border-prakovi-navy has-checked:ring-1 has-checked:ring-prakovi-navy has-focus-visible:outline-2 has-focus-visible:outline-prakovi-navy"
          >
            <input type="radio" value={o.value} className="sr-only" {...registration} />
            <span className="font-semibold text-prakovi-navy">{o.label}</span>
            <span className="text-xs text-text-muted">{o.desc}</span>
          </label>
        ))}
      </div>
      {hint && <p className="text-sm text-text-muted">{hint}</p>}
    </fieldset>
  );
}

/** Checkbox dengan label. */
export function CheckboxField({ registration, label, hint }: { registration: UseFormRegisterReturn; label: string; hint?: string }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input id={id} type="checkbox" className="mt-1 size-4 accent-prakovi-navy" {...registration} />
      <div>
        <label htmlFor={id} className="text-sm font-semibold text-prakovi-navy">
          {label}
        </label>
        {hint && <p className="text-sm text-text-muted">{hint}</p>}
      </div>
    </div>
  );
}
