"use client";

import { PlayIcon, SkipForwardIcon, XIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { memo } from "react";
import { ArtPlaceholder } from "@/components/art-placeholder";
import { ScrollCarouselItem } from "@/components/scroll-carousel";
import { SkeletonText, SkeletonTile } from "@/components/skeletons";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
    confirmClearPlaybackHistory,
    useClearPlaybackHistory,
    usePlaybackHistory,
    useRemoveFromPlaybackHistory,
} from "@/features/media/hooks/use-playback-history";
import { mediaQuery, seasonEpisodesQuery, showSeasonsQuery } from "@/features/media/hooks/use-trakt";
import { useTraktAccount, useTraktUpNext } from "@/features/media/hooks/use-trakt-user";
import { isRequestMatch, type StreamingRequest, useStreamingStore } from "@/features/media/stores/streaming";
import { type ContinueWatchingItem, mergeContinueWatching } from "@/features/media/utils/continue-watching";
import { getRegularSeasons } from "@/features/media/utils/seasons";
import { useInView } from "@/hooks/use-in-view";
import type { TvSearchParams } from "@/lib/addons/types";
import { getBackdropUrl, resolveImageUrl } from "@/lib/media/images";
import type { TraktEpisode } from "@/lib/trakt";
import { MediaRow } from "./media-row";

const episodeLabel = ({ season, episode }: TvSearchParams) => `S${season} E${episode}`;

function useNextEpisode(
    imdbId: string,
    type: "movie" | "show",
    season: number | null,
    episode: number | null,
    enabled: boolean
): TvSearchParams | null {
    const { data: seasons } = useQuery({
        ...showSeasonsQuery(imdbId),
        enabled: enabled && type === "show" && !!season && !!episode,
    });

    if (!seasons || !season || !episode) return null;

    const regularSeasons = getRegularSeasons(seasons);
    const current = regularSeasons.find((s) => s.number === season);
    if (!current) return null;

    if (episode < (current.aired_episodes ?? 0)) {
        return { season, episode: episode + 1 };
    }

    const next = regularSeasons.find((s) => s.number > season && (s.aired_episodes ?? 0) > 0);
    if (next) return { season: next.number, episode: 1 };

    return null;
}

/** The image is an episode still for series, landscape artwork for films */
function useEntryDetails(
    { imdbId, type, season, episode }: ContinueWatchingEntryProps["entry"],
    details: TraktEpisode | undefined,
    enabled: boolean
) {
    const { data: episodes } = useQuery({
        ...seasonEpisodesQuery(imdbId, season ?? 0),
        enabled: enabled && type === "show" && !!season && !details?.images?.screenshot?.length,
    });
    const { data: movie } = useQuery({
        ...mediaQuery(imdbId, "movie"),
        enabled: enabled && type === "movie",
    });

    const current = episodes?.find((e) => e.number === episode) ?? details;
    const still = current?.images?.screenshot?.[0];
    return {
        image: still ? resolveImageUrl(still) : getBackdropUrl(movie?.images),
        episodeTitle: current?.title,
        runtime: (movie ?? current)?.runtime,
        episodes,
    };
}

interface ContinueWatchingEntryProps extends ContinueWatchingItem {
    play: (request: StreamingRequest) => void;
    onRemove: (imdbId: string) => void;
}

