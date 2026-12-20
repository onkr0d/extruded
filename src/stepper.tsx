"use client";

import { useRef, useState } from "react";
import { cx, Key } from "./components.js";

export interface StepperProps {
  /** Shown beside the control and used to name its parts for screen readers. */
  label: string;
  /** An integer. */
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  /** How the value reads at rest, e.g. `(n) => `${n}s``. Editing always shows the bare number. */
  format?: (value: number) => string;
  /** Edge of the − and + keys in px. Use 44 where a thumb has to hit them. */
  size?: number;
  className?: string;
}

/** Compact −/+ stepper whose value can also be typed. */
export function Stepper({
  label, value, onChange, step = 1, min = -Infinity, max = Infinity,
  format = String, size = 34, className,
}: StepperProps) {
  // Non-null only while the field is being edited.
  const [draft, setDraft] = useState<string | null>(null);
  // Escape cancels through a ref: setDraft is async, so the blur it triggers would still see
  // the typed draft and save it.
  const cancelled = useRef(false);

  const set = (n: number) => {
    const next = Math.min(max, Math.max(min, n));
    if (next !== value) onChange(next);
  };

  const commit = () => {
    const n = parseInt(draft ?? "", 10);
    // Empty or a lone "-" reverts: a half-typed field is not an edit.
    if (!cancelled.current && Number.isFinite(n)) set(n);
    cancelled.current = false;
    setDraft(null);
  };

  return (
    // The controls are grouped so `className` can push the label away from them
    // (`w-full justify-between`) without spreading the keys apart.
    <div role="group" aria-label={label} className={cx("ex-stepper", className)}>
      <span className="ex-stepper-label">{label}</span>
      <div className="ex-stepper-controls">
        <Key size={size} aria-label={`decrease ${label}`} disabled={value <= min}
             onClick={() => set(value - step)}>−</Key>
        {/* The numeric keypad on phones has no minus key, so going negative there is what
            the − key is for. */}
        <input
          type="text" inputMode="numeric" aria-label={label} className="ex-stepper-input"
          value={draft ?? format(value)}
          onFocus={() => setDraft(String(value))}
          onChange={(e) => { if (/^-?\d*$/.test(e.target.value)) setDraft(e.target.value); }}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            else if (e.key === "Escape") { cancelled.current = true; e.currentTarget.blur(); }
          }}
        />
        <Key size={size} aria-label={`increase ${label}`} disabled={value >= max}
             onClick={() => set(value + step)}>+</Key>
      </div>
    </div>
  );
}
