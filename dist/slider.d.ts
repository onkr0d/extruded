import type { InputHTMLAttributes } from "react";
export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "min" | "max"> {
    value?: number;
    defaultValue?: number;
    min?: number;
    max?: number;
}
/**
 * A native range input with the part before the knob filled. `min`, `max` and `value` may be
 * NaN, as a video's duration is before it loads: that reads as an empty track.
 */
export declare const Slider: import("react").ForwardRefExoticComponent<SliderProps & import("react").RefAttributes<HTMLInputElement>>;
