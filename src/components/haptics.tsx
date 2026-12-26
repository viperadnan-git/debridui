"use client";

import { useEffect } from "react";
import { haptic } from "@/lib/haptics";

// A click on a label lands on the hidden input that follows the switch
const SELECTOR = "[data-slot=switch], [data-slot=switch] + input";

/** Light tick when a switch flips, as phones do; every other control stays silent */
export function Haptics() {
    useEffect(() => {
        const onClick = (event: MouseEvent) => {
            if (event.isTrusted && (event.target as Element).closest(SELECTOR)) haptic("toggle");
        };
        document.addEventListener("click", onClick, { capture: true });
        return () => document.removeEventListener("click", onClick, { capture: true });
    }, []);

    return null;
}