const ContinueWatchingEntry = memo(function ContinueWatchingEntry({
    entry,
    next: details,
    play,
    onRemove,
}: ContinueWatchingEntryProps) {
    const tvParams = entry.season && entry.episode ? { season: entry.season, episode: entry.episode } : undefined;

    const { ref, inView } = useInView<HTMLElement>();
    const { image, episodeTitle, runtime, episodes } = useEntryDetails(entry, details, inView);
    const nextEpisode = useNextEpisode(entry.imdbId, entry.type, entry.season, entry.episode, inView && !details);
    const isLoading = useStreamingStore((s) => isRequestMatch(s.activeRequest, { ...entry, tvParams }));

    const playRequest: StreamingRequest = {
        imdbId: entry.imdbId,
        type: entry.type,
        tvParams,
        runtime,
        media: {
            title: entry.title,
            year: entry.year || undefined,
            ids: { imdb: entry.imdbId },
            images: entry.posterUrl ? { poster: [entry.posterUrl] } : undefined,
        },
    };

    const handlePlayNext = () => {
        if (!nextEpisode) return;
        const next = episodes?.find((e) => e.season === nextEpisode.season && e.number === nextEpisode.episode);
        play({ ...playRequest, tvParams: nextEpisode, runtime: next?.runtime ?? playRequest.runtime });
    };

    const artwork = image ?? entry.posterUrl;
    const label = tvParams && episodeLabel(tvParams);
    const href = `/${entry.type}s/${entry.imdbId}${tvParams ? `?season=${tvParams.season}#seasons` : ""}`;

    return (
        <article ref={ref} className="w-60 space-y-2 sm:w-72 lg:w-80">
            <Button
                variant="ghost"
                disabled={isLoading}
                onClick={() => play(playRequest)}
                aria-label={`${details ? "Play" : "Resume"} ${entry.title}${label ? ` ${label}` : ""}`}
                className="group/play h-auto w-full overflow-hidden rounded-lg border-0 bg-card p-0">
                <AspectRatio ratio={16 / 9} className="w-full">
                    {artwork ? (
                        <img
                            key={artwork}
                            src={artwork}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="size-full animate-in object-cover transition-transform duration-500 ease-out fade-in-0 group-hover/play:scale-105"
                        />
                    ) : (
                        <ArtPlaceholder />
                    )}
                    <span className="absolute inset-0 m-auto flex size-11 items-center justify-center rounded-full bg-black/60 text-white transition-colors group-hover/play:bg-black/80">
                        {isLoading ? <Spinner /> : <PlayIcon aria-hidden />}
                    </span>
                </AspectRatio>
            </Button>
            <div className="flex items-start gap-1">
                <Link href={href} className="min-w-0 flex-1 rounded-sm outline-none focus-ring">
                    <h3 className="truncate leading-snug font-medium">{entry.title}</h3>
                    <p className="truncate text-sm text-muted-foreground">
                        {label ? (
                            <>
                                <span className="text-foreground tabular-nums">{label}</span> {episodeTitle}
                            </>
                        ) : (
                            entry.year
                        )}
                    </p>
                </Link>
                {nextEpisode && (
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={isLoading}
                        onClick={handlePlayNext}
                        aria-label={`Play next episode, ${episodeLabel(nextEpisode)}`}>
                        <SkipForwardIcon />
                    </Button>
                )}
                {/* A series from Trakt would come back */}
                {!details && (
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        className="-mr-2 text-muted-foreground"
                        onClick={() => onRemove(entry.imdbId)}
                        aria-label={`Remove ${entry.title} from Continue watching`}>
                        <XIcon weight="bold" />
                    </Button>
                )}
            </div>
        </article>
    );
});

function ContinueWatchingEntrySkeleton() {
    return (
        <SkeletonTile aspect="aspect-video" className="w-60 sm:w-72 lg:w-80">
            <div>
                <SkeletonText className="w-3/5 leading-snug" />
                <SkeletonText className="w-2/5 text-sm" />
            </div>
        </SkeletonTile>
    );
}

/** What they played here and the next episodes on Trakt, in one row */
export function ContinueWatching() {
    const { data: history, isPending } = usePlaybackHistory();
    const { isConnected } = useTraktAccount();
    const { data: upNext, error } = useTraktUpNext();
    const play = useStreamingStore((s) => s.play);
    const { mutate: removeEntry } = useRemoveFromPlaybackHistory();
    const { mutate: clearAll } = useClearPlaybackHistory();
    const handleRemove = (imdbId: string) => removeEntry({ imdbId });

    const traktError = isConnected && !upNext ? error : null;
    const items = mergeContinueWatching(history, isConnected ? upNext : undefined).slice(0, 20);
    // What they played here does not wait for Trakt
    const isLoading = isPending || (!items.length && isConnected && !upNext && !error);

    return (
        <MediaRow
            title="Continue watching"
            note={traktError && items.length ? "Trakt could not be loaded" : undefined}
            isLoading={isLoading}
            error={traktError}
            skeleton={<ContinueWatchingEntrySkeleton />}
            action={
                !isLoading &&
                !!history?.length && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="-mr-3 text-muted-foreground"
                        onClick={async () => (await confirmClearPlaybackHistory()) && clearAll()}>
                        Clear all
                    </Button>
                )
            }>
            {items.map(({ entry, next }) => (
                <ScrollCarouselItem key={entry.imdbId}>
                    <ContinueWatchingEntry entry={entry} next={next} play={play} onRemove={handleRemove} />
                </ScrollCarouselItem>
            ))}
        </MediaRow>
    );
}
