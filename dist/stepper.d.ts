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
export declare function Stepper({ label, value, onChange, step, min, max, format, size, className, }: StepperProps): import("react").JSX.Element;
