"use client";

import { useQuery } from "@tanstack/react-query";
import { Play, SkipForward, X } from "lucide-react";
import Link from "next/link";
import { memo, useCallback, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ScrollCarouselItem } from "@/components/scroll-carousel";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useUserAddons } from "@/features/addons/hooks/use-addons";
import {
    useClearPlaybackHistory,
    usePlaybackHistory,
    useRemoveFromPlaybackHistory,
} from "@/features/media/hooks/use-playback-history";
import { type StreamingRequest, useStreamingStore } from "@/features/media/stores/streaming";
import type { Addon, TvSearchParams } from "@/lib/addons/types";
import type { PlaybackHistory } from "@/lib/db/schema";
import { getBackdropUrl, resolveImageUrl } from "@/lib/media/images";
import { traktClient } from "@/lib/trakt";
import { ArtPlaceholder } from "./art-placeholder";
import { MediaRow } from "./media-row";

const episodeLabel = ({ season, episode }: TvSearchParams) => `S${season} E${episode}`;

function isRequestMatch(
    activeRequest: StreamingRequest | null,
    entry: Pick<StreamingRequest, "imdbId" | "type" | "tvParams">
): boolean {
    if (!activeRequest) return false;
    return (
        activeRequest.imdbId === entry.imdbId &&
        activeRequest.type === entry.type &&
        activeRequest.tvParams?.season === entry.tvParams?.season &&
        activeRequest.tvParams?.episode === entry.tvParams?.episode
    );
}

function useNextEpisode(
    imdbId: string,
    type: "movie" | "show",
    season: number | null,
    episode: number | null
): TvSearchParams | null {
    const { data: seasons } = useQuery({
        queryKey: ["trakt", "show", "seasons", imdbId],
        queryFn: () => traktClient.getShowSeasons(imdbId),
        staleTime: 24 * 60 * 60 * 1000,
        enabled: type === "show" && !!season && !!episode,
    });

    return useMemo(() => {
        if (!seasons || !season || !episode) return null;

        const regularSeasons = seasons.filter((s) => s.number > 0).sort((a, b) => a.number - b.number);
        const current = regularSeasons.find((s) => s.number === season);
        if (!current) return null;

        if (episode < (current.aired_episodes ?? 0)) {
            return { season, episode: episode + 1 };
        }

        const next = regularSeasons.find((s) => s.number > season && (s.aired_episodes ?? 0) > 0);
        if (next) return { season: next.number, episode: 1 };

        return null;
    }, [seasons, season, episode]);
}

/** Episode still for series, landscape artwork for films */
function useEntryArtwork({ imdbId, type, season, episode }: PlaybackHistory) {
    const { data: episodes } = useQuery({
        queryKey: ["trakt", "season", "episodes", imdbId, season],
        queryFn: () => traktClient.getShowEpisodes(imdbId, season!),
        staleTime: 24 * 60 * 60 * 1000,
        enabled: type === "show" && !!season,
    });
    const { data: movie } = useQuery({
        queryKey: ["trakt", "media", imdbId, "movie"],
        queryFn: () => traktClient.getMovie(imdbId),
        staleTime: 24 * 60 * 60 * 1000,
        enabled: type === "movie",
    });

    const current = episodes?.find((e) => e.number === episode);
    const still = current?.images?.screenshot?.[0];
    return { image: still ? resolveImageUrl(still) : getBackdropUrl(movie?.images), episodeTitle: current?.title };
}

interface ContinueWatchingEntryProps {
    entry: PlaybackHistory;
    play: (request: StreamingRequest, addons: Addon[]) => void;
    addons: Addon[];
    activeRequest: StreamingRequest | null;
    isAddonsLoading: boolean;
    onRemove: (imdbId: string) => void;
}

