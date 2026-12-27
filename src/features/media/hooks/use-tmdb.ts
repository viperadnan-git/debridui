import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { createTMDBClient, type TMDBEpisodeGroupDetails, type TMDBEpisodeGroupsResponse } from "@/lib/tmdb";
import { useSettingsStore } from "@/stores/settings";

const CACHE_DURATION = 24 * 60 * 60 * 1000;

function createTMDBHook<T extends unknown[], R>(
    keyParts: string[],
    fn: (client: NonNullable<ReturnType<typeof createTMDBClient>>, ...args: T) => Promise<R>,
    cacheDuration: number,
    argsEnabled?: (...args: T) => boolean
) {
    return (...args: T): UseQueryResult<R> => {
        const apiKey = useSettingsStore((state) => state.get("tmdbApiKey"));

        return useQuery({
            queryKey: ["tmdb", ...keyParts, ...args],
            queryFn: async () => {
                const client = createTMDBClient(apiKey);
                if (!client) {
                    throw new Error("TMDB API key is not configured. Please add your API key in Settings.");
                }
                return fn(client, ...args);
            },
            staleTime: cacheDuration,
            enabled: !!apiKey && (argsEnabled ? argsEnabled(...args) : true),
        });
    };
}

export const useTMDBSeriesEpisodeGroups = createTMDBHook<[number], TMDBEpisodeGroupsResponse>(
    ["series", "episode-groups"],
    (client, seriesId) => client.getTVSeriesEpisodeGroups(seriesId),
    CACHE_DURATION,
    (seriesId) => !!seriesId
);

export const useTMDBEpisodeGroupDetails = createTMDBHook<[string], TMDBEpisodeGroupDetails>(
    ["episode-group", "details"],
    (client, groupId) => client.getEpisodeGroupDetails(groupId),
    CACHE_DURATION,
    (groupId) => !!groupId
);
