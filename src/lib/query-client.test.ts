import { expect, jest, mock, test } from "bun:test";
import { dehydrate, type MutationState, QueryClient } from "@tanstack/react-query";
import type { PersistedClient } from "@tanstack/react-query-persist-client";
import { DebridAuthError, DebridError, DebridRateLimitError } from "./debrid/types";
import { debridRetry, persistOptions, retryDelay } from "./query-client";

test("debridRetry stops on auth errors, long waits and the limit", () => {
    const retry = debridRetry(2);
    expect(retry(1, new DebridError("x"))).toBe(true);
    expect(retry(2, new DebridError("x"))).toBe(false);
    expect(retry(0, new DebridAuthError("x"))).toBe(false);
    expect(retry(0, new DebridRateLimitError("x", undefined, 60))).toBe(true);
    expect(retry(0, new DebridRateLimitError("x", undefined, 61))).toBe(false);
});

test("retryDelay follows Retry-After, else backs off", () => {
    expect(retryDelay(0, new DebridRateLimitError("x", undefined, 5))).toBe(5000);
    // An HTTP-date Retry-After parses to NaN
    expect(retryDelay(1, new DebridRateLimitError("x", undefined, Number.NaN))).toBe(2000);
    expect(retryDelay(10, new Error("x"))).toBe(30_000);
});

test("saves the cache once for many changes, with the last one", () => {
    const set = mock(async () => {});
    mock.module("idb-keyval", () => ({ set, get: async () => {}, del: async () => {} }));
    jest.useFakeTimers();
    const change = (timestamp: number) => ({ timestamp }) as PersistedClient;

    for (const n of [1, 2, 3]) persistOptions.persister.persistClient(change(n));
    expect(set).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1000);
    expect(set.mock.calls as unknown[]).toEqual([["DEBRIDUI_CACHE", change(3)]]);

    persistOptions.persister.persistClient(change(4));
    jest.advanceTimersByTime(1000);
    expect(set).toHaveBeenCalledTimes(2);
    jest.useRealTimers();
});

test("changes still waiting are not saved: they come back unable to run, and block later ones", () => {
    const client = new QueryClient();
    client.getMutationCache().build(client, { scope: { id: "x" } }, {
        status: "pending",
        isPaused: true,
    } as MutationState);
    expect(dehydrate(client, persistOptions.dehydrateOptions).mutations).toEqual([]);
    expect(dehydrate(client).mutations).toHaveLength(1);
});

test("a query marked private is not saved", () => {
    const client = new QueryClient();
    client.setQueryDefaults(["token"], { meta: { persist: false } });
    client.setQueryData(["token"], "secret");
    client.setQueryData(["list"], []);
    expect(dehydrate(client, persistOptions.dehydrateOptions).queries.map((query) => query.queryKey)).toEqual([
        ["list"],
    ]);
});
