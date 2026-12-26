import { type TraktMediaItem, traktClient } from "@/lib/trakt";
import { formatLocalizedDate } from "@/lib/utils";

interface TraktList {
    title: string;
    fetch: (limit: number, page: number) => Promise<TraktMediaItem[]>;
    /** Line under each poster */
    caption?: (item: TraktMediaItem) => string;
}

export const getReleaseDate = ({ movie, show }: TraktMediaItem) => movie?.released ?? show?.first_aired;

export const releaseDate = (item: TraktMediaItem) =>
    formatLocalizedDate(getReleaseDate(item)) ?? "Date to be announced";

/** Each has its own page at `/discover/<id>` */
export const TRAKT_LISTS = {
    "watched-series": {
        title: "Most watched series this week",
        fetch: (limit, page) => traktClient.getMostWatchedShows("weekly", limit, page),
    },
    "watched-films": {
        title: "Most watched films this week",
        fetch: (limit, page) => traktClient.getMostWatchedMovies("weekly", limit, page),
    },
    "trending-series": {
        title: "Trending series",
        fetch: (limit, page) => traktClient.getTrendingShows(limit, page),
    },
    "trending-films": {
        title: "Trending films",
        fetch: (limit, page) => traktClient.getTrendingMovies(limit, page),
    },
    "upcoming-series": {
        title: "Most anticipated series",
        fetch: (limit, page) => traktClient.getAnticipatedShows(limit, page),
        caption: releaseDate,
    },
    "upcoming-films": {
        title: "Most anticipated films",
        fetch: (limit, page) => traktClient.getAnticipatedMovies(limit, page),
        caption: releaseDate,
    },
    "popular-series": {
        title: "Popular series",
        fetch: (limit, page) => traktClient.getPopularShows(limit, page),
    },
    "popular-films": {
        title: "Popular films",
        fetch: (limit, page) => traktClient.getPopularMovies(limit, page),
    },
} satisfies Record<string, TraktList>;

export type TraktListId = keyof typeof TRAKT_LISTS;

export const getTraktList = (id: TraktListId): TraktList => TRAKT_LISTS[id];
export const isTraktListId = (id: string): id is TraktListId => Object.hasOwn(TRAKT_LISTS, id);
