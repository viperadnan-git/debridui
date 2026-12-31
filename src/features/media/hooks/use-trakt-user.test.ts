import { beforeEach, expect, mock, test } from "bun:test";
import { QueryClient } from "@tanstack/react-query";
import { authAccountsQuery } from "@/features/auth/hooks/use-sign-in-methods";
import { TraktError } from "@/lib/trakt";
import { asUser } from "./use-trakt-user";

const account = (id: string, providerId: string, day: number) => ({
    id,
    providerId,
    accountId: id,
    userId: "user",
    scopes: [],
    createdAt: new Date(0),
    updatedAt: new Date(2026, 0, day),
});

const getAccessToken = mock();
const refreshToken = mock();
mock.module("@/lib/auth-client", () => ({ authClient: { getAccessToken, refreshToken } }));
let client: QueryClient;

beforeEach(() => {
    getAccessToken.mockReset();
    let count = 0;
    getAccessToken.mockImplementation(async () => ({
        data: { accessToken: `token-${++count}`, accessTokenExpiresAt: new Date(Date.now() + 3_600_000) },
        error: null,
    }));
    client = new QueryClient();
    client.setQueryData(authAccountsQuery.queryKey, [
        account("google", "google", 3),
        account("old", "trakt", 1),
        account("new", "trakt", 2),
    ]);
});

test("asks once for the token of the Trakt account connected last", async () => {
    expect(await asUser(client, async (token) => token)).toBe("token-1");
    expect(await asUser(client, async (token) => token)).toBe("token-1");
    expect(getAccessToken.mock.calls).toEqual([[{ accountId: "new" }]]);
});

test("tries once more with the latest token when Trakt refuses it", async () => {
    const request = mock(async (token: string) => {
        if (token === "token-1") throw new TraktError("refused", 401);
        return token;
    });
    expect(await asUser(client, request)).toBe("token-2");

    request.mockImplementation(async () => {
        throw new TraktError("refused", 401);
    });
    request.mockClear();
    await expect(asUser(client, request)).rejects.toThrow("refused");
    expect(request).toHaveBeenCalledTimes(2);
});

test("does not ask without a Trakt account", async () => {
    client.setQueryDefaults(["trakt-user"], { retryDelay: 0 });
    client.setQueryData(authAccountsQuery.queryKey, []);
    await expect(asUser(client, async (token) => token)).rejects.toThrow("Connect Trakt");
    expect(getAccessToken).not.toHaveBeenCalled();
});

test("renews a token that Trakt refuses before its time", async () => {
    getAccessToken.mockImplementation(async () => ({ data: { accessToken: "revoked" }, error: null }));
    refreshToken.mockImplementation(async () => ({ data: { accessToken: "renewed" }, error: null }));
    const request = async (token: string) => {
        if (token === "revoked") throw new TraktError("refused", 401);
        return token;
    };
    expect(await asUser(client, request)).toBe("renewed");
    expect(refreshToken.mock.calls).toEqual([[{ accountId: "new" }]]);
});
