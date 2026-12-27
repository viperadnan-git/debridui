import { relations } from "drizzle-orm";
import { boolean, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { AccountType } from "@/lib/schemas";

export * from "./auth-schema";

import { user } from "./auth-schema";

export const userAccounts = pgTable(
    "user_accounts",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        apiKey: text("api_key").notNull(),
        type: text("type", { enum: Object.values(AccountType) as [AccountType, ...AccountType[]] }).notNull(),
        name: text("name").notNull(),
        createdAt: timestamp("created_at").notNull().defaultNow(),
    },
    (table) => [
        uniqueIndex("unique_user_account").on(table.userId, table.apiKey, table.type),
        index("user_accounts_userId_idx").on(table.userId),
    ]
);

export const addons = pgTable(
    "addons",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        name: text("name").notNull(),
        url: text("url").notNull(),
        enabled: boolean("enabled").notNull().default(true),
        order: integer("order").notNull().default(0),
    },
    (table) => [index("addons_userId_idx").on(table.userId)]
);

export const userSettings = pgTable("user_settings", {
    userId: uuid("user_id")
        .primaryKey()
        .references(() => user.id, { onDelete: "cascade" }),
    settings: jsonb("settings").notNull(),
});

// Playback history table - stores user playback history (max 20 per user)
export const playbackHistory = pgTable(
    "playback_history",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),

        imdbId: text("imdb_id").notNull(),
        type: text("type", { enum: ["movie", "show"] }).notNull(),

        // Display fields (minimal - avoid storing full media object)
        title: text("title").notNull(),
        year: integer("year"),
        posterUrl: text("poster_url"),

        // TV show fields (nullable for movies)
        season: integer("season"),
        episode: integer("episode"),

        // Updated timestamp for sorting (UUIDv7 id has creation time)
        updatedAt: timestamp("updated_at").notNull().defaultNow(),
    },
    (table) => [
        index("playback_history_user_updated_idx").on(table.userId, table.updatedAt.desc()),
        // Enforce one entry per user+imdb (shows update same entry when playing new episodes)
        uniqueIndex("playback_history_user_imdb_idx").on(table.userId, table.imdbId),
        index("playback_history_imdb_idx").on(table.imdbId),
    ]
);

// Trakt-specific metadata for a search-history entry.
// Future providers slot in here as new members of the union (kind: "file", "query", etc.)
export type TraktSearchMetadata = {
    kind: "trakt";
    type: "movie" | "show";
    slug?: string;
    imdbId?: string;
    year?: number;
    rating?: number;
    posterUrl?: string;
    subtitle?: string;
};

export type SearchHistoryMetadata = TraktSearchMetadata;

// Search history table — provider-agnostic. Stores items the user clicked through
// from a search result so they can be re-surfaced as recent picks.
export const searchHistory = pgTable(
    "search_history",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),

        // Polymorphic identity — uniqueness is (user, provider, providerId)
        provider: text("provider").notNull(), // "trakt" | future: "file" | "source" | "query"
        providerId: text("provider_id").notNull(), // stringified id within provider

        title: text("title").notNull(),

        metadata: jsonb("metadata").$type<SearchHistoryMetadata>().notNull(),

        updatedAt: timestamp("updated_at").notNull().defaultNow(),
    },
    (table) => [
        index("search_history_user_updated_idx").on(table.userId, table.updatedAt.desc()),
        uniqueIndex("search_history_user_provider_id_idx").on(table.userId, table.provider, table.providerId),
    ]
);

export const userRelations = relations(user, ({ many, one }) => ({
    userAccounts: many(userAccounts),
    addons: many(addons),
    userSettings: one(userSettings),
    playbackHistory: many(playbackHistory),
    searchHistory: many(searchHistory),
}));

export const userAccountsRelations = relations(userAccounts, ({ one }) => ({
    user: one(user, {
        fields: [userAccounts.userId],
        references: [user.id],
    }),
}));

export const addonsRelations = relations(addons, ({ one }) => ({
    user: one(user, {
        fields: [addons.userId],
        references: [user.id],
    }),
}));

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
    user: one(user, {
        fields: [userSettings.userId],
        references: [user.id],
    }),
}));

export const playbackHistoryRelations = relations(playbackHistory, ({ one }) => ({
    user: one(user, {
        fields: [playbackHistory.userId],
        references: [user.id],
    }),
}));

export const searchHistoryRelations = relations(searchHistory, ({ one }) => ({
    user: one(user, {
        fields: [searchHistory.userId],
        references: [user.id],
    }),
}));

export type UserAccount = typeof userAccounts.$inferSelect;
export type NewUserAccount = typeof userAccounts.$inferInsert;
export type Addon = typeof addons.$inferSelect;
export type NewAddon = typeof addons.$inferInsert;
export type UserSetting = typeof userSettings.$inferSelect;
export type NewUserSetting = typeof userSettings.$inferInsert;
export type PlaybackHistory = typeof playbackHistory.$inferSelect;
export type NewPlaybackHistory = typeof playbackHistory.$inferInsert;
export type SearchHistory = typeof searchHistory.$inferSelect;
export type NewSearchHistory = typeof searchHistory.$inferInsert;
