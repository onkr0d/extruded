import type { AnchorHTMLAttributes, ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
/** Join class names, dropping falsy ones. */
export declare const cx: (...xs: (string | false | null | undefined)[]) => string;
export type Tone = "default" | "muted" | "accent" | "approve" | "reject" | "warn";
export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
    /** Drop the padding, for panels that frame something edge to edge. */
    flush?: boolean;
}
/** A card standing off the page. */
export declare function Panel({ flush, className, ...rest }: PanelProps): import("react").JSX.Element;
export interface WellProps extends HTMLAttributes<HTMLDivElement> {
    /** Reads as a hole rather than a tray. */
    deep?: boolean;
}
/** A recessed container: lists, inputs, tracks. */
export declare function Well({ deep, className, ...rest }: WellProps): import("react").JSX.Element;
export interface KeyProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    /** Tints the label and adds a matching inner ring. */
    tone?: Tone;
    /** Pins it in the pressed state. Pass a boolean for toggles; it also sets aria-pressed. */
    on?: boolean;
    /** Edge in px. Makes a fixed, centred square for icons. */
    size?: number;
}
/** The workhorse: a raised button that sinks when pressed. */
export declare const Key: import("react").ForwardRefExoticComponent<KeyProps & import("react").RefAttributes<HTMLButtonElement>>;
export interface KeyLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    tone?: Tone;
    /** Edge in px. Makes a fixed, centred square for icons. */
    size?: number;
}
/** A link that looks like a Key: navigation, downloads, calls to action. */
export declare const KeyLink: import("react").ForwardRefExoticComponent<KeyLinkProps & import("react").RefAttributes<HTMLAnchorElement>>;
/** The arrow on Select and Listbox. Not part of the public API. */
export declare const Chevron: () => import("react").JSX.Element;
export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "multiple" | "size">;
/**
 * A native <select> drawn as a key. Props go to the <select>, except `className` and `style`,
 * which go to the wrapper that sets its width.
 */
export declare const Select: import("react").ForwardRefExoticComponent<SelectProps & import("react").RefAttributes<HTMLSelectElement>>;
export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role" | "size">;
/** An on/off switch: a native checkbox, so wrap it in a <label> or give it an aria-label. */
export declare const Switch: import("react").ForwardRefExoticComponent<SwitchProps & import("react").RefAttributes<HTMLInputElement>>;
export interface PillProps extends HTMLAttributes<HTMLSpanElement> {
    /** Optional figure after the label, set in mono. */
    value?: ReactNode;
}
/** A small raised tag: a muted label, optionally with a value. */
export declare function Pill({ value, className, children, ...rest }: PillProps): import("react").JSX.Element;
/** A keyboard-shortcut hint drawn as a physical key. */
export declare function Keycap({ className, ...rest }: HTMLAttributes<HTMLElement>): import("react").JSX.Element;
export interface SegmentedProps<V extends string | number | boolean> {
    options: readonly (V | {
        value: V;
        label: ReactNode;
    })[];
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
export declare function Segmented<V extends string | number | boolean>({ options, value, onChange, label, size, className, itemClassName, }: SegmentedProps<V>): import("react").JSX.Element;
export interface StatProps {
    label: ReactNode;
    value: ReactNode;
    sub?: ReactNode;
    tone?: "accent" | "approve" | "reject";
    className?: string;
}
/** Console readout: a big lit number over a label. */
export declare function Stat({ label, value, sub, tone, className }: StatProps): import("react").JSX.Element;
