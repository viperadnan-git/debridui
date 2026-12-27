import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Resolution, SourceQuality } from "@/lib/addons/types";
import { type DeepPartial, MediaPlayer, pickValid, type SettingsData, settingsSchema } from "@/lib/schemas";

export type StreamingSettings = SettingsData["streaming"];

type SettingPreset<T> = {
    value: T;
    label: string;
};

type SettingConfig<T> = {
    defaultValue: T;
    presets?: SettingPreset<T>[];
};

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
            quality: "auto",
            custom: {
                resolution: { min: Resolution.FHD_1080P, max: null },
                release: { min: SourceQuality.WEBRIP, max: SourceQuality.BLURAY },
                gbPerHour: null,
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

const OLD_PROFILES: Record<string, StreamingSettings["quality"]> = {
    "max-quality": "max",
    "high-quality": "4k",
    balanced: "1080p",
    "data-saver": "720p",
    "low-bandwidth": "720p",
    custom: "custom",
};

/** Browsers and backup files may still have the quality profiles from before `quality` */
function migrateStreaming(input: unknown): unknown {
    const settings = input as { streaming?: Record<string, unknown> } | null | undefined;
    const { profileId, customRange, ...rest } = settings?.streaming ?? {};
    if (typeof profileId !== "string" || !Object.hasOwn(OLD_PROFILES, profileId)) return input;

    const limit = (key: string) => {
        const value = (customRange as Record<string, unknown> | undefined)?.[key];
        return value === "any" ? null : value;
    };
    const custom = {
        resolution: { min: limit("minResolution"), max: limit("maxResolution") },
        release: { min: limit("minSourceQuality"), max: limit("maxSourceQuality") },
    };
    return { ...settings, streaming: { ...rest, quality: OLD_PROFILES[profileId], custom } };
}

export function normalizeSettings(input: unknown, base: SettingsData = getDefaultSettings()): SettingsData {
    return deepMerge(base, pickValid(settingsSchema, migrateStreaming(input)));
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
