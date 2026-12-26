import { useSettingsStore } from "@/stores/settings";

/** Milliseconds: buzz, pause, buzz. Below about 10 many phone motors do not move. */
const PATTERNS = {
    /** A choice changed: tab, switch, segment, selected row */
    selection: 10,
    /** Press and hold took effect */
    hold: 20,
    /** A task finished */
    success: [12, 70, 20],
    error: [25, 60, 25, 60, 25],
};

/** Short vibration on Android. iPhones have no vibration API for websites, so nothing happens there. */
export function haptic(kind: keyof typeof PATTERNS) {
    if (useSettingsStore.getState().settings.haptics) navigator.vibrate?.(PATTERNS[kind]);
}
