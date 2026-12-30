import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { useUserSettings } from "@/features/settings/hooks/use-user-settings";
import { createTMDBClient, type TMDBEpisodeGroupDetails, type TMDBEpisodeGroupsResponse } from "@/lib/tmdb";

const CACHE_DURATION = 24 * 60 * 60 * 1000;

function createTMDBHook<T extends unknown[], R>(
    keyParts: string[],
    fn: (client: NonNullable<ReturnType<typeof createTMDBClient>>, ...args: T) => Promise<R>
) {
    return (...args: T): UseQueryResult<R> => {
        const apiKey = useUserSettings().data?.tmdb_api_key;

        return useQuery({
            queryKey: ["tmdb", ...keyParts, ...args],
            queryFn: async () => {
                const client = createTMDBClient(apiKey);
                if (!client) {
                    throw new Error("TMDB API key is not configured. Please add your API key in Settings.");
                }
                return fn(client, ...args);
            },
            staleTime: CACHE_DURATION,
            enabled: !!apiKey && args.every(Boolean),
        });
    };
}

export const useTMDBSeriesEpisodeGroups = createTMDBHook<[number], TMDBEpisodeGroupsResponse>(
    ["series", "episode-groups"],
    (client, seriesId) => client.getTVSeriesEpisodeGroups(seriesId)
);

export const useTMDBEpisodeGroupDetails = createTMDBHook<[string], TMDBEpisodeGroupDetails>(
    ["episode-group", "details"],
    (client, groupId) => client.getEpisodeGroupDetails(groupId)
);
