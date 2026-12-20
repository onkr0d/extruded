"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef, useState } from "react";
import { cx } from "./components.js";
/**
 * A native range input with the part before the knob filled. `min`, `max` and `value` may be
 * NaN, as a video's duration is before it loads: that reads as an empty track.
 */
export const Slider = forwardRef(function Slider({ value, defaultValue, min = 0, max = 100, onChange, className, style, ...rest }, ref) {
    const lo = Number.isFinite(min) ? min : 0;
    const hi = Number.isFinite(max) ? Math.max(max, lo) : lo;
    const clean = (n) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo);
    // Only used while uncontrolled, where nothing else re-renders as the knob moves.
    const [own, setOwn] = useState(defaultValue ?? (lo + hi) / 2);
    const current = clean(value ?? own);
    const fill = hi > lo ? (current - lo) / (hi - lo) : 0;
    return (_jsx("input", { ref: ref, type: "range", min: lo, max: hi, ...(value === undefined ? { defaultValue } : { value: current }), onChange: (e) => { setOwn(e.currentTarget.valueAsNumber); onChange?.(e); }, className: cx("ex-slider", className), style: { "--fill": fill, ...style }, ...rest }));
});
