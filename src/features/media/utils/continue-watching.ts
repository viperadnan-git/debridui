import type { PlaybackHistory } from "@/lib/db/schema";
import { getPosterUrl } from "@/lib/media/images";
import type { TraktEpisode, TraktShowProgress, TraktUpNextItem } from "@/lib/trakt";

export interface ContinueWatchingItem {
    entry: Omit<PlaybackHistory, "id" | "userId">;
    /** The next episode on Trakt; without it, the entry is what they last played here */
    next?: TraktEpisode;
}

type EpisodePosition = Pick<PlaybackHistory, "season" | "episode">;

/** Whether Trakt knows better than the last play here where the user is in a series */
export const isTraktAhead = (
    played: EpisodePosition & { updatedAt: Date },
    next: EpisodePosition,
    { last_watched_at, last_episode: last }: Pick<TraktShowProgress, "last_watched_at" | "last_episode"> = {}
) => {
    const seasons = (next.season ?? 0) - (played.season ?? 0);
    const episodes = (next.episode ?? 0) - (played.episode ?? 0);
    // They marked an earlier episode
    if (seasons < 0 || (seasons === 0 && episodes < 0)) return false;
    return (
        new Date(last_watched_at ?? 0) > played.updatedAt ||
        // They finished what they played, even if they marked it with an older date
        (seasons === 0 && episodes === 1) ||
        (last?.season === played.season && last?.number === played.episode)
    );
};

/** Newest first, with each title once: a series is where the user was last, here or on Trakt */
export function mergeContinueWatching(
    history: PlaybackHistory[] = [],
    upNext: TraktUpNextItem[] = []
): ContinueWatchingItem[] {
    const items = new Map<string, ContinueWatchingItem>(history.map((entry) => [entry.imdbId, { entry }]));

    for (const { show, progress } of upNext) {
        const { next_episode: next, last_watched_at } = progress;
        const imdbId = show.ids?.imdb;
        if (!imdbId || !next) continue;
        const position = { season: next.season, episode: next.number };
        const played = items.get(imdbId)?.entry;
        if (played && !isTraktAhead(played, position, progress)) continue;
        const watchedAt = new Date(last_watched_at ?? 0);
        items.set(imdbId, {
            entry: {
                imdbId,
                type: "show",
                title: show.title,
                year: show.year ?? null,
                posterUrl: getPosterUrl(show.images),
                ...position,
                updatedAt: played && played.updatedAt > watchedAt ? played.updatedAt : watchedAt,
            },
            next,
        });
    }

    return [...items.values()].sort((a, b) => b.entry.updatedAt.getTime() - a.entry.updatedAt.getTime());
}
