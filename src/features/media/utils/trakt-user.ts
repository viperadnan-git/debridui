import type {
    MediaIds,
    MediaType,
    SeasonEpisodes,
    TraktMedia,
    TraktMediaItem,
    TraktShowProgress,
    WatchCount,
} from "@/lib/trakt";
import { titleKey } from "./media-key";
import { getRegularSeasons } from "./seasons";

export const isInWatchlist = (items: TraktMediaItem[], title: TraktMediaItem) =>
    items.some((item) => titleKey(item) === titleKey(title));

export const setInWatchlist = (
    items: TraktMediaItem[],
    { type, media, listed }: { type: MediaType; media: TraktMedia; listed: boolean }
): TraktMediaItem[] => {
    const title = { [type]: media };
    const others = items.filter((item) => titleKey(item) !== titleKey(title));
    return listed ? [title, ...others] : others;
};

export const setUserRating = (
    ratings: Record<number, number>,
    { id, rating }: { id: number; rating: number | null }
): Record<number, number> => {
    const { [id]: _, ...others } = ratings;
    return rating === null ? others : { ...others, [id]: rating };
};

type Watched = Record<string, WatchCount>;

export const getWatchCount = (watched: Watched, { trakt, imdb }: MediaIds = {}): WatchCount =>
    watched[trakt ?? ""] ?? watched[imdb ?? ""] ?? { aired: 1, completed: 0 };

/** Nothing has aired of some series, which is not the same as having finished them */
export const isFinished = ({ aired, completed }: WatchCount) => completed > 0 && completed >= aired;

export const setMovieWatched = (
    movies: Watched,
    { ids: { trakt, imdb } = {}, watched }: { ids?: MediaIds; watched: boolean; watchedAt?: string }
): Watched => {
    const { [trakt ?? ""]: _trakt, [imdb ?? ""]: _imdb, ...others } = movies;
    if (!watched) return others;
    const count = { aired: 1, completed: 1 };
    return { ...others, ...(trakt && { [trakt]: count }), ...(imdb && { [imdb]: count }) };
};

export const getWatchedLabel = ({ aired, completed }: WatchCount) => {
    if (!isFinished({ aired, completed })) return `${completed} of ${aired} watched`;
    return aired === 1 ? "Watched" : `All ${aired} watched`;
};

export const getWatchedEpisodes = (progress: TraktShowProgress | undefined, season: number) =>
    new Set(
        progress?.seasons
            .find(({ number }) => number === season)
            ?.episodes.filter(({ completed }) => completed)
            .map(({ number }) => number)
    );

/** What is left of the regular seasons, or of those up to and including one episode. Trakt lists only what has aired */
export const getUnwatched = (
    progress: TraktShowProgress | undefined,
    until = { season: Number.POSITIVE_INFINITY, number: 0 }
): SeasonEpisodes[] =>
    getRegularSeasons(progress?.seasons ?? [])
        .filter(({ number }) => number <= until.season)
        .map(({ number: season, episodes }) => ({
            season,
            episodes: episodes
                .filter(({ number, completed }) => !completed && (season < until.season || number <= until.number))
                .map(({ number }) => number),
        }))
        .filter(({ episodes }) => episodes.length > 0);

/** Where to go on: the first unwatched episode after the furthest watched one, else one they skipped */
export function getNextEpisode(progress?: TraktShowProgress) {
    const episodes = getRegularSeasons(progress?.seasons ?? []).flatMap(({ number: season, episodes }) =>
        episodes.map(({ number: episode, completed }) => ({ season, episode, completed }))
    );
    const furthest = episodes.findLastIndex(({ completed }) => completed);
    if (furthest < 0) return undefined;
    return episodes[furthest + 1] ?? episodes.find(({ completed }) => !completed);
}

export const countEpisodes = (seasons: SeasonEpisodes[]) =>
    seasons.reduce((count, { episodes }) => count + episodes.length, 0);

/** Midday, so that it is the same day nearly everywhere. Undefined when it is not out */
export const getReleaseTime = (released?: string) => {
    const time = released && `${released.slice(0, 10)}T12:00:00.000Z`;
    return time && Date.parse(time) <= Date.now() ? time : undefined;
};

interface EpisodesChange {
    seasons: SeasonEpisodes[];
    watched: boolean;
    /** Watched when each aired, not now */
    onRelease?: boolean;
}

export const setEpisodesWatched = (
    progress: TraktShowProgress,
    { seasons, watched }: EpisodesChange
): TraktShowProgress => ({
    ...progress,
    seasons: progress.seasons.map((entry) => {
        const changed = seasons.find(({ season }) => season === entry.number)?.episodes;
        if (!changed) return entry;
        const episodes = entry.episodes.map((episode) =>
            changed.includes(episode.number) ? { ...episode, completed: watched } : episode
        );
        return { ...entry, episodes };
    }),
});
