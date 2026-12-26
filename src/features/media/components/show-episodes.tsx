"use client";

import { StarIcon } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { memo, useCallback, useMemo, useState } from "react";
import { SectionDivider } from "@/components/layout/section-divider";
import { Badge } from "@/components/ui/badge";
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
import { SeasonPicker } from "./season-picker";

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
                {!!season?.rating && (
                    <span className="flex items-center gap-1">
                        <StarIcon className="size-3.5 fill-brand text-brand" aria-hidden />
                        <span className="sr-only">Season rating</span>
                        {season.rating.toFixed(1)}
                    </span>
                )}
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
                    key={episode.ids.tmdb}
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
            {Array.from({ length: count }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                <EpisodeSkeleton key={i} />
            ))}
        </div>
    );
}

function PickerSkeleton() {
    return (
        <div className="flex gap-2 overflow-hidden py-1">
            {Array.from({ length: 4 }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                <Skeleton key={i} className="h-9 w-24 shrink-0 rounded-full" />
            ))}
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
    const { data: episodes, isLoading } = useTraktShowEpisodes(mediaId, selectedSeason);

    return (
        <>
            <EpisodesHeading count={episodes?.length ?? season?.episode_count} isLoading={isLoading} season={season} />
            {isLoading ? (
                <EpisodeListSkeleton count={Math.min(season?.episode_count || 10, 20)} />
            ) : (
                !!episodes?.length && (
                    <EpisodeList
                        key={selectedSeason}
                        episodes={episodes.map((ep) => ({ ...ep, season: selectedSeason }))}
                        imdbId={media.ids?.imdb}
                        showMedia={media}
                    />
                )
            )}
        </>
    );
});

export const ShowEpisodes = memo(function ShowEpisodes({ media, mediaId }: ShowEpisodesProps) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const searchParams = useSearchParams();
    const seasonParam = searchParams.get("season");
    const groupParam = searchParams.get("group");
    const partParam = searchParams.get("part");
    const [selectedGroup, setSelectedGroup] = useState<string>(groupParam || "default");
    const [selectedGroupIndex, setSelectedGroupIndex] = useState<number>(partParam ? parseInt(partParam, 10) : 0);
    const { data: seasons, isLoading: seasonsLoading } = useTraktShowSeasons(mediaId);

    const { data: history, isLoading: historyLoading } = usePlaybackHistory();
    const watching = history?.find((entry) => entry.imdbId === media?.ids?.imdb)?.season ?? undefined;
    // Until the seasons arrive, guess, so the episodes can load alongside them
    const selectedSeason =
        pickSeason(seasons ?? [], seasonParam, watching)?.number ?? (Number(seasonParam) || watching || 1);
    // Without a season in the URL, wait to know which one they are watching instead of jumping to it
    const isPicking = !seasonParam && historyLoading;

    const { data: episodeGroups } = useTMDBSeriesEpisodeGroups(media?.ids?.tmdb ?? 0);
    const { data: groupDetails } = useTMDBEpisodeGroupDetails(selectedGroup !== "default" ? selectedGroup : "");

    const handleSeasonChange = useCallback(
        (season: number) => {
            const params = new URLSearchParams(searchParams.toString());
            params.set("season", season.toString());
            router.replace(`?${params.toString()}`, { scroll: false });
        },
        [searchParams, router]
    );

    const handleGroupChange = useCallback(
        (group: string) => {
            setSelectedGroup(group);
            setSelectedGroupIndex(0);
            // The menu sits under the list, which starts over
            document.getElementById("seasons")?.scrollIntoView();
            const params = new URLSearchParams(searchParams.toString());
            if (group === "default") {
                params.delete("group");
                params.delete("part");
            } else {
                params.set("group", group);
                params.delete("part");
            }
            router.replace(`?${params.toString()}`, { scroll: false });
        },
        [searchParams, router]
    );

    const handleGroupIndexChange = useCallback(
        (index: number) => {
            setSelectedGroupIndex(index);
            const params = new URLSearchParams(searchParams.toString());
            if (index === 0) {
                params.delete("part");
            } else {
                params.set("part", index.toString());
            }
            router.replace(`?${params.toString()}`, { scroll: false });
        },
        [searchParams, router]
    );

    // Filter out "specials" group (order 0)
    const filteredGroups = useMemo(() => groupDetails?.groups.filter((g) => g.order !== 0), [groupDetails]);

    // Pre-map TMDB episodes to TraktEpisode format for the selected group
    const groupEpisodes = useMemo(() => {
        const group = filteredGroups?.[selectedGroupIndex];
        return group?.episodes.map((ep, i) => tmdbEpisodeToTrakt(ep, group.order, i));
    }, [filteredGroups, selectedGroupIndex]);

    const prefetchSeason = (season: string) =>
        queryClient.prefetchQuery({
            queryKey: ["trakt", "season", "episodes", mediaId, Number(season)],
            queryFn: () => traktClient.getShowEpisodes(mediaId, Number(season)),
            staleTime: 24 * 60 * 60 * 1000,
        });

    const groupItems = [
        { value: "default", label: "Default order" },
        ...(episodeGroups?.results ?? []).map(({ id, name }) => ({ value: id, label: name })),
    ];

    return (
        <section id="seasons" className="space-y-4 scroll-mt-16">
            {selectedGroup === "default" ? (
                <>
                    {seasonsLoading || isPicking ? (
                        <PickerSkeleton />
                    ) : (
                        !!seasons?.length && (
                            <SeasonPicker
                                seasons={seasons.map(({ number }) => ({
                                    value: String(number),
                                    label: seasonName(number),
                                }))}
                                value={String(selectedSeason)}
                                onValueChange={(season) => handleSeasonChange(Number(season))}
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
            ) : !filteredGroups ? (
                <>
                    <PickerSkeleton />
                    <EpisodesHeading isLoading />
                    <EpisodeListSkeleton />
                </>
            ) : (
                <>
                    {filteredGroups.length > 1 && (
                        <SeasonPicker
                            seasons={filteredGroups.map((group, index) => ({
                                value: String(index),
                                label: group.name,
                            }))}
                            value={String(selectedGroupIndex)}
                            onValueChange={(index) => handleGroupIndexChange(Number(index))}
                        />
                    )}
                    <EpisodesHeading count={groupEpisodes?.length} />
                    {media && groupEpisodes && (
                        <EpisodeList
                            key={selectedGroupIndex}
                            episodes={groupEpisodes}
                            imdbId={media.ids?.imdb}
                            showMedia={media}
                        />
                    )}
                </>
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
