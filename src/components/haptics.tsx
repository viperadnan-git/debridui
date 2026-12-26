"use client";

import { useEffect } from "react";

const VALUE_CONTROLS =
    ":is([data-slot=switch], [data-slot$=checkbox], [data-slot=toggle], [data-slot=toggle-group-item], [data-slot$=radio-item], [data-slot$=checkbox-item], [data-slot=radio-group-item], [data-slot=select-item])";

/** Light tick when a tap changes a value; buttons and links stay silent. No-op where the Vibration API is missing, such as iOS. */
export function Haptics() {
    useEffect(() => {
        if (!("vibrate" in navigator)) return;
        const onClick = (event: MouseEvent) => {
            if (event.isTrusted && (event.target as Element).closest(VALUE_CONTROLS)) navigator.vibrate(8);
        };
        document.addEventListener("click", onClick, { capture: true });
        return () => document.removeEventListener("click", onClick, { capture: true });
    }, []);

    return null;
}
