"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { v7 as uuidv7 } from "uuid";
import { z } from "zod";
import { db } from "@/lib/db/drizzle";
import { addons } from "@/lib/db/schema";
import { addonOrderUpdateSchema, addonSchema } from "@/lib/schemas";
import { requireUser } from "@/lib/session";
import type { CreateAddon } from "@/types";

/**
 * Get all user addons from database
 */
export async function getUserAddons() {
    const user = await requireUser();

    const userAddons = await db.select().from(addons).where(eq(addons.userId, user.id)).orderBy(addons.order);

    return userAddons;
}

/**
 * Add a new addon
 */
export async function addAddon(data: CreateAddon) {
    const user = await requireUser();

    const validated = addonSchema.parse(data);

    // Calculate next order atomically
    const [maxOrder] = await db
        .select({ max: sql<number>`COALESCE(MAX(${addons.order}), -1)` })
        .from(addons)
        .where(eq(addons.userId, user.id));

    const newOrder = (maxOrder?.max ?? -1) + 1;
    const newId = uuidv7();

    await db.insert(addons).values({
        id: newId,
        userId: user.id,
        name: validated.name,
        url: validated.url,
        enabled: validated.enabled,
        order: newOrder,
    });

    revalidatePath("/", "layout");

    return {
        id: newId,
        name: validated.name,
        url: validated.url,
        enabled: validated.enabled,
        order: newOrder,
    };
}

/**
 * Remove an addon
 */
export async function removeAddon(addonId: string) {
    const user = await requireUser();

    const validatedId = z.string().min(1, "Addon ID is required").parse(addonId);

    await db.delete(addons).where(and(eq(addons.id, validatedId), eq(addons.userId, user.id)));

    revalidatePath("/", "layout");
    return { success: true };
}

/**
 * Toggle addon enabled status
 */
export async function toggleAddon(addonId: string, enabled: boolean) {
    const user = await requireUser();

    const validatedId = z.string().min(1, "Addon ID is required").parse(addonId);
    const validatedEnabled = z.boolean({ error: "Enabled must be a boolean" }).parse(enabled);

    await db
        .update(addons)
        .set({ enabled: validatedEnabled })
        .where(and(eq(addons.id, validatedId), eq(addons.userId, user.id)));

    revalidatePath("/", "layout");
    return { success: true };
}

/**
 * Update addon orders (for reordering)
 */
export async function updateAddonOrders(updates: { id: string; order: number }[]) {
    const user = await requireUser();

    const validated = addonOrderUpdateSchema.parse(updates);

    if (validated.length) {
        const rows = validated.map(({ id, order }) => sql`(${id}::uuid, ${order}::integer)`);
        // One statement, so addons can swap places without breaking the unique order midway
        await db.execute(sql`
            UPDATE "addons" SET "order" = "new"."order"
            FROM (VALUES ${sql.join(rows, sql`, `)}) AS "new" ("id", "order")
            WHERE "addons"."id" = "new"."id" AND "addons"."user_id" = ${user.id}
        `);
    }

    revalidatePath("/", "layout");
    return { success: true };
}
