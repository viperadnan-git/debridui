import { useSettingsStore } from "@/stores/settings";

/** Milliseconds. Only what phones themselves vibrate for; below about 10 many motors do not move. */
const PATTERNS = {
    /** A switch flipped or a choice changed */
    tick: 10,
    /** Press and hold took effect */
    hold: 20,
};

/** Short vibration on Android. iPhones have no vibration API for websites, so nothing happens there. */
export function haptic(kind: keyof typeof PATTERNS) {
    if (useSettingsStore.getState().settings.haptics) navigator.vibrate?.(PATTERNS[kind]);
}
