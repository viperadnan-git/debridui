import { Resolution } from "@/lib/addons/types";
import { detectPlatform } from "@/lib/media/player";
import { MediaPlayer, type QualityLimits, type SettingsData } from "@/lib/schemas";
import { Platform } from "@/types";

type PresetId = Exclude<SettingsData["streaming"]["quality"], "auto" | "custom">;

interface QualityPreset {
    name: string;
    description: string;
    limits: QualityLimits;
}

const range = (min: Resolution | null, max: Resolution | null, gbPerHour: number | null): QualityLimits => ({
    resolution: { min, max },
    release: { min: null, max: null },
    gbPerHour,
});

/**
 * Sizes from about 6,000 real releases: each one lets in most WEB-DLs and good encodes of its resolution, but no
 * remux. Those start near 22 GB an hour in 4K and 10 in 1080p.
 */
export const QUALITY_PRESETS: Record<PresetId, QualityPreset> = {
    max: {
        name: "Maximum",
        description: "No limits",
        limits: range(null, null, null),
    },
    "4k": {
        name: "4K",
        description: "Around 12 GB an hour",
        limits: range(Resolution.FHD_1080P, Resolution.UHD_4K, 12),
    },
    "1080p": {
        name: "1080p",
        description: "Around 4 GB an hour",
        limits: range(Resolution.SD_480P, Resolution.FHD_1080P, 4),
    },
    "720p": {
        name: "720p",
        description: "Around 1.5 GB an hour, for slow or limited data",
        limits: range(Resolution.SD_480P, Resolution.HD_720P, 1.5),
    },
};

/** Kodi mostly runs on TVs. Phones, tablets and the browser gain little from 4K */
export function getAutoPreset(player: MediaPlayer, platform: Platform = detectPlatform()): PresetId {
    if (player === MediaPlayer.KODI) return "4k";
    const isHandheld = platform === Platform.ANDROID || platform === Platform.IOS;
    return isHandheld || player === MediaPlayer.BROWSER ? "1080p" : "4k";
}

/** What Play may pick, whichever way it was set */
export function getQualityLimits({
    streaming: { quality, custom },
    mediaPlayer,
}: Pick<SettingsData, "streaming" | "mediaPlayer">): QualityLimits {
    if (quality === "custom") return custom;
    return QUALITY_PRESETS[quality === "auto" ? getAutoPreset(mediaPlayer) : quality].limits;
}
