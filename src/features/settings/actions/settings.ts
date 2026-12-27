"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, upsertUserSettings } from "@/lib/db/drizzle";
import { userSettings } from "@/lib/db/schema";
import { serverSettingsSchema } from "@/lib/schemas";
import { requireUser } from "@/lib/session";
import type { ServerSettings } from "@/types";

/**
 * Get user settings from database
 */
export async function getUserSettings(): Promise<ServerSettings | null> {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return null;
    }

    try {
        const result = await db.select().from(userSettings).where(eq(userSettings.userId, session.user.id)).limit(1);

        return (result[0]?.settings as ServerSettings) ?? null;
    } catch (error) {
        console.error("Failed to fetch user settings:", error);
        return null;
    }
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
