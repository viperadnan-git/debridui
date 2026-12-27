import type { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Resolution, SourceQuality } from "@/lib/addons/types";
import {
    type DeepPartial,
    MediaPlayer,
    pickValid,
    type qualityRangeSchema,
    settingsSchema,
    type streamingSettingsSchema,
} from "@/lib/schemas";

export type QualityRange = z.infer<typeof qualityRangeSchema>;
export type StreamingResolution = QualityRange["minResolution"];
export type StreamingSettings = z.infer<typeof streamingSettingsSchema>;
export type QualityProfileId = StreamingSettings["profileId"];

export interface QualityProfile {
    range: QualityRange;
    /** Average data rate, sound included */
    maxMbps?: number;
    /** Between files that look equally good, take the smaller one */
    prefersSmall?: boolean;
    /** Share of the usual data that still counts as looking good */
    enough?: number;
}

interface QualityPreset extends QualityProfile {
    id: QualityProfileId;
    name: string;
    description: string;
}

const resolutions = (minResolution: StreamingResolution, maxResolution: StreamingResolution): QualityRange => ({
    minResolution,
    maxResolution,
    minSourceQuality: "any",
    maxSourceQuality: "any",
});

export const QUALITY_PROFILES: QualityPreset[] = [
    {
        id: "max-quality",
        name: "Maximum",
        description: "No limits",
        range: resolutions("any", "any"),
    },
    {
        id: "high-quality",
        name: "High",
        description: "Up to 4K and 13 GB an hour",
        range: resolutions(Resolution.FHD_1080P, "any"),
        maxMbps: 30,
    },
    {
        id: "balanced",
        name: "Balanced",
        description: "Up to 1080p and 6 GB an hour",
        range: resolutions(Resolution.SD_480P, Resolution.FHD_1080P),
        maxMbps: 14,
        prefersSmall: true,
    },
    {
        id: "data-saver",
        name: "Data Saver",
        description: "Up to 720p and 2 GB an hour",
        range: resolutions(Resolution.SD_480P, Resolution.HD_720P),
        maxMbps: 5,
        prefersSmall: true,
        enough: 0.5,
    },
    {
        id: "low-bandwidth",
        name: "Low Bandwidth",
        description: "Up to 720p and 1 GB an hour",
        range: resolutions("any", Resolution.HD_720P),
        maxMbps: 3,
        prefersSmall: true,
        enough: 0.5,
    },
];

export function getActiveProfile({ profileId, customRange }: StreamingSettings): QualityProfile {
    if (profileId === "custom") return { range: customRange };
    return QUALITY_PROFILES.find(({ id }) => id === profileId) ?? QUALITY_PROFILES[2]; // fallback to balanced
}

type SettingPreset<T> = {
    value: T;
    label: string;
};

type SettingConfig<T> = {
    defaultValue: T;
    presets?: SettingPreset<T>[];
};

export type SettingsData = z.infer<typeof settingsSchema>;

type SettingsConfig = { [K in keyof SettingsData]: SettingConfig<SettingsData[K]> };

const settingsConfig: SettingsConfig = {
    smartOrder: {
        defaultValue: false,
    },
    hideTrash: {
        defaultValue: false,
    },
    quickPlay: {
        defaultValue: true,
    },
    haptics: {
        defaultValue: true,
    },
    shortcuts: {
        defaultValue: true,
    },
    mediaPlayer: {
        defaultValue: MediaPlayer.BROWSER,
        presets: [
            {
                value: MediaPlayer.BROWSER,
                label: "Browser Preview",
            },
            {
                value: MediaPlayer.VLC,
                label: "VLC",
            },
            {
                value: MediaPlayer.KODI,
                label: "Kodi",
            },
            {
                value: MediaPlayer.MPV,
                label: "MPV",
            },
            {
                value: MediaPlayer.IINA,
                label: "IINA",
            },
            {
                value: MediaPlayer.INFUSE,
                label: "Infuse",
            },
            {
                value: MediaPlayer.POTPLAYER,
                label: "PotPlayer",
            },
            {
                value: MediaPlayer.MX_PLAYER,
                label: "MX Player",
            },
            {
                value: MediaPlayer.MX_PLAYER_PRO,
                label: "MX Player Pro",
            },
        ],
    },
    downloadLinkMaxAge: {
        defaultValue: 900000, // 15 minutes in milliseconds
        presets: [
            { value: 300000, label: "5 minutes" },
            { value: 900000, label: "15 minutes" },
            { value: 3600000, label: "1 hour" },
            { value: 10800000, label: "3 hours" },
            { value: 21600000, label: "6 hours" },
            { value: 43200000, label: "12 hours" },
        ],
    },
    streaming: {
        defaultValue: {
            profileId: "high-quality",
            customRange: {
                minResolution: Resolution.FHD_1080P,
                maxResolution: "any",
                minSourceQuality: SourceQuality.WEBRIP,
                maxSourceQuality: SourceQuality.BLURAY,
            },
            allowUncached: false,
            autoPlay: true,
        },
    },
    tmdbApiKey: {
        defaultValue: "",
    },
};

