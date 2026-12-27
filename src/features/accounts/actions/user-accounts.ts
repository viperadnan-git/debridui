"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { v7 as uuidv7 } from "uuid";
import { z } from "zod";
import { db } from "@/lib/db/drizzle";
import { userAccounts } from "@/lib/db/schema";
import { createAccountSchema } from "@/lib/schemas";
import { requireUser } from "@/lib/session";
import type { CreateAccount } from "@/types";

/** Returns the API keys, as the browser calls the debrids itself */
export async function getUserAccounts() {
    const user = await requireUser();

    const accounts = await db.select().from(userAccounts).where(eq(userAccounts.userId, user.id));

    return accounts;
}

export async function addUserAccount(data: CreateAccount) {
    const user = await requireUser();

    const validated = createAccountSchema.parse(data);

    const existing = await db
        .select()
        .from(userAccounts)
        .where(
            and(
                eq(userAccounts.userId, user.id),
                eq(userAccounts.apiKey, validated.apiKey),
                eq(userAccounts.type, validated.type)
            )
        );

    if (existing.length > 0) {
        return existing[0];
    }

    const [account] = await db
        .insert(userAccounts)
        .values({
            id: uuidv7(),
            userId: user.id,
            apiKey: validated.apiKey,
            type: validated.type,
            name: validated.name,
        })
        .returning();

    revalidatePath("/", "layout");
    return account;
}

export async function removeUserAccount(accountId: string) {
    const user = await requireUser();

    const validatedId = z.string().min(1, "Debrid ID is required").parse(accountId);

    const result = await db
        .delete(userAccounts)
        .where(and(eq(userAccounts.id, validatedId), eq(userAccounts.userId, user.id)))
        .returning({ id: userAccounts.id });

    if (result.length === 0) {
        throw new Error("Debrid not found or unauthorized");
    }

    revalidatePath("/", "layout");
    return { success: true };
}
