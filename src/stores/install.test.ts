import { expect, mock, test } from "bun:test";
import { installApp, useInstallStore } from "./install";

test("uses the browser's prompt once, then reports that there is none", () => {
    const prompt = mock(async () => {});
    useInstallStore.setState({ prompt: Object.assign(new Event("beforeinstallprompt"), { prompt }) });

    expect(installApp()).toBe(true);
    expect(installApp()).toBe(false);
    expect(prompt).toHaveBeenCalledTimes(1);
});
