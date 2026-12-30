import { useState } from "react";
import { countEpisodes, getWatchedEpisodes } from "@/features/media/utils/trakt-user";
import type { SeasonEpisodes, TraktEpisode, TraktMedia } from "@/lib/trakt";
import { plural } from "@/lib/utils";
import { askToConfirm } from "@/stores/confirm";
import { confirmUnwatched, useSetEpisodesWatched, useTraktAccount, useTraktShowProgress } from "./use-trakt-user";

/** What the user has watched of one season, on Trakt */
export function useSeasonWatched(episodes: TraktEpisode[], media: TraktMedia) {
    const season = episodes[0]?.season ?? 0;
    const [now] = useState(Date.now);
    const { isConnected } = useTraktAccount();
    const { data: progress } = useTraktShowProgress(media.ids?.trakt ?? 0);

    const watched = getWatchedEpisodes(progress, season);
    const aired = episodes
        // Another episode order, from TMDB, has numbers of its own, which Trakt would take for other episodes
        .filter(({ ids, first_aired }) => ids.trakt && first_aired && Date.parse(first_aired) <= now)
        .map(({ number }) => number);
    const isKnown = isConnected && !!progress && aired.length > 0;

    return {
        isKnown,
        aired: { season, episodes: aired },
        // Trakt counts a second play for an episode marked twice
        unwatched: { season, episodes: aired.filter((number) => !watched.has(number)) },
        /** Undefined when it is not known or has not aired */
        isWatched: (number: number) => (isKnown && aired.includes(number) ? watched.has(number) : undefined),
    };
}

export function useMarkEpisodes(media: TraktMedia) {
    const setEpisodes = useSetEpisodesWatched(media);

    return {
        mark: async (seasons: SeasonEpisodes[], onRelease: boolean) => {
            const count = countEpisodes(seasons);
            // Taking many back later would also remove when they were watched before
            const confirmed =
                count === 1 ||
                (await askToConfirm({
                    title: `Mark ${plural(count, "episode")} watched?`,
                    description: `Your Trakt history will show them as watched ${onRelease ? "on their release dates" : "now"}.`,
                    confirmText: "Mark watched",
                }));
            if (confirmed) setEpisodes({ seasons, watched: true, onRelease });
        },
        unmark: async (seasons: SeasonEpisodes[]) => {
            const confirmed = await confirmUnwatched(plural(countEpisodes(seasons), "episode"));
            if (confirmed) setEpisodes({ seasons, watched: false });
        },
    };
}
