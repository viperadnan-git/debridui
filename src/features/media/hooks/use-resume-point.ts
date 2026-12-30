import { getNextEpisode } from "@/features/media/utils/trakt-user";
import type { TraktMedia } from "@/lib/trakt";
import { usePlaybackHistory } from "./use-playback-history";
import { useTraktAccount, useTraktShowProgress } from "./use-trakt-user";

/** Where the user is in a series. The playback history keeps only their latest titles; Trakt knows the rest */
export function useResumePoint(media?: TraktMedia) {
    const { data: history, isPending } = usePlaybackHistory();
    const { isConnected } = useTraktAccount();
    const { data: progress, isLoading } = useTraktShowProgress(media?.ids?.trakt ?? 0);
    const last = history?.find(({ imdbId }) => imdbId === media?.ids?.imdb);
    const played = last?.season && last.episode ? { season: last.season, episode: last.episode } : undefined;

    return {
        played,
        /** On Trakt */
        next: getNextEpisode(progress),
        isPending: isPending || (!played && isConnected && (!media || isLoading)),
    };
}
