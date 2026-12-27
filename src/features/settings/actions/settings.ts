"use server";

import { eq } from "drizzle-orm";
import { db, upsertUserSettings } from "@/lib/db/drizzle";
import { userSettings } from "@/lib/db/schema";
import { serverSettingsSchema } from "@/lib/schemas";
import { requireUser } from "@/lib/session";
import type { ServerSettings } from "@/types";

/**
 * Get user settings from database, empty when none were saved
 */
export async function getUserSettings(): Promise<ServerSettings> {
    const user = await requireUser();

    const [row] = await db.select().from(userSettings).where(eq(userSettings.userId, user.id)).limit(1);

    return (row?.settings as ServerSettings) ?? {};
}

/**
 * Save user settings to database (upsert with JSONB merge)
 */
export async function saveUserSettings(input: Partial<ServerSettings>) {
    const user = await requireUser();

    const updates = serverSettingsSchema.partial().parse(input);

    try {
        await upsertUserSettings(db, user.id, updates);

        return { success: true };
    } catch (error) {
        console.error("Failed to save user settings:", error);
        throw new Error("Failed to save user settings");
    }
}
