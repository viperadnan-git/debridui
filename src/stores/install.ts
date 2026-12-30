import { create } from "zustand";

/** Chromium only, so TypeScript does not include it */
interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<unknown>;
}

declare global {
    interface WindowEventMap {
        beforeinstallprompt: BeforeInstallPromptEvent;
    }
}

interface InstallState {
    /** Set while the browser is ready to install the app */
    prompt: BeforeInstallPromptEvent | null;
}

export const useInstallStore = create<InstallState>()(() => ({ prompt: null }));

if (typeof window !== "undefined") {
    window.addEventListener("beforeinstallprompt", (event) => {
        // Android would show its own install bar; Settings has the button
        event.preventDefault();
        useInstallStore.setState({ prompt: event });
    });
    window.addEventListener("appinstalled", () => useInstallStore.setState({ prompt: null }));
}

/** Opens the browser's install dialog; false where there is none */
export function installApp() {
    const { prompt } = useInstallStore.getState();
    // The browser allows each prompt to be used once
    useInstallStore.setState({ prompt: null });
    prompt?.prompt();
    return !!prompt;
}
