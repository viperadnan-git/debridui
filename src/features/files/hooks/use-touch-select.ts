import { createContext, useContext, useRef } from "react";
import { haptic } from "@/lib/haptics";

const LONG_PRESS_MS = 500;
const MOVE_TOLERANCE_PX = 10;

/** True while a visible file is selected; taps then toggle rows instead of opening them. */
export const TouchSelectingContext = createContext(false);

/** Matches the `mobile-touch` variant in globals.css, which hides the checkboxes this replaces. */
const isMobileTouch = () => window.matchMedia("(width < 48rem) and (pointer: coarse)").matches;

/** Long-press to select, then tap to toggle. Elements marked `data-tap-through` keep their own tap. */
export function useTouchSelect(onToggle: () => void) {
    const selecting = useContext(TouchSelectingContext);
    const press = useRef<{ x: number; y: number; timer: number } | null>(null);
    const fired = useRef(false);

    const cancel = () => {
        window.clearTimeout(press.current?.timer);
        press.current = null;
    };

    const fire = () => {
        cancel();
        fired.current = true;
        haptic("hold");
        onToggle();
    };

    return {
        onPointerDown: (e: React.PointerEvent) => {
            cancel();
            fired.current = false;
            if (e.pointerType !== "touch" || !isMobileTouch()) return;
            if (e.isPrimary)
                press.current = { x: e.clientX, y: e.clientY, timer: window.setTimeout(fire, LONG_PRESS_MS) };
        },
        // Keeps the list's context menu from starting its own long-press timer
        onTouchStart: (e: React.TouchEvent) => {
            if (isMobileTouch()) e.stopPropagation();
        },
        onPointerMove: (e: React.PointerEvent) => {
            if (!press.current) return;
            if (Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > MOVE_TOLERANCE_PX) cancel();
        },
        onPointerUp: cancel,
        onPointerCancel: cancel,
        // Android fires this on long-press, possibly before the timer
        onContextMenu: (e: React.MouseEvent) => {
            if (!press.current && !fired.current) return;
            e.preventDefault();
            e.stopPropagation();
            if (press.current) fire();
        },
        onClickCapture: (e: React.MouseEvent) => {
            // The click that follows a long-press must not also act on the row
            const afterLongPress = fired.current;
            fired.current = false;
            if (!afterLongPress) {
                if (!selecting || !isMobileTouch() || (e.target as Element).closest("[data-tap-through]")) return;
                onToggle();
            }
            e.preventDefault();
            e.stopPropagation();
        },
    };
}
