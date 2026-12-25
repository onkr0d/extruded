import { forwardRef } from "react";
import type {
  AnchorHTMLAttributes, ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode,
  SelectHTMLAttributes,
} from "react";

/** Join class names, dropping falsy ones. */
export const cx = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(" ");

export type Tone = "default" | "muted" | "accent" | "approve" | "reject" | "warn";

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Drop the padding, for panels that frame something edge to edge. */
  flush?: boolean;
}

/** A card standing off the page. */
export function Panel({ flush, className, ...rest }: PanelProps) {
  return <div data-flush={flush || undefined} className={cx("ex-panel", className)} {...rest} />;
}

export interface WellProps extends HTMLAttributes<HTMLDivElement> {
  /** Reads as a hole rather than a tray. */
  deep?: boolean;
}

/** A recessed container: lists, inputs, tracks. */
export function Well({ deep, className, ...rest }: WellProps) {
  return <div data-deep={deep || undefined} className={cx("ex-well", className)} {...rest} />;
}

export interface KeyProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Tints the label and adds a matching inner ring. */
  tone?: Tone;
  /** Pins it in the pressed state. Pass a boolean for toggles; it also sets aria-pressed. */
  on?: boolean;
  /** Edge in px. Makes a fixed, centred square for icons. */
  size?: number;
}

/** The workhorse: a raised button that sinks when pressed. */
// forwardRef for React 18: without it the ref from useMenu is dropped, and the menu loses its
// focus return on close.
export const Key = forwardRef<HTMLButtonElement, KeyProps>(function Key(
  { tone = "default", on, size, className, style, ...rest }, ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      data-tone={tone}
      data-on={on || undefined}
      data-square={size !== undefined || undefined}
      aria-pressed={on}
      className={cx("ex-key", className)}
      style={size === undefined ? style : { height: size, width: size, ...style }}
      {...rest}
    />
  );
});

export interface KeyLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  tone?: Tone;
  /** Edge in px. Makes a fixed, centred square for icons. */
  size?: number;
}

/** A link that looks like a Key: navigation, downloads, calls to action. */
export const KeyLink = forwardRef<HTMLAnchorElement, KeyLinkProps>(function KeyLink(
  { tone = "default", size, className, style, ...rest }, ref,
) {
  return (
    <a
      ref={ref}
      data-tone={tone}
      data-square={size !== undefined || undefined}
      className={cx("ex-key", className)}
      style={size === undefined ? style : { height: size, width: size, ...style }}
      {...rest}
    />
  );
});

/** The arrow on Select and Listbox. Not part of the public API. */
export const Chevron = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor"
       strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 6l4 4 4-4" />
  </svg>
);

export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "multiple" | "size">;

/**
 * A native <select> drawn as a key. Props go to the <select>, except `className` and `style`,
 * which go to the wrapper that sets its width.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, style, ...rest }, ref,
) {
  return (
    <span className={cx("ex-select", className)} style={style}>
      <select ref={ref} className="ex-key" {...rest} />
      <Chevron />
    </span>
  );
});

export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role" | "size">;

/** An on/off switch: a native checkbox, so wrap it in a <label> or give it an aria-label. */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { className, ...rest }, ref,
) {
  return <input ref={ref} type="checkbox" role="switch" className={cx("ex-switch", className)} {...rest} />;
});

export interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  /** Optional figure after the label, set in mono. */
  value?: ReactNode;
}

/** A small raised tag: a muted label, optionally with a value. */
export function Pill({ value, className, children, ...rest }: PillProps) {
  return (
    <span className={cx("ex-pill", className)} {...rest}>
      {children}
      {value !== undefined && <b>{value}</b>}
    </span>
  );
}

/** A keyboard-shortcut hint drawn as a physical key. */
export function Keycap({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <kbd className={cx("ex-keycap", className)} {...rest} />;
}

export interface SegmentedProps<V extends string | number | boolean> {
  options: readonly (V | { value: V; label: ReactNode })[];
  value: V;
  onChange: (value: V) => void;
  /** Accessible name for the group. */
  label?: string;
  /** Minimum height of each option in px. Use 44 where a thumb has to hit them. */
  size?: number;
  className?: string;
  itemClassName?: string;
}

/** A recessed track with the active option raised out of it. */
export function Segmented<V extends string | number | boolean>({
  options, value, onChange, label, size, className, itemClassName,
}: SegmentedProps<V>) {
  return (
    <div role="group" aria-label={label} className={cx("ex-segmented", className)}>
      {options.map((o) => {
        const opt = typeof o === "object" ? o : { value: o, label: String(o) };
        return (
          <button
            key={String(opt.value)}
            type="button"
            aria-pressed={opt.value === value}
            onClick={() => onChange(opt.value)}
            className={cx("ex-segment", itemClassName)}
            style={size === undefined ? undefined : { minHeight: size }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export interface StatProps {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
  tone?: "accent" | "approve" | "reject";
  className?: string;
}

/** Console readout: a big lit number over a label. */
export function Stat({ label, value, sub, tone = "accent", className }: StatProps) {
  return (
    <div data-tone={tone} className={cx("ex-stat", className)}>
      <span className="ex-stat-value">{value}</span>
      <span className="ex-stat-label">{label}</span>
      {sub != null && <span className="ex-stat-sub">{sub}</span>}
    </div>
  );
}
