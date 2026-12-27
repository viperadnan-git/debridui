"use client";

import { CalendarBlankIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { memo, useMemo } from "react";
import { EmptyState } from "@/components/empty-state";
import { SectionDivider } from "@/components/layout/section-divider";
import { SkeletonRepeat } from "@/components/skeletons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ItemGroup } from "@/components/ui/item";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlaybackHistory } from "@/features/media/hooks/use-playback-history";
import { useTMDBEpisodeGroupDetails, useTMDBSeriesEpisodeGroups } from "@/features/media/hooks/use-tmdb";
import { useTraktShowEpisodes, useTraktShowSeasons } from "@/features/media/hooks/use-trakt";
import { pickSeason } from "@/features/media/utils/seasons";
import type { TMDBEpisodeGroupEpisode } from "@/lib/tmdb";
import { type TraktEpisode, type TraktImages, type TraktMedia, type TraktSeason, traktClient } from "@/lib/trakt";
import { formatYear } from "@/lib/utils";
import { EpisodeCard, EpisodeSkeleton } from "./episode-card";
import { PillPicker, PillPickerSkeleton } from "./pill-picker";
import { Rating } from "./rating";

const PARAMS = {
    /** A number, or `latest` */
    season: parseAsString,
    group: parseAsString.withDefault("default"),
    part: parseAsInteger.withDefault(0),
};

interface ShowEpisodesProps {
    media?: TraktMedia;
    mediaId: string;
}

const seasonName = (number: number) => (number === 0 ? "Specials" : `Season ${number}`);

function EpisodesHeading({ count, isLoading, season }: { count?: number; isLoading?: boolean; season?: TraktSeason }) {
    return (
        <div className="flex items-center gap-2.5 tabular-nums">
            <SectionDivider label="Episodes" />
            {count ? (
                <Badge variant="secondary">{count}</Badge>
            ) : (
                isLoading && <Skeleton className="h-5 w-8 rounded-full" />
            )}
            <div className="ml-auto flex items-center gap-2.5 text-sm text-muted-foreground">
                {season?.first_aired && <span>{formatYear(season.first_aired)}</span>}
                {season?.first_aired && !!season.rating && (
                    <Separator orientation="vertical" className="h-3.5 data-vertical:self-center" />
                )}
                <Rating fallback={season?.rating} quiet />
            </div>
        </div>
    );
}

function EpisodeList({
    episodes,
    imdbId,
    showMedia,
}: {
    episodes: TraktEpisode[];
    imdbId?: string;
    showMedia: TraktMedia;
}) {
    const { data: history } = usePlaybackHistory();
    const last = history?.find((entry) => entry.imdbId === imdbId);

    return (
        <ItemGroup className="-mx-4 w-auto animate-in gap-1 fade-in-0 duration-300">
            {episodes.map((episode) => (
                <EpisodeCard
                    key={episode.number}
                    episode={episode}
                    imdbId={imdbId}
                    showMedia={showMedia}
                    isLastPlayed={!!last?.episode && last.season === episode.season && last.episode === episode.number}
                />
            ))}
        </ItemGroup>
    );
}

function EpisodeListSkeleton({ count = 10 }: { count?: number }) {
    return (
        <div className="-mx-4 flex flex-col gap-1">
            <SkeletonRepeat count={count}>
                <EpisodeSkeleton />
            </SkeletonRepeat>
        </div>
    );
}

function tmdbEpisodeToTrakt(episode: TMDBEpisodeGroupEpisode, seasonOrder: number, index: number): TraktEpisode {
    return {
        season: seasonOrder,
        number: index + 1,
        title: episode.name,
        ids: { trakt: 0, slug: "", tmdb: episode.id },
        // Only screenshot is used by EpisodeCard
        images: episode.still_path
            ? ({ screenshot: [`image.tmdb.org/t/p/w500${episode.still_path}`] } as TraktImages)
            : undefined,
        overview: episode.overview,
        first_aired: episode.air_date,
        runtime: episode.runtime || undefined,
        rating: episode.vote_average,
    };
}

const EpisodesSection = memo(function EpisodesSection({
    selectedSeason,
    season,
    mediaId,
    media,
}: {
    selectedSeason: number;
    season?: TraktSeason;
    mediaId: string;
    media: TraktMedia;
}) {
    const { data: episodes, isPending, isError, refetch } = useTraktShowEpisodes(mediaId, selectedSeason);
    // Trakt lists a season as soon as it is announced, before it has episodes
    const isLoading = isPending && season?.episode_count !== 0;

    return (
        <>
            <EpisodesHeading count={episodes?.length ?? season?.episode_count} isLoading={isLoading} season={season} />
            {episodes?.length ? (
                <EpisodeList
                    key={selectedSeason}
                    episodes={episodes.map((ep) => ({ ...ep, season: selectedSeason }))}
                    imdbId={media.ids?.imdb}
                    showMedia={media}
                />
            ) : isLoading ? (
                <EpisodeListSkeleton count={Math.min(season?.episode_count || 10, 20)} />
            ) : isError ? (
                <EmptyState
                    icon={<WarningCircleIcon />}
                    title="Could not load the episodes"
                    description="Trakt did not answer. Try again in a moment.">
                    <Button variant="outline" className="h-11 sm:h-9" onClick={() => refetch()}>
                        Try again
                    </Button>
                </EmptyState>
            ) : (
                <EmptyState
                    icon={<CalendarBlankIcon />}
                    title="No episodes yet"
                    description={`Trakt does not list any episodes for ${seasonName(selectedSeason)} yet.`}
                />
            )}
        </>
    );
});

/** The seasons as Trakt has them */
function SeasonEpisodes({ media, mediaId }: ShowEpisodesProps) {
    const queryClient = useQueryClient();
    const [{ season: seasonParam }, setParams] = useQueryStates(PARAMS);
    const { data: seasons, isLoading: seasonsLoading } = useTraktShowSeasons(mediaId);

    const { data: history, isLoading: historyLoading } = usePlaybackHistory();
    const watching = history?.find((entry) => entry.imdbId === media?.ids?.imdb)?.season ?? undefined;
    // Until the seasons arrive, guess, so the episodes can load alongside them
    const selectedSeason =
        pickSeason(seasons ?? [], seasonParam, watching)?.number ?? (Number(seasonParam) || watching || 1);
    // Without a season in the URL, wait to know which one they are watching instead of jumping to it
    const isPicking = !seasonParam && historyLoading;

    const prefetchSeason = (season: string) =>
        queryClient.prefetchQuery({
            queryKey: ["trakt", "season", "episodes", mediaId, Number(season)],
            queryFn: () => traktClient.getShowEpisodes(mediaId, Number(season)),
            staleTime: 24 * 60 * 60 * 1000,
        });

    return (
        <>
            {seasonsLoading || isPicking ? (
                <PillPickerSkeleton />
            ) : (
                !!seasons?.length && (
                    <PillPicker
                        label="Season"
                        items={seasons.map(({ number }) => ({
                            value: String(number),
                            label: seasonName(number),
                        }))}
                        value={String(selectedSeason)}
                        onValueChange={(season) => setParams({ season })}
                        onPrefetch={prefetchSeason}
                    />
                )
            )}
            {media && !isPicking ? (
                <EpisodesSection
                    selectedSeason={selectedSeason}
                    season={seasons?.find((s) => s.number === selectedSeason)}
                    mediaId={mediaId}
                    media={media}
                />
            ) : (
                <>
                    <EpisodesHeading isLoading />
                    <EpisodeListSkeleton />
                </>
            )}
        </>
    );
}

/** Another order of the episodes, from TMDB */
function GroupEpisodes({ groupId, media }: { groupId: string; media?: TraktMedia }) {
    const [{ part }, setParams] = useQueryStates(PARAMS);
    const { data: groupDetails, isLoading } = useTMDBEpisodeGroupDetails(groupId);

    // Filter out "specials" group (order 0)
    const groups = useMemo(() => groupDetails?.groups.filter((g) => g.order !== 0), [groupDetails]);

    // Pre-map TMDB episodes to TraktEpisode format for the selected group
    const episodes = useMemo(() => {
        const group = groups?.[part];
        return group?.episodes.map((ep, i) => tmdbEpisodeToTrakt(ep, group.order, i));
    }, [groups, part]);

    // Without a TMDB key it never loads
    if (!groups && !isLoading) {
        return (
            <>
                <EpisodesHeading />
                <EmptyState
                    icon={<WarningCircleIcon />}
                    title="Could not load this episode order"
                    description="It comes from TMDB. Check your TMDB key in Settings, or use the default order.">
                    <Button
                        variant="outline"
                        className="h-11 sm:h-9"
                        onClick={() => setParams({ group: null, part: null })}>
                        Use default order
                    </Button>
                </EmptyState>
            </>
        );
    }

    if (!groups) {
        return (
            <>
                <PillPickerSkeleton />
                <EpisodesHeading isLoading />
                <EpisodeListSkeleton />
            </>
        );
    }

    return (
        <>
            {groups.length > 1 && (
                <PillPicker
                    label="Season"
                    items={groups.map((group, index) => ({ value: String(index), label: group.name }))}
                    value={String(part)}
                    onValueChange={(index) => setParams({ part: Number(index) })}
                />
            )}
            <EpisodesHeading count={episodes?.length} />
            {media && episodes && (
                <EpisodeList key={part} episodes={episodes} imdbId={media.ids?.imdb} showMedia={media} />
            )}
        </>
    );
}

export const ShowEpisodes = memo(function ShowEpisodes({ media, mediaId }: ShowEpisodesProps) {
    const [{ group: selectedGroup }, setParams] = useQueryStates(PARAMS);
    const { data: episodeGroups } = useTMDBSeriesEpisodeGroups(media?.ids?.tmdb ?? 0);

    const handleGroupChange = (group: string) => {
        // The menu sits under the list, which starts over
        document.getElementById("seasons")?.scrollIntoView();
        setParams({ group, part: null });
    };

    const groupItems = [
        { value: "default", label: "Default order" },
        ...(episodeGroups?.results ?? []).map(({ id, name }) => ({ value: id, label: name })),
    ];

    return (
        <section id="seasons" className="space-y-4 scroll-mt-16">
            {selectedGroup === "default" ? (
                <SeasonEpisodes media={media} mediaId={mediaId} />
            ) : (
                <GroupEpisodes groupId={selectedGroup} media={media} />
            )}

            {(selectedGroup !== "default" || !!episodeGroups?.results?.length) && (
                <Select
                    items={groupItems}
                    value={selectedGroup}
                    onValueChange={(value) => value && handleGroupChange(value)}>
                    <SelectTrigger size="sm" className="ml-auto max-w-48" aria-label="Episode order">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            {groupItems.map(({ value, label }) => (
                                <SelectItem key={value} value={value}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            )}
        </section>
    );
});
