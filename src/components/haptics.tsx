"use client";

import { useEffect } from "react";
import { haptic } from "@/lib/haptics";

const TOGGLES =
    ":is([data-slot=switch], [data-slot$=checkbox], [data-slot=toggle], [data-slot=toggle-group-item], [data-slot$=checkbox-item]):not([role=radio][data-state=on])";
// Picking what is already picked changes nothing
const CHOICES =
    ":is([data-slot$=radio-item], [data-slot=radio-group-item], [data-slot=select-item], [data-slot=tabs-trigger]):not([data-state=checked], [data-state=active])";

/** Light tick when a tap changes a value; buttons and links stay silent */
export function Haptics() {
    useEffect(() => {
        const onClick = (event: MouseEvent) => {
            if (event.isTrusted && (event.target as Element).closest(`${TOGGLES}, ${CHOICES}`)) haptic("selection");
        };
        document.addEventListener("click", onClick, { capture: true });
        return () => document.removeEventListener("click", onClick, { capture: true });
    }, []);

    return null;
}
