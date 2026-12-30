"use server";

import { and, desc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { cache } from "react";
import { v7 as uuidv7 } from "uuid";
import type { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db/drizzle";
import { playbackHistory } from "@/lib/db/schema";
import { getPosterUrl } from "@/lib/media/images";
import { recordPlaybackSchema, removePlaybackSchema } from "@/lib/schemas";
import { requireUser } from "@/lib/session";

export async function recordPlayback(input: z.infer<typeof recordPlaybackSchema>) {
    const user = await requireUser();

    const validated = recordPlaybackSchema.parse(input);
    const { imdbId, type, media, tvParams } = validated;

    const posterUrl = getPosterUrl(media.images);

    try {
        await db
            .insert(playbackHistory)
            .values({
                id: uuidv7(),
                userId: user.id,
                imdbId,
                type,
                title: media.title,
                year: media.year || null,
                posterUrl,
                season: tvParams?.season || null,
                episode: tvParams?.episode || null,
                updatedAt: new Date(),
            })
            .onConflictDoUpdate({
                target: [playbackHistory.userId, playbackHistory.imdbId],
                set: {
                    season: tvParams?.season || null,
                    episode: tvParams?.episode || null,
                    updatedAt: new Date(),
                },
            });

        return { success: true };
    } catch (error) {
        console.error("Failed to record playback:", error);
        throw new Error("Failed to record playback");
    }
}

/** Newest first. A database trigger limits how many are kept */
export const getPlaybackHistory = cache(async () => {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return [];
    }

    try {
        const entries = await db
            .select()
            .from(playbackHistory)
            .where(eq(playbackHistory.userId, session.user.id))
            .orderBy(desc(playbackHistory.updatedAt));

        return entries;
    } catch (error) {
        console.error("Failed to fetch playback history:", error);
        return [];
    }
});

export async function removeFromPlaybackHistory(input: z.infer<typeof removePlaybackSchema>) {
    const user = await requireUser();

    const { imdbId } = removePlaybackSchema.parse(input);

    try {
        await db
            .delete(playbackHistory)
            .where(and(eq(playbackHistory.userId, user.id), eq(playbackHistory.imdbId, imdbId)));

        return { success: true };
    } catch (error) {
        console.error("Failed to remove playback entry:", error);
        throw new Error("Failed to remove playback entry");
    }
}

export async function clearPlaybackHistory() {
    const user = await requireUser();

    try {
        await db.delete(playbackHistory).where(eq(playbackHistory.userId, user.id));

        return { success: true };
    } catch (error) {
        console.error("Failed to clear playback history:", error);
        throw new Error("Failed to clear playback history");
    }
}
