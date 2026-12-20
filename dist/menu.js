"use client";
import { useEffect, useRef, useState } from "react";
/**
 * Anchored popover mechanics: open state, outside click and Escape, focus into the panel and
 * back to the trigger on close.
 *
 *   const menu = useMenu();
 *   <div ref={menu.wrapRef} className="relative">
 *     <Key {...menu.triggerProps}>Open</Key>
 *     {menu.open && <div {...menu.panelProps()} role="dialog" className="raised absolute">…</div>}
 *   </div>
 *
 * Keystrokes inside the panel don't reach `window`, so an app's global shortcuts stay quiet
 * while a menu is open.
 */
export function useMenu() {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);
    const triggerRef = useRef(null);
    const panelRef = useRef(null); // any: the panel may be a div, a ul, …
    const close = () => { setOpen(false); triggerRef.current?.focus(); };
    useEffect(() => {
        if (!open)
            return;
        panelRef.current?.focus();
        // pointerdown, not click, so a press outside closes before it activates anything.
        const onDown = (e) => {
            if (!wrapRef.current?.contains(e.target))
                setOpen(false);
        };
        document.addEventListener("pointerdown", onDown);
        return () => document.removeEventListener("pointerdown", onDown);
    }, [open]);
    const triggerProps = {
        ref: triggerRef,
        type: "button",
        "aria-haspopup": true,
        "aria-expanded": open,
        onClick: () => setOpen((o) => !o),
        onKeyDown: (e) => {
            if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                setOpen(true);
            }
        },
    };
    /** `onKey` runs for keys the panel itself handles, with propagation already stopped. */
    const panelProps = (onKey) => ({
        ref: panelRef,
        tabIndex: -1,
        onKeyDown: (e) => {
            e.stopPropagation();
            if (e.key === "Escape") {
                e.preventDefault();
                close();
                return;
            }
            onKey?.(e);
        },
        // Tabbing out of the panel closes it; tabbing between its controls does not.
        onBlur: (e) => {
            if (e.relatedTarget && !wrapRef.current?.contains(e.relatedTarget))
                setOpen(false);
        },
    });
    return { open, setOpen, close, wrapRef, triggerProps, panelProps };
}