const ContinueWatchingEntry = memo(function ContinueWatchingEntry({
    entry,
    play,
    addons,
    activeRequest,
    isAddonsLoading,
    onRemove,
}: ContinueWatchingEntryProps) {
    const tvParams = useMemo(
        () => (entry.season && entry.episode ? { season: entry.season, episode: entry.episode } : undefined),
        [entry.season, entry.episode]
    );

    const nextEpisode = useNextEpisode(entry.imdbId, entry.type, entry.season, entry.episode);
    const isLoading = isAddonsLoading || isRequestMatch(activeRequest, { ...entry, tvParams });

    const playRequest = useMemo<StreamingRequest>(
        () => ({
            imdbId: entry.imdbId,
            type: entry.type,
            tvParams,
            media: {
                title: entry.title,
                year: entry.year || undefined,
                ids: { imdb: entry.imdbId },
                images: entry.posterUrl ? { poster: [entry.posterUrl] } : undefined,
            },
        }),
        [entry.imdbId, entry.type, entry.title, entry.year, entry.posterUrl, tvParams]
    );

    const handlePlay = useCallback(() => play(playRequest, addons), [play, playRequest, addons]);

    const handlePlayNext = useCallback(() => {
        if (!nextEpisode) return;
        play({ ...playRequest, tvParams: nextEpisode }, addons);
    }, [play, playRequest, nextEpisode, addons]);

    const handleRemove = useCallback(() => onRemove(entry.imdbId), [onRemove, entry.imdbId]);

    const { image, episodeTitle } = useEntryArtwork(entry);
    const artwork = image ?? entry.posterUrl;
    const label = tvParams && episodeLabel(tvParams);
    const href = `/${entry.type}s/${entry.imdbId}${tvParams ? `?season=${tvParams.season}#seasons` : ""}`;

    return (
        <article className="w-60 space-y-2 py-1 sm:w-72 lg:w-80">
            <Button
                variant="ghost"
                disabled={isLoading}
                onClick={handlePlay}
                aria-label={`Resume ${entry.title}${label ? ` ${label}` : ""}`}
                className="group/play h-auto w-full overflow-hidden rounded-lg border-0 bg-card p-0">
                <AspectRatio ratio={16 / 9}>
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
                        {isLoading ? <Spinner /> : <Play className="fill-current" aria-hidden />}
                    </span>
                </AspectRatio>
            </Button>
            <div className="flex items-start gap-1">
                <Link href={href} className="min-h-15.5 min-w-0 flex-1 rounded-sm outline-none focus-ring">
                    <h3 className="leading-snug font-medium">{entry.title}</h3>
                    <p className="text-sm text-muted-foreground">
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
                        <SkipForward />
                    </Button>
                )}
                <Button
                    variant="ghost"
                    size="icon-sm"
                    className="-mr-2 text-muted-foreground"
                    onClick={handleRemove}
                    aria-label={`Remove ${entry.title} from Continue Watching`}>
                    <X />
                </Button>
            </div>
        </article>
    );
});

const MAX_ENTRIES = 20;

export const ContinueWatching = memo(function ContinueWatching() {
    const { data: entries = [], isPending: isHistoryLoading } = usePlaybackHistory();
    const activeRequest = useStreamingStore((s) => s.activeRequest);
    const play = useStreamingStore((s) => s.play);
    const { data: addons = [], isPending: isAddonsLoading } = useUserAddons();
    const { mutate: removeEntry } = useRemoveFromPlaybackHistory();
    const { mutate: clearAll } = useClearPlaybackHistory();
    const [confirmOpen, setConfirmOpen] = useState(false);
    const handleRemove = useCallback((imdbId: string) => removeEntry({ imdbId }), [removeEntry]);

    if (!isHistoryLoading && entries.length === 0) return null;

    return (
        <>
            <MediaRow
                title="Continue Watching"
                isLoading={isHistoryLoading}
                skeleton={
                    <div className="w-60 space-y-2 py-1 sm:w-72 lg:w-80">
                        <Skeleton className="aspect-video rounded-lg" />
                        <Skeleton className="h-15.5 w-3/5" />
                    </div>
                }
                action={
                    !isHistoryLoading && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="-mr-3 text-muted-foreground"
                            onClick={() => setConfirmOpen(true)}>
                            Clear all
                        </Button>
                    )
                }>
                {entries.slice(0, MAX_ENTRIES).map((entry) => (
                    <ScrollCarouselItem key={entry.id}>
                        <ContinueWatchingEntry
                            entry={entry}
                            play={play}
                            addons={addons}
                            activeRequest={activeRequest}
                            isAddonsLoading={isAddonsLoading}
                            onRemove={handleRemove}
                        />
                    </ScrollCarouselItem>
                ))}
            </MediaRow>
            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Clear watch history?"
                description="This will remove every title from Continue Watching. This action cannot be undone."
                confirmText="Clear all"
                variant="destructive"
                onConfirm={() => clearAll()}
            />
        </>
    );
});
