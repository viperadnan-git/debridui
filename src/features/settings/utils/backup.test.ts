import { expect, test } from "bun:test";
import { normalizeSettings } from "@/stores/settings";
import { parseBackup } from "./backup";

test("a backup from before `quality` keeps its quality profile", async () => {
    const settings = { streaming: { profileId: "data-saver", allowUncached: true } };
    const backup = { format: "debridui-backup", version: 1, data: { preferences: { settings } } };
    const { data } = await parseBackup(JSON.stringify(backup));
    expect(normalizeSettings(data.preferences?.settings).streaming).toMatchObject({
        quality: "720p",
        allowUncached: true,
    });
});
