import { z } from "zod";
import { Resolution, SourceQuality } from "@/lib/addons/types";

export enum AccountType {
    REALDEBRID = "real-debrid",
    TORBOX = "torbox",
    ALLDEBRID = "alldebrid",
    PREMIUMIZE = "premiumize",
    DEBRIDLINK = "debrid-link",
}

// Here rather than in types.ts to avoid a circular import
export enum MediaPlayer {
    BROWSER = "Browser",
    IINA = "IINA",
    INFUSE = "Infuse",
    VLC = "VLC",
    MPV = "MPV",
    POTPLAYER = "PotPlayer",
    KODI = "Kodi",
    MX_PLAYER = "MX Player",
    MX_PLAYER_PRO = "MX Player Pro",
}

export const accountSchema = z.object({
    type: z.enum(AccountType, { error: "Invalid debrid service" }),
    apiKey: z.string().trim().min(1, "API key is required"),
});

export const createAccountSchema = accountSchema.extend({
    name: z.string().trim().min(1, "Debrid name is required"),
});

export const fullAccountSchema = accountSchema.extend({
    id: z.string().trim().min(1),
    name: z.string().trim().min(1),
    email: z.string().trim().min(1),
    language: z.string().trim().min(1),
    // null = no premium
    premiumExpiresAt: z.date().nullable(),
    planName: z.string().optional(),
});

export const addonSchema = z.object({
    name: z.string().trim().min(1, "Addon name is required"),
    url: z.url("Invalid addon URL").trim(),
    enabled: z.boolean(),
});

export const addonOrderUpdateSchema = z.array(
    z.object({
        id: z.string().min(1, "Addon ID is required"),
        order: z.number().int().min(0, "Order must be a non-negative integer"),
    })
);

const tvParamsSchema = z
    .object({
        season: z.number().int().positive("Season must be positive"),
        episode: z.number().int().positive("Episode must be positive"),
    })
    .optional();

const mediaSchema = z.object({
    title: z.string().min(1, "Title is required"),
    year: z.number().int().positive().optional(),
    images: z
        .object({
            poster: z.array(z.string()).optional(),
        })
        .optional(),
});

export const recordPlaybackSchema = z.object({
    imdbId: z.string().regex(/^tt\d+$/, "Invalid IMDb ID format"),
    type: z.enum(["movie", "show"], { message: "Type must be 'movie' or 'show'" }),
    media: mediaSchema,
    tvParams: tvParamsSchema,
});

export const removePlaybackSchema = z.object({
    imdbId: z.string().regex(/^tt\d+$/, "Invalid IMDb ID format"),
});

// Search history schemas — polymorphic by provider via a discriminated union.
// Adding a new provider (e.g. "file") is a new entry in the union below.
const traktSearchPickSchema = z.object({
    provider: z.literal("trakt"),
    providerId: z.string().min(1),
    title: z.string().min(1),
    metadata: z.object({
        kind: z.literal("trakt"),
        type: z.enum(["movie", "show"]),
        slug: z.string().optional(),
        imdbId: z.string().optional(),
        year: z.number().int().optional(),
        rating: z.number().optional(),
        posterUrl: z.string().optional(),
        subtitle: z.string().optional(),
    }),
});

export const recordSearchPickSchema = z.discriminatedUnion("provider", [traktSearchPickSchema]);

export const removeSearchPickSchema = z.object({
    provider: z.string().min(1),
    providerId: z.string().min(1),
});

// Settings of the account (snake_case for DB storage). Read them with `useUserSettings`; a copy in
// `useSettingsStore`, which holds those of the device, would outlive the logout
export const serverSettingsSchema = z.object({
    tmdb_api_key: z.string().trim().max(256).optional(),
    /** How finished titles look; dim when not set. Charts never hide them */
    watched_titles: z.enum(["show", "dim", "hide"]).optional(),
});

const rangeOf = <T extends z.ZodType>(value: T) => z.object({ min: value.nullable(), max: value.nullable() });

/** What Play may pick; null is no limit */
const qualityLimitsSchema = z.object({
    resolution: rangeOf(z.enum(Resolution)),
    release: rangeOf(z.enum(SourceQuality)),
    /** The size to aim for. By the hour, so one number suits movies and episodes */
    gbPerHour: z.number().positive().nullable(),
});

export type QualityLimits = z.infer<typeof qualityLimitsSchema>;

const streamingSettingsSchema = z.object({
    quality: z.enum(["auto", "max", "4k", "1080p", "720p", "custom"]),
    custom: qualityLimitsSchema,
    allowUncached: z.boolean(),
    autoPlay: z.boolean(),
});

export const settingsSchema = z.object({
    smartOrder: z.boolean(),
    hideTrash: z.boolean(),
    /** One smart chip per resolution. Off is normal mode, with every entry */
    quickPlay: z.boolean(),
    haptics: z.boolean(),
    /** Shortcuts of plain letters and signs; WCAG 2.1.4 asks for a way to turn them off */
    shortcuts: z.boolean(),
    mediaPlayer: z.enum(MediaPlayer),
    downloadLinkMaxAge: z.number().int().positive(),
    streaming: streamingSettingsSchema,
});

export type SettingsData = z.infer<typeof settingsSchema>;

export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

export function pickValid<T extends z.ZodObject>(schema: T, input: unknown): DeepPartial<z.infer<T>> {
    if (!input || typeof input !== "object" || Array.isArray(input)) return {};
    const out: Record<string, unknown> = {};
    for (const [key, field] of Object.entries(schema.shape)) {
        const value = (input as Record<string, unknown>)[key];
        if (value === undefined) continue;
        const result = field.safeParse(value);
        if (result.success) out[key] = result.data;
        else if (field instanceof z.ZodObject) out[key] = pickValid(field, value);
    }
    return out as DeepPartial<z.infer<T>>;
}
