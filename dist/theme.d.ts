import type { KeyProps } from "./components.js";
export type Theme = "light" | "dark";
/**
 * The current theme and a toggle. Follows the OS until the user picks one, then remembers it
 * under `storageKey`. Pair it with the inline boot script in the README, using the same key,
 * or light-mode users see a dark flash on load.
 */
export declare function useTheme(storageKey?: string): [theme: Theme, toggle: () => void];
export interface ThemeKeyProps extends Omit<KeyProps, "children" | "onClick"> {
    theme: Theme;
    onToggle: () => void;
}
/** Light/dark toggle. Shows the theme you'd switch to. */
export declare function ThemeKey({ theme, onToggle, size, ...rest }: ThemeKeyProps): import("react").JSX.Element;
