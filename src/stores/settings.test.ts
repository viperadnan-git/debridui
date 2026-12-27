import { expect, test } from "bun:test";
import { Resolution, SourceQuality } from "@/lib/addons/types";
import { serverSettingsSchema } from "@/lib/schemas";
import { normalizeSettings } from "./settings";

const customRange = {
    minResolution: "720p",
    maxResolution: "any",
    minSourceQuality: "any",
    maxSourceQuality: "WEB-DL",
};
const load = (profileId: string) =>
    normalizeSettings({ streaming: { profileId, customRange, allowUncached: true, autoPlay: false } }).streaming;

test("old quality profiles keep their meaning", () => {
    expect(load("high-quality")).toMatchObject({ quality: "4k", allowUncached: true, autoPlay: false });
    expect(load("low-bandwidth").quality).toBe("720p");
    expect(load("custom")).toMatchObject({
        quality: "custom",
        custom: {
            resolution: { min: Resolution.HD_720P, max: null },
            release: { min: null, max: SourceQuality.WEB_DL },
            gbPerHour: null,
        },
    });
});

test("new settings load as they are, and new people get auto", () => {
    expect(normalizeSettings({}).streaming.quality).toBe("auto");
    const { streaming } = normalizeSettings({ streaming: { quality: "720p", custom: { gbPerHour: 8 } } });
    expect(streaming).toMatchObject({ quality: "720p", custom: { gbPerHour: 8 } });
});

test("a key saved by an older version is dropped", () => {
    expect(normalizeSettings({ tmdbApiKey: "key", hideTrash: true })).not.toHaveProperty("tmdbApiKey");
});

test("a pasted key is saved without the spaces around it", () => {
    expect(serverSettingsSchema.parse({ tmdb_api_key: " key\n" })).toEqual({ tmdb_api_key: "key" });
    expect(serverSettingsSchema.parse({ tmdb_api_key: "" })).toEqual({ tmdb_api_key: "" });
});
