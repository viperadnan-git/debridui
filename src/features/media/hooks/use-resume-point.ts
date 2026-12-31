import { isTraktAhead } from "@/features/media/utils/continue-watching";
import { getNextEpisode } from "@/features/media/utils/trakt-user";
import type { TraktMedia } from "@/lib/trakt";
import { usePlaybackHistory } from "./use-playback-history";
import { useTraktShowProgress } from "./use-trakt-user";

/** Where the user is in a series. The playback history keeps only their latest titles; Trakt knows the rest */
export function useResumePoint(media?: TraktMedia) {
    const { data: history, isPending } = usePlaybackHistory();
    const { data: progress } = useTraktShowProgress(media);
    const last = history?.find(({ imdbId }) => imdbId === media?.ids?.imdb);
    const next = getNextEpisode(progress);
    const { season, episode } = last ?? {};
    const isAhead = last && next && isTraktAhead(last, next, progress);

    return {
        /** Unless they have been further on Trakt since */
        played: season && episode && !isAhead ? { season, episode } : undefined,
        /** On Trakt */
        next,
        /** The page does not wait for Trakt, whose answer may change the rest */
        isPending,
        isTraktKnown: !!progress,
    };
}
