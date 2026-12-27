"use client";

import { useEffect } from "react";

const MODIFIERS = ["Shift", "Control", "Alt", "Meta"];

/**
 * Marks the page while a finger or mouse is in use, and globals.css then hides focus rings.
 * `:focus-visible` alone is not enough: WebKit also draws them when a script moves focus after a tap.
 */
export function FocusMode() {
    useEffect(() => {
        const root = document.documentElement;
        const onPointerDown = () => root.setAttribute("data-pointer", "");
        const onKeyDown = ({ key, target }: KeyboardEvent) => {
            // Typing, which phones do too, is not moving around
            const isTyping = key !== "Tab" && target instanceof Element && target.matches("input, textarea");
            if (!isTyping && !MODIFIERS.includes(key)) root.removeAttribute("data-pointer");
        };
        document.addEventListener("pointerdown", onPointerDown, { capture: true });
        document.addEventListener("keydown", onKeyDown, { capture: true });
        return () => {
            document.removeEventListener("pointerdown", onPointerDown, { capture: true });
            document.removeEventListener("keydown", onKeyDown, { capture: true });
        };
    }, []);

    return null;
}
