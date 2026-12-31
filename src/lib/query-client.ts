import { defaultShouldDehydrateQuery, type Query, QueryClient } from "@tanstack/react-query";
import type { PersistedClient, Persister } from "@tanstack/react-query-persist-client";
import { del, get, set } from "idb-keyval";
import { QUERY_CACHE_GC_TIME, QUERY_CACHE_IDB_MAX_AGE, QUERY_CACHE_STALE_TIME } from "./constants";
import { DebridAuthError, DebridRateLimitError } from "./debrid/types";

const MAX_RETRY_AFTER_SECONDS = 60;

/** For debrid queries only: as a client default it would also turn on retries for `queryClient.query`. */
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

const PERSIST_INTERVAL = 1000;

function createIDBPersister(idbValidKey: IDBValidKey = "reactQuery") {
    let latest: PersistedClient;
    let timer: ReturnType<typeof setTimeout> | undefined;

    return {
        // Every query event asks for a save, and each save copies the whole cache on the main thread
        persistClient: (client: PersistedClient) => {
            latest = client;
            timer ??= setTimeout(() => {
                timer = undefined;
                set(idbValidKey, latest).catch(console.error);
            }, PERSIST_INTERVAL);
        },
        restoreClient: async () => {
            return await get<PersistedClient>(idbValidKey);
        },
        removeClient: async () => {
            clearTimeout(timer);
            timer = undefined;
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
export const persistOptions = {
    persister,
    maxAge: QUERY_CACHE_IDB_MAX_AGE,
    dehydrateOptions: {
        // Saved without their functions, they could never run, and would hold up later ones
        shouldDehydrateMutation: () => false,
        // Each text searched may hold the whole library, too much to keep on the device.
        shouldDehydrateQuery: (query: Query) =>
            defaultShouldDehydrateQuery(query) && query.queryKey[1] !== "findTorrents" && query.meta?.persist !== false,
    },
};
