import { ScrollCarouselItem } from "@/components/scroll-carousel";
import { ContinueWatchingEntry, ContinueWatchingEntrySkeleton } from "@/features/media/components/continue-watching";
import { MediaRow } from "@/features/media/components/media-row";
import { MediaSection } from "@/features/media/components/media-section";
import { usePlaybackHistory } from "@/features/media/hooks/use-playback-history";
import {
    useTraktAccount,
    useTraktRecommendations,
    useTraktUpNext,
    useTraktWatchlist,
} from "@/features/media/hooks/use-trakt-user";
import { useStreamingStore } from "@/features/media/stores/streaming";
import { useInView } from "@/hooks/use-in-view";
import { getPosterUrl } from "@/lib/media/images";
import type { MediaType } from "@/lib/trakt";
import { CatalogRow } from "./catalog-row";

/** The next episode of each series on Trakt, except those already under Continue watching */
export function UpNextRow() {
    const { ref, inView } = useInView<HTMLDivElement>();
    const { isConnected } = useTraktAccount();
    const { data, error } = useTraktUpNext(inView);
    const { data: history } = usePlaybackHistory();
    const play = useStreamingStore((s) => s.play);

    const entries = data?.flatMap(({ show, progress: { next_episode: next } }) => {
        const imdbId = show.ids?.imdb;
        if (!imdbId || !next || history?.some((entry) => entry.imdbId === imdbId)) return [];
        const entry = {
            imdbId,
            type: "show" as const,
            title: show.title,
            year: show.year,
            posterUrl: getPosterUrl(show.images) ?? null,
            season: next.season,
            episode: next.number,
        };
        return { entry, next };
    });

    return (
        <CatalogRow id="up-next" ref={ref}>
            {isConnected && (
                <MediaRow
                    title="Up next"
                    isLoading={!data && !error}
                    error={data ? null : error}
                    skeleton={<ContinueWatchingEntrySkeleton />}>
                    {entries?.map(({ entry, next }) => (
                        <ScrollCarouselItem key={entry.imdbId}>
                            <ContinueWatchingEntry entry={entry} details={next} play={play} />
                        </ScrollCarouselItem>
                    ))}
                </MediaRow>
            )}
        </CatalogRow>
    );
}

export function WatchlistRow() {
    const { ref, inView } = useInView<HTMLDivElement>();
    const { isConnected } = useTraktAccount();
    const { data, error } = useTraktWatchlist(inView);

    return (
        <CatalogRow id="watchlist" ref={ref}>
            {isConnected && (
                <MediaSection
                    title="Your watchlist"
                    href="/watchlist"
                    keepWatched
                    items={data?.slice(0, 20)}
                    isLoading={!data && !error}
                    error={data ? null : error}
                />
            )}
        </CatalogRow>
    );
}

export function RecommendedRow({ type, title }: { type: MediaType; title: string }) {
    const { ref, inView } = useInView<HTMLDivElement>();
    const { isConnected } = useTraktAccount();
    const { data, error } = useTraktRecommendations(type, inView);

    return (
        <CatalogRow id={`recommended-${type}`} ref={ref}>
            {isConnected && (
                <MediaSection title={title} items={data} isLoading={!data && !error} error={data ? null : error} />
            )}
        </CatalogRow>
    );
}
