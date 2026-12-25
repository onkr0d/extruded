"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode, RefObject } from "react";
import { Chevron, cx } from "./components.js";

export interface ListboxProps<V extends string | number | boolean> {
  options: readonly (V | { value: V; label: ReactNode; disabled?: boolean })[];
  value: V;
  onChange: (value: V) => void;
  /** Accessible name. Leave it out if the control sits in a <label>. */
  label?: string;
  /** Submits the value under this name with the surrounding form. */
  name?: string;
  disabled?: boolean;
  className?: string;
}

/** Space between the key and its list, and between the list and the edge of the window. */
const GAP = 8;

/**
 * A select whose open list is drawn in the material too. `Select` is the native one.
 */
export function Listbox<V extends string | number | boolean>({
  options, value, onChange, label, name, disabled, className,
}: ListboxProps<V>) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const keyRef = useRef<HTMLButtonElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const opts = options.map((o) =>
    typeof o === "object" ? o : { value: o, label: String(o), disabled: false });
  const selected = opts.findIndex((o) => o.value === value);
  const enabled = opts.flatMap((o, i) => (o.disabled ? [] : [i]));

  const show = () => {
    setActive(enabled.includes(selected) ? selected : enabled[0] ?? -1);
    setOpen(true);
  };

  const pick = (i: number) => {
    const o = opts[i];
    if (!o || o.disabled) return;
    setOpen(false);
    if (i !== selected) onChange(o.value);
  };

  /** Jump to the next option starting with what was typed. One letter, repeated, cycles. */
  const type = (char: string) => {
    const now = Date.now();
    const text = (now - typed.current.at < 600 ? typed.current.text : "") + char.toLowerCase();
    typed.current = { text, at: now };
    const cycling = [...text].every((c) => c === text[0]);
    const query = cycling ? text[0]! : text;
    const from = open ? active : selected;
    const order = [
      ...enabled.filter((i) => (cycling ? i > from : i >= from)),
      ...enabled.filter((i) => (cycling ? i <= from : i < from)),
    ];
    const hit = order.find((i) =>
      valueRef.current?.children[i]?.textContent?.trim().toLowerCase().startsWith(query));
    if (!open) show();
    if (hit !== undefined) setActive(hit);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    // Like useMenu: an app's global shortcuts stay quiet while the list is open.
    if (open) e.stopPropagation();
    if (e.key === "Tab") { setOpen(false); return; }
    if (e.key === "Escape") {
      if (open) { e.preventDefault(); setOpen(false); }
      return;
    }

    const typing = Date.now() - typed.current.at < 600 && typed.current.text !== "";
    const char = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
    const moves = ["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key);
    if (!char && !moves && e.key !== "Enter") return;

    e.preventDefault();
    e.stopPropagation();
    if (char && (e.key !== " " || typing)) { type(e.key); return; }
    if (!open) { show(); return; }
    if (!moves) { pick(active); return; }

    const next =
      e.key === "Home" ? enabled[0]
      : e.key === "End" ? enabled.at(-1)
      : e.key === "ArrowDown" ? enabled.find((i) => i > active)
      : enabled.filter((i) => i < active).at(-1);
    if (next !== undefined) setActive(next);
  };

  return (
    <span ref={wrapRef} className={cx("ex-listbox", className)}>
      <button
        ref={keyRef}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}list` : undefined}
        aria-activedescendant={open && active >= 0 ? `${id}${active}` : undefined}
        disabled={disabled}
        data-on={open || undefined}
        className="ex-key"
        // Safari doesn't focus a button on click, and the keyboard handling lives here.
        onClick={() => { keyRef.current?.focus(); if (open) setOpen(false); else show(); }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        {/* Every label is laid out in the same spot, so the key is as wide as the longest one
            and doesn't change size with the choice. */}
        <span ref={valueRef} className="ex-listbox-value">
          {opts.map((o, i) => (
            <span key={String(o.value)} aria-hidden={i !== selected || undefined}>{o.label}</span>
          ))}
        </span>
        <Chevron />
      </button>
      {open && (
        <Popup wrapRef={wrapRef} active={active} onClose={() => setOpen(false)}>
          <span role="listbox" id={`${id}list`} aria-label={label} className="ex-listbox-list">
            {opts.map((o, i) => (
              <span
                key={String(o.value)}
                role="option"
                id={`${id}${i}`}
                aria-selected={i === selected}
                aria-disabled={o.disabled || undefined}
                data-active={i === active || undefined}
                className="ex-option"
                onPointerMove={() => { if (!o.disabled && i !== active) setActive(i); }}
                onClick={() => pick(i)}
              >
                {o.label}
              </span>
            ))}
          </span>
        </Popup>
      )}
      {name !== undefined && <input type="hidden" name={name} value={String(value)} disabled={disabled} />}
    </span>
  );
}

/** Mounted only while open, so its layout effects never run (or warn) on the server. */
function Popup({ wrapRef, active, onClose, children }: {
  wrapRef: RefObject<HTMLSpanElement | null>;
  active: number;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const popup = ref.current!;
    // The top layer: no `overflow: hidden` or z-index around the control can cut the list off.
    popup.showPopover?.();

    const place = () => {
      const key = wrapRef.current!.getBoundingClientRect();
      popup.style.minWidth = `${key.width}px`;
      popup.style.maxHeight = "";
      const below = innerHeight - key.bottom - 2 * GAP;
      const above = key.top - 2 * GAP;
      const up = popup.offsetHeight > below && above > below;
      popup.style.maxHeight = `${Math.max(0, up ? above : below)}px`;
      popup.style.top = `${up ? key.top - GAP - popup.offsetHeight : key.bottom + GAP}px`;
      popup.style.left = `${Math.max(GAP, Math.min(key.left, innerWidth - popup.offsetWidth - GAP))}px`;
    };
    const onScroll = (e: Event) => { if (!popup.contains(e.target as Node)) place(); };

    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [wrapRef]);

  useLayoutEffect(() => {
    ref.current!.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" });
  }, [active]);

  // Blur covers most presses outside, but a tap on empty space doesn't blur on iOS.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  });

  return (
    <span
      ref={ref}
      popover="manual"
      className="ex-listbox-popup"
      // Focus stays on the key.
      onMouseDown={(e) => e.preventDefault()}
      // In a <label>, a click here would also click the key and open the list again.
      onClick={(e) => e.preventDefault()}
    >
      {children}
    </span>
  );
}
