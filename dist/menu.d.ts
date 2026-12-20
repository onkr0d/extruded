import type { KeyboardEvent } from "react";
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
export declare function useMenu(): {
    open: boolean;
    setOpen: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    close: () => void;
    wrapRef: import("react").RefObject<HTMLDivElement | null>;
    triggerProps: {
        ref: import("react").RefObject<HTMLButtonElement | null>;
        type: "button";
        "aria-haspopup": true;
        "aria-expanded": boolean;
        onClick: () => void;
        onKeyDown: (e: KeyboardEvent) => void;
    };
    panelProps: (onKey?: (e: KeyboardEvent) => void) => {
        ref: import("react").RefObject<any>;
        tabIndex: number;
        onKeyDown: (e: KeyboardEvent) => void;
        onBlur: (e: {
            relatedTarget: EventTarget | null;
        }) => void;
    };
};
