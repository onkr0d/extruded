import type { ReactNode } from "react";
export interface ListboxProps<V extends string | number | boolean> {
    options: readonly (V | {
        value: V;
        label: ReactNode;
        disabled?: boolean;
    })[];
    value: V;
    onChange: (value: V) => void;
    /** Accessible name. Leave it out if the control sits in a <label>. */
    label?: string;
    /** Submits the value under this name with the surrounding form. */
    name?: string;
    disabled?: boolean;
    className?: string;
}
/**
 * A select whose open list is drawn in the material too. `Select` is the native one.
 */
export declare function Listbox<V extends string | number | boolean>({ options, value, onChange, label, name, disabled, className, }: ListboxProps<V>): import("react").JSX.Element;
