import { QueryClient } from "@tanstack/react-query";
import type { PersistedClient, Persister } from "@tanstack/react-query-persist-client";
import { del, get, set } from "idb-keyval";
import { QUERY_CACHE_GC_TIME, QUERY_CACHE_IDB_MAX_AGE, QUERY_CACHE_STALE_TIME } from "./constants";
import { DebridAuthError, DebridRateLimitError } from "./debrid/types";

const MAX_RETRY_AFTER_SECONDS = 60;

/** For debrid queries only: as a client default it would also turn on retries for fetchQuery and ensureQueryData. */
export const debridRetry =
    (limit = 3) =>
    (failureCount: number, error: Error) =>
        failureCount < limit &&
        !(error instanceof DebridAuthError) &&
        !(error instanceof DebridRateLimitError && (error.retryAfter ?? 0) > MAX_RETRY_AFTER_SECONDS);

/** Waits as long as the provider asks, otherwise React Query's default backoff. */
export const retryDelay = (failureCount: number, error: Error) =>
    error instanceof DebridRateLimitError && error.retryAfter
        ? error.retryAfter * 1000
        : Math.min(1000 * 2 ** failureCount, 30_000);

function createIDBPersister(idbValidKey: IDBValidKey = "reactQuery") {
    return {
        persistClient: async (client: PersistedClient) => {
            await set(idbValidKey, client);
        },
        restoreClient: async () => {
            return await get<PersistedClient>(idbValidKey);
        },
        removeClient: async () => {
            await del(idbValidKey);
        },
    } satisfies Persister;
}

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            gcTime: QUERY_CACHE_GC_TIME,
            staleTime: QUERY_CACHE_STALE_TIME,
            retryDelay,
        },
    },
});

const persister = createIDBPersister("DEBRIDUI_CACHE");
export const persistOptions = { persister, maxAge: QUERY_CACHE_IDB_MAX_AGE };
