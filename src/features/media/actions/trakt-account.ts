"use server";

import { symmetricDecrypt } from "better-auth/crypto";
import { and, desc, eq, isNull, lt, ne } from "drizzle-orm";
import { headers } from "next/headers";
import { auth, revokeTrakt } from "@/lib/auth";
import { TRAKT_EXPIRY_MARGIN_MS, TRAKT_PROVIDER } from "@/lib/constants";
import { db } from "@/lib/db/drizzle";
import { account } from "@/lib/db/schema";
import { requireUser } from "@/lib/session";

export type TraktConnection =
    | { status: "connected"; token: string; expiresAt: number }
    | { status: "disconnected" }
    /** Trakt no longer accepts the connection; only the user can renew it */
    | { status: "expired" }
    /** Another request is renewing the token; ask again in a moment */
    | { status: "renewing" };

/** How long one request has to renew the token before another may try */
const RENEWAL_MS = 15_000;

const findTraktAccounts = (userId: string) =>
    db
        .select()
        .from(account)
        .where(and(eq(account.userId, userId), eq(account.providerId, TRAKT_PROVIDER)))
        // Connecting again updates the row, so this is the one they connected last
        .orderBy(desc(account.updatedAt));

const isRefusedByTrakt = (error: unknown) =>
    error instanceof Error && (error.cause as { error?: string } | undefined)?.error === "invalid_grant";

/** `rejected` is a token that Trakt refused before it was due to expire */
export async function getTraktConnection(rejected?: string): Promise<TraktConnection> {
    const user = await requireUser();
    const [trakt] = await findTraktAccounts(user.id);
    if (!trakt) return { status: "disconnected" };

    // The user is known, so without headers Better Auth does not look the session up again
    const body = { accountId: trakt.id, userId: user.id };
    const expiresAt = trakt.accessTokenExpiresAt?.getTime() ?? 0;

    if (expiresAt > Date.now() + TRAKT_EXPIRY_MARGIN_MS) {
        try {
            const { accessToken } = await auth.api.getAccessToken({ body });
            if (accessToken !== rejected) return { status: "connected", token: accessToken, expiresAt };
        } catch (error) {
            // Nothing is fetched here, so it was encrypted with another secret: only connecting again helps
            console.error("Failed to read the Trakt token:", error);
            return { status: "expired" };
        }
    }
    if (!trakt.refreshToken) return { status: "expired" };
    try {
        const { secretConfig } = await auth.$context;
        await symmetricDecrypt({ key: secretConfig, data: trakt.refreshToken });
    } catch (error) {
        console.error("Failed to read the Trakt refresh token:", error);
        return { status: "expired" };
    }

    // A refresh token works once, so only the request that wins this update may use it
    const isSameToken = trakt.accessToken ? eq(account.accessToken, trakt.accessToken) : isNull(account.accessToken);
    const [claimed] = await db
        .update(account)
        .set({ updatedAt: new Date() })
        .where(and(eq(account.id, trakt.id), isSameToken, lt(account.updatedAt, new Date(Date.now() - RENEWAL_MS))))
        .returning({ id: account.id });
    if (!claimed) return { status: "renewing" };

    try {
        const renewed = await auth.api.refreshToken({ body });
        if (!renewed.accessToken) throw new Error("Trakt sent no token");
        return {
            status: "connected",
            token: renewed.accessToken,
            expiresAt: renewed.accessTokenExpiresAt?.getTime() ?? 0,
        };
    } catch (error) {
        if (!isRefusedByTrakt(error)) throw error;
        // Unless the user has connected again meanwhile
        await db
            .update(account)
            .set({ refreshToken: null, accessTokenExpiresAt: null })
            .where(and(eq(account.id, trakt.id), eq(account.refreshToken, trakt.refreshToken)));
        return { status: "expired" };
    }
}

/** `revoked` is false when Trakt still lists the app among the user's connected ones */
export async function disconnectTrakt(): Promise<{ status: "only-sign-in" } | { status: "done"; revoked: boolean }> {
    const user = await requireUser();
    const [otherSignIn] = await db
        .select({ id: account.id })
        .from(account)
        .where(and(eq(account.userId, user.id), ne(account.providerId, TRAKT_PROVIDER)))
        .limit(1);
    if (!otherSignIn) return { status: "only-sign-in" };

    const requestHeaders = await headers();
    const revoked = await revokeTrakt(user.id);
    for (const { id } of await findTraktAccounts(user.id)) {
        await auth.api.unlinkAccount({ body: { accountId: id }, headers: requestHeaders });
    }

    return { status: "done", revoked };
}
