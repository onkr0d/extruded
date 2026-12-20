"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { Key } from "./components.js";
import type { KeyProps } from "./components.js";

export type Theme = "light" | "dark";

const isTheme = (t: unknown): t is Theme => t === "light" || t === "dark";
const osTheme = (): Theme => (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
const apply = (t: Theme) => document.documentElement.setAttribute("data-theme", t);

function stored(key: string): Theme | null {
  try {
    const t = localStorage.getItem(key);
    return isTheme(t) ? t : null;
  } catch {
    return null;   // storage denied: the theme still works, it just isn't remembered
  }
}

// `data-theme` on <html> is the state, so every useTheme() on the page agrees.
function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
const read = (): Theme =>
  document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";

/**
 * The current theme and a toggle. Follows the OS until the user picks one, then remembers it
 * under `storageKey`. Pair it with the inline boot script in the README, using the same key,
 * or light-mode users see a dark flash on load.
 */
export function useTheme(storageKey = "theme"): [theme: Theme, toggle: () => void] {
  const theme = useSyncExternalStore(subscribe, read, () => "dark" as const);

  useEffect(() => {
    if (!isTheme(document.documentElement.getAttribute("data-theme"))) {
      apply(stored(storageKey) ?? osTheme());
    }
    const mq = matchMedia("(prefers-color-scheme: light)");
    const sync = () => { if (!stored(storageKey)) apply(osTheme()); };
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [storageKey]);

  const toggle = useCallback(() => {
    const next = read() === "light" ? "dark" : "light";
    try { localStorage.setItem(storageKey, next); } catch { /* see stored() */ }
    apply(next);
  }, [storageKey]);

  return [theme, toggle];
}

export interface ThemeKeyProps extends Omit<KeyProps, "children" | "onClick"> {
  theme: Theme;
  onToggle: () => void;
}

/** Light/dark toggle. Shows the theme you'd switch to. */
export function ThemeKey({ theme, onToggle, size = 40, ...rest }: ThemeKeyProps) {
  const label = `Switch to ${theme === "dark" ? "light" : "dark"} mode`;
  return (
    <Key tone="muted" size={size} onClick={onToggle} aria-label={label} title={label}
         {...rest}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
        {theme === "dark" ? (
          <>
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"
                  stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.4 8.4 0 1 0 10.2 10.2z" />
        )}
      </svg>
    </Key>
  );
}
