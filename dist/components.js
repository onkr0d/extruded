import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from "react";
/** Join class names, dropping falsy ones. */
export const cx = (...xs) => xs.filter(Boolean).join(" ");
/** A card standing off the page. */
export function Panel({ flush, className, ...rest }) {
    return _jsx("div", { "data-flush": flush || undefined, className: cx("ex-panel", className), ...rest });
}
/** A recessed container: lists, inputs, tracks. */
export function Well({ deep, className, ...rest }) {
    return _jsx("div", { "data-deep": deep || undefined, className: cx("ex-well", className), ...rest });
}
/** The workhorse: a raised button that sinks when pressed. */
// forwardRef for React 18: without it the ref from useMenu is dropped, and the menu loses its
// focus return on close.
export const Key = forwardRef(function Key({ tone = "default", on, size, className, style, ...rest }, ref) {
    return (_jsx("button", { ref: ref, type: "button", "data-tone": tone, "data-on": on || undefined, "data-square": size !== undefined || undefined, "aria-pressed": on, className: cx("ex-key", className), style: size === undefined ? style : { height: size, width: size, ...style }, ...rest }));
});
/** A link that looks like a Key: navigation, downloads, calls to action. */
export const KeyLink = forwardRef(function KeyLink({ tone = "default", size, className, style, ...rest }, ref) {
    return (_jsx("a", { ref: ref, "data-tone": tone, "data-square": size !== undefined || undefined, className: cx("ex-key", className), style: size === undefined ? style : { height: size, width: size, ...style }, ...rest }));
});
/** The arrow on Select and Listbox. Not part of the public API. */
export const Chevron = () => (_jsx("svg", { viewBox: "0 0 16 16", width: "16", height: "16", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: _jsx("path", { d: "M4 6l4 4 4-4" }) }));
/**
 * A native <select> drawn as a key. Props go to the <select>, except `className` and `style`,
 * which go to the wrapper that sets its width.
 */
export const Select = forwardRef(function Select({ className, style, ...rest }, ref) {
    return (_jsxs("span", { className: cx("ex-select", className), style: style, children: [_jsx("select", { ref: ref, className: "ex-key", ...rest }), _jsx(Chevron, {})] }));
});
/** An on/off switch: a native checkbox, so wrap it in a <label> or give it an aria-label. */
export const Switch = forwardRef(function Switch({ className, ...rest }, ref) {
    return _jsx("input", { ref: ref, type: "checkbox", role: "switch", className: cx("ex-switch", className), ...rest });
});
/** A small raised tag: a muted label, optionally with a value. */
export function Pill({ value, className, children, ...rest }) {
    return (_jsxs("span", { className: cx("ex-pill", className), ...rest, children: [children, value !== undefined && _jsx("b", { children: value })] }));
}
/** A keyboard-shortcut hint drawn as a physical key. */
export function Keycap({ className, ...rest }) {
    return _jsx("kbd", { className: cx("ex-keycap", className), ...rest });
}
/** A recessed track with the active option raised out of it. */
export function Segmented({ options, value, onChange, label, size, className, itemClassName, }) {
    return (_jsx("div", { role: "group", "aria-label": label, className: cx("ex-segmented", className), children: options.map((o) => {
            const opt = typeof o === "object" ? o : { value: o, label: String(o) };
            return (_jsx("button", { type: "button", "aria-pressed": opt.value === value, onClick: () => onChange(opt.value), className: cx("ex-segment", itemClassName), style: size === undefined ? undefined : { minHeight: size }, children: opt.label }, String(opt.value)));
        }) }));
}
/** Console readout: a big lit number over a label. */
export function Stat({ label, value, sub, tone = "accent", className }) {
    return (_jsxs("div", { "data-tone": tone, className: cx("ex-stat", className), children: [_jsx("span", { className: "ex-stat-value", children: value }), _jsx("span", { className: "ex-stat-label", children: label }), sub != null && _jsx("span", { className: "ex-stat-sub", children: sub })] }));
}
