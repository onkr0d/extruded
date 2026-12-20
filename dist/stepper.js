"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { cx, Key } from "./components.js";
/** Compact −/+ stepper whose value can also be typed. */
export function Stepper({ label, value, onChange, step = 1, min = -Infinity, max = Infinity, format = String, size = 34, className, }) {
    // Non-null only while the field is being edited.
    const [draft, setDraft] = useState(null);
    // Escape cancels through a ref: setDraft is async, so the blur it triggers would still see
    // the typed draft and save it.
    const cancelled = useRef(false);
    const set = (n) => {
        const next = Math.min(max, Math.max(min, n));
        if (next !== value)
            onChange(next);
    };
    const commit = () => {
        const n = parseInt(draft ?? "", 10);
        // Empty or a lone "-" reverts: a half-typed field is not an edit.
        if (!cancelled.current && Number.isFinite(n))
            set(n);
        cancelled.current = false;
        setDraft(null);
    };
    return (_jsxs("div", { role: "group", "aria-label": label, className: cx("ex-stepper", className), children: [_jsx("span", { className: "ex-stepper-label", children: label }), _jsxs("div", { className: "ex-stepper-controls", children: [_jsx(Key, { size: size, "aria-label": `decrease ${label}`, disabled: value <= min, onClick: () => set(value - step), children: "\u2212" }), _jsx("input", { type: "text", inputMode: "numeric", "aria-label": label, className: "ex-stepper-input", value: draft ?? format(value), onFocus: () => setDraft(String(value)), onChange: (e) => { if (/^-?\d*$/.test(e.target.value))
                            setDraft(e.target.value); }, onBlur: commit, onKeyDown: (e) => {
                            if (e.key === "Enter")
                                e.currentTarget.blur();
                            else if (e.key === "Escape") {
                                cancelled.current = true;
                                e.currentTarget.blur();
                            }
                        } }), _jsx(Key, { size: size, "aria-label": `increase ${label}`, disabled: value >= max, onClick: () => set(value + step), children: "+" })] })] }));
}
