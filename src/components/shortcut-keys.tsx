"use client";

import { Kbd } from "@/components/ui/kbd";
import { useSettingsStore } from "@/stores/settings";

/** Hint beside a control, gone while single-key shortcuts are off */
export function ShortcutKeys({ keys }: { keys: string[] }) {
    const isOn = useSettingsStore((s) => s.settings.shortcuts);
    if (!isOn) return null;

    return keys.map((key) => (
        <Kbd key={key} aria-hidden className="pointer-coarse:hidden">
            {key}
        </Kbd>
    ));
}
