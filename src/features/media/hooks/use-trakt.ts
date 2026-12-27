import { type UseQueryResult, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { getTraktList, type TraktListId } from "@/features/media/utils/lists";
import { isTraktRefusal, TraktError, traktClient } from "@/lib/trakt";

// Cache duration constants
const CACHE_DURATION = {
    STANDARD: 6 * 60 * 60 * 1000, // 6 hours
    LONG: 24 * 60 * 60 * 1000, // 24 hours
} as const;

/** React Query's three tries, except for what Trakt does not have */
const retry = (failureCount: number, error: Error) => failureCount < 3 && !isTraktRefusal(error);

// Generic Trakt query hook factory
function createTraktHook<T extends unknown[], R>(
    keyParts: string[],
    fn: (...args: T) => Promise<R>,
    cacheDuration: number
) {
    return (...args: T): UseQueryResult<R> => {
        return useQuery({
            queryKey: ["trakt", ...keyParts, ...args],
            queryFn: () => fn(...args),
            staleTime: cacheDuration,
            retry,
        });
    };
}

/** The first 20 titles of a list, for a row */
export function useTraktList(list: TraktListId, enabled: boolean) {
    return useQuery({
        queryKey: ["trakt", "row", list],
        queryFn: () => getTraktList(list).fetch(20, 1),
        staleTime: CACHE_DURATION.STANDARD,
        enabled,
    });
}

export function useTraktBoxOfficeMovies(enabled: boolean) {
    return useQuery({
        queryKey: ["trakt", "movies", "boxoffice"],
        queryFn: () => traktClient.getBoxOfficeMovies(),
        staleTime: CACHE_DURATION.STANDARD,
        enabled,
    });
}

export const useTraktMostSearched = createTraktHook(
    ["most-searched"],
    (limit: number) => traktClient.getMostSearched(limit),
    CACHE_DURATION.STANDARD
);

const LIST_PAGE_SIZE = 42;

/** A whole list, page by page */
export function useTraktListPages(list: TraktListId) {
    return useInfiniteQuery({
        queryKey: ["trakt", "list", list],
        queryFn: ({ pageParam }) => getTraktList(list).fetch(LIST_PAGE_SIZE, pageParam),
        initialPageParam: 1,
        getNextPageParam: (last, pages) => (last.length === 0 ? undefined : pages.length + 1),
        staleTime: CACHE_DURATION.STANDARD,
        // Titles move between pages while someone scrolls, so the same one can come twice
        select: ({ pages }) => [
            ...new Map(pages.flat().map((item) => [(item.movie ?? item.show)?.ids?.trakt, item])).values(),
        ],
    });
}

export const showSeasonsQuery = (slug: string) => ({
    queryKey: ["trakt", "show", "seasons", slug],
    queryFn: () => traktClient.getShowSeasons(slug),
    staleTime: CACHE_DURATION.LONG,
    retry,
});

export const seasonEpisodesQuery = (slug: string, season: number) => ({
    queryKey: ["trakt", "season", "episodes", slug, season],
    queryFn: () => traktClient.getShowEpisodes(slug, season),
    staleTime: CACHE_DURATION.LONG,
    retry,
});

export const mediaQuery = (id: string, type?: "movie" | "show") => ({
    queryKey: ["trakt", "media", id, type],
    queryFn: () => (type === "movie" ? traktClient.getMovie(id) : traktClient.getShow(id)),
    staleTime: CACHE_DURATION.LONG,
    retry,
});

export const useTraktShowSeasons = (slug: string) => useQuery(showSeasonsQuery(slug));

export const useTraktSeasonEpisodes = (slug: string, season: number) => useQuery(seasonEpisodesQuery(slug, season));

// Combined hooks
export function useTraktTrendingMixed(limit = 20) {
    return useQuery({
        queryKey: ["trakt", "mixed", "trending", limit],
        queryFn: () => traktClient.getTrendingMixed(limit),
        staleTime: CACHE_DURATION.STANDARD,
    });
}

// Fetch media by id. When `type` is known (slug routes) it hits the type-specific
// endpoint directly; when omitted (IMDb id routes) a single id-lookup resolves
// both the type and the media.
export function useTraktMedia({ id, type }: { id: string; type?: "movie" | "show" }) {
    const direct = useQuery({
        ...mediaQuery(id, type),
        enabled: !!id && !!type,
    });

    const lookup = useQuery({
        queryKey: ["trakt", "lookup", "imdb", id],
        queryFn: () => traktClient.idLookup("imdb", id),
        staleTime: CACHE_DURATION.LONG,
        retry,
        enabled: !!id && !type,
    });

    if (type) {
        return { media: direct.data, type, error: direct.error, refetch: direct.refetch };
    }

    const result = lookup.data?.[0];
    const resolvedType = result?.type as "movie" | "show" | undefined;
    const media = result?.movie ?? result?.show;
    const notFound = lookup.isSuccess && !media;
    return {
        media,
        type: resolvedType,
        error: lookup.error ?? (notFound ? new TraktError("Title not found", 404) : null),
        refetch: lookup.refetch,
    };
}

export function useTraktPeople(id: string, type: "movies" | "shows" = "movies") {
    return useQuery({
        queryKey: ["trakt", "people", id, type],
        queryFn: () => traktClient.getPeople(id, type),
        staleTime: CACHE_DURATION.LONG,
        retry,
    });
}

export const useTraktRelated = createTraktHook(
    ["related"],
    (id: string, type: "movies" | "shows") => traktClient.getRelated(id, type),
    CACHE_DURATION.LONG
);

export const useTraktVideos = createTraktHook(
    ["videos"],
    (id: string, type: "movies" | "shows") => traktClient.getVideos(id, type),
    CACHE_DURATION.LONG
);

export const useTraktRatings = createTraktHook(
    ["ratings"],
    (id: string, type: "movies" | "shows") => traktClient.getRatings(id, type),
    CACHE_DURATION.LONG
);

export const useTraktNextEpisode = createTraktHook(
    ["show", "next-episode"],
    (id: string) => traktClient.getNextEpisode(id),
    CACHE_DURATION.STANDARD
);

export const useTraktPerson = createTraktHook(
    ["person"],
    (slug: string) => traktClient.getPerson(slug),
    CACHE_DURATION.LONG
);

export const useTraktPersonMovies = createTraktHook(
    ["person", "movies"],
    (slug: string) => traktClient.getPersonMovies(slug),
    CACHE_DURATION.LONG
);

export const useTraktPersonShows = createTraktHook(
    ["person", "shows"],
    (slug: string) => traktClient.getPersonShows(slug),
    CACHE_DURATION.LONG
);