interface SettingsStore {
    settings: SettingsData;
    get: <K extends keyof SettingsData>(key: K) => SettingsData[K];
    set: <K extends keyof SettingsData>(key: K, value: SettingsData[K]) => void;
    setMultiple: (updates: Partial<SettingsData>) => void;
    reset: () => void;
    resetKey: <K extends keyof SettingsData>(key: K) => void;
    getPresets: <K extends keyof SettingsConfig>(key: K) => SettingsConfig[K]["presets"];
    getConfig: () => SettingsConfig;
}

const getDefaultSettings = (): SettingsData => {
    return {
        smartOrder: settingsConfig.smartOrder.defaultValue,
        hideTrash: settingsConfig.hideTrash.defaultValue,
        quickPlay: settingsConfig.quickPlay.defaultValue,
        haptics: settingsConfig.haptics.defaultValue,
        shortcuts: settingsConfig.shortcuts.defaultValue,
        mediaPlayer: settingsConfig.mediaPlayer.defaultValue,
        downloadLinkMaxAge: settingsConfig.downloadLinkMaxAge.defaultValue,
        streaming: settingsConfig.streaming.defaultValue,
        tmdbApiKey: settingsConfig.tmdbApiKey.defaultValue,
    };
};

const deepMerge = <T extends Record<string, unknown>>(target: T, source: DeepPartial<T>): T => {
    const result = { ...target };
    for (const key of Object.keys(source) as (keyof T)[]) {
        const targetVal = target[key];
        const sourceVal = source[key];
        result[key] = (
            targetVal && typeof targetVal === "object" && !Array.isArray(targetVal)
                ? deepMerge(targetVal as Record<string, unknown>, sourceVal as DeepPartial<Record<string, unknown>>)
                : sourceVal
        ) as T[keyof T];
    }
    return result;
};

export function normalizeSettings(input: unknown, base: SettingsData = getDefaultSettings()): SettingsData {
    return deepMerge(base, pickValid(settingsSchema, input));
}

export const useSettingsStore = create<SettingsStore>()(
    persist(
        (set, get) => ({
            settings: getDefaultSettings(),

            get: (key) => get().settings[key],

            set: (key, value) =>
                set((state) => ({
                    settings: {
                        ...state.settings,
                        [key]: value,
                    },
                })),

            setMultiple: (updates) =>
                set((state) => ({
                    settings: {
                        ...state.settings,
                        ...updates,
                    },
                })),

            reset: () =>
                set({
                    settings: getDefaultSettings(),
                }),

            resetKey: (key) =>
                set((state) => ({
                    settings: {
                        ...state.settings,
                        [key]: settingsConfig[key].defaultValue,
                    },
                })),

            getPresets: (key) => settingsConfig[key].presets,

            getConfig: () => settingsConfig,
        }),
        {
            name: "debridui-settings",
            partialize: (state) => ({ settings: state.settings }),
            merge: (persisted, current) => ({
                ...current,
                settings: normalizeSettings((persisted as { settings?: unknown })?.settings),
            }),
        }
    )
);
