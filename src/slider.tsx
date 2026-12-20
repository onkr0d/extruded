"use client";

import { forwardRef, useState } from "react";
import type { CSSProperties, InputHTMLAttributes } from "react";
import { cx } from "./components.js";

export interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "min" | "max"> {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
}

/**
 * A native range input with the part before the knob filled. `min`, `max` and `value` may be
 * NaN, as a video's duration is before it loads: that reads as an empty track.
 */
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { value, defaultValue, min = 0, max = 100, onChange, className, style, ...rest }, ref,
) {
  const lo = Number.isFinite(min) ? min : 0;
  const hi = Number.isFinite(max) ? Math.max(max, lo) : lo;
  const clean = (n: number) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo);

  // Only used while uncontrolled, where nothing else re-renders as the knob moves.
  const [own, setOwn] = useState(defaultValue ?? (lo + hi) / 2);
  const current = clean(value ?? own);
  const fill = hi > lo ? (current - lo) / (hi - lo) : 0;

  return (
    <input
      ref={ref}
      type="range"
      min={lo}
      max={hi}
      {...(value === undefined ? { defaultValue } : { value: current })}
      onChange={(e) => { setOwn(e.currentTarget.valueAsNumber); onChange?.(e); }}
      className={cx("ex-slider", className)}
      style={{ "--fill": fill, ...style } as CSSProperties}
      {...rest}
    />
  );
});
