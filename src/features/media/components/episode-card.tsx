"use client";

import { CaretDownIcon, PlayIcon } from "@phosphor-icons/react";
import { memo, useRef, useState } from "react";
import { ArtPlaceholder } from "@/components/art-placeholder";
import { ExpandableText } from "@/components/expandable-text";
import { SkeletonText } from "@/components/skeletons";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Item, ItemDescription, ItemMedia } from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { resolveImageUrl } from "@/lib/media/images";
import type { TraktEpisode, TraktMedia } from "@/lib/trakt";
import { cn, formatLocalizedDate, formatRuntime } from "@/lib/utils";
import { animateHeight } from "@/lib/utils/animate-height";
import { Rating } from "./rating";
import { Sources } from "./sources";
import { WatchButton } from "./watch-button";

const EPISODE_ROW =
    "relative grid items-start grid-cols-[8.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 px-4 py-3 sm:grid-cols-[13rem_minmax(0,1fr)] sm:grid-rows-[auto_1fr] sm:gap-x-4 lg:grid-cols-[2rem_15rem_minmax(0,1fr)] lg:gap-x-5";
const EPISODE_THUMBNAIL = "relative aspect-video overflow-hidden rounded-lg bg-muted/30 sm:row-span-2";

const EPISODE_FACTS = "flex items-center gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground tabular-nums sm:text-sm";

interface EpisodeCardProps {
    episode: TraktEpisode;
    imdbId?: string;
    showMedia: TraktMedia;
    isLastPlayed?: boolean;
}

export const EpisodeCard = memo(function EpisodeCard({ episode, imdbId, showMedia, isLastPlayed }: EpisodeCardProps) {
    const [isOpen, setIsOpen] = useState(false);
    const overviewRef = useRef<HTMLDivElement>(null);
    const [imgError, setImgError] = useState(false);
    const title = episode.title || `Episode ${episode.number}`;
    const isUpcoming = !!episode.first_aired && Date.parse(episode.first_aired) > Date.now();
    const screenshot = episode.images?.screenshot?.[0];

    // A closed row says how long it is, or when it airs. The rest is one tap away
    const showsDate = isUpcoming || !episode.runtime;
    const date = episode.first_aired && (
        <span>
            {isUpcoming && "Airs "}
            {formatLocalizedDate(episode.first_aired)}
        </span>
    );

    // Specials eps have season number 0, so those episodes wont work
    const tvParams = episode.season
        ? { season: episode.season, episode: episode.number, title: episode.title }
        : undefined;

    const image =
        screenshot && !imgError ? (
            <img
                onError={() => setImgError(true)}
                src={resolveImageUrl(screenshot)}
                alt=""
                className="size-full object-cover transition-transform duration-500 ease-out group-hover/thumb:scale-105"
                loading="lazy"
            />
        ) : (
            <ArtPlaceholder text={String(episode.number)} />
        );

    return (
        <Collapsible
            role="listitem"
            open={isOpen}
            onOpenChange={(open) => animateHeight(overviewRef.current, () => setIsOpen(open))}
            className={cn("transition-colors sm:rounded-xl", isOpen ? "bg-card" : "pointer-fine:hover:bg-card")}>
            <Item className={EPISODE_ROW}>
                <span
                    className={cn(
                        "hidden self-center text-center text-2xl font-semibold tabular-nums lg:row-span-2 lg:block",
                        isLastPlayed ? "text-foreground dark:text-brand" : "text-muted-foreground"
                    )}>
                    {episode.number}
                </span>

                {imdbId && !isUpcoming ? (
                    <WatchButton request={{ imdbId, type: "show", media: showMedia, tvParams }}>
                        <Button
                            variant="ghost"
                            aria-label={`Play episode ${episode.number}, ${title}`}
                            className={cn(
                                EPISODE_THUMBNAIL,
                                "group/thumb z-10 h-auto w-full border-0 p-0 has-[>svg]:p-0 data-loading:animate-pulse"
                            )}>
                            {image}
                            <span className="absolute inset-0 m-auto flex size-9 items-center justify-center rounded-full bg-black/60 text-white transition-opacity duration-300 pointer-fine:opacity-0 group-hover/thumb:opacity-100 group-focus-visible/thumb:opacity-100">
                                <PlayIcon className="size-4" aria-hidden />
                            </span>
                        </Button>
                    </WatchButton>
                ) : (
                    <ItemMedia className={cn(EPISODE_THUMBNAIL, isUpcoming && "opacity-50")}>{image}</ItemMedia>
                )}

                {/* The trigger covers the whole row; the thumbnail sits above it */}
                <CollapsibleTrigger className="w-full cursor-pointer space-y-1 self-center rounded-lg text-left outline-none after:absolute after:inset-0 focus-ring sm:self-start sm:pt-1">
                    <span className="flex items-start gap-2">
                        <span className="min-w-0 flex-1 text-base font-medium leading-snug sm:text-lg">
                            <span className="lg:hidden">{episode.number}. </span>
                            {title}
                        </span>
                        <CaretDownIcon
                            weight="bold"
                            className={cn(
                                "mt-0.5 size-5 shrink-0 text-muted-foreground transition-transform duration-300",
                                isOpen && "rotate-180"
                            )}
                            aria-hidden
                        />
                    </span>
                    <span className={cn(EPISODE_FACTS, "flex-wrap")}>
                        {isLastPlayed && (
                            <span className="font-medium text-foreground dark:text-brand">Last played</span>
                        )}
                        {!!episode.runtime && <span>{formatRuntime(episode.runtime)}</span>}
                        {showsDate && date}
                    </span>
                </CollapsibleTrigger>

                {(episode.overview || isOpen) && (
                    <div ref={overviewRef} className="group/overview max-sm:col-span-full">
                        {episode.overview &&
                            (isOpen ? (
                                // Only More opens the text; taps on it go to the row. More shares a line with the facts
                                <div className="pointer-events-none *:max-w-none [&_button]:pointer-events-auto [&_button]:after:absolute [&_button]:after:-inset-x-3 [&_button]:after:-inset-y-1.75 [&_button]:right-0 [&_button]:left-auto">
                                    <ExpandableText
                                        text={episode.overview}
                                        clamp="line-clamp-2"
                                        className="text-muted-foreground sm:text-sm"
                                    />
                                </div>
                            ) : (
                                <ItemDescription className="leading-relaxed">{episode.overview}</ItemDescription>
                            ))}
                        {isOpen && (
                            <div
                                className={cn(
                                    EPISODE_FACTS,
                                    "h-8 empty:hidden group-has-[button]/overview:empty:flex"
                                )}>
                                {!isUpcoming && (
                                    <>
                                        {!showsDate && date}
                                        <Rating fallback={episode.rating} quiet />
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </Item>

            {/* Moves one screen at most, as the rest of a long list is out of sight. The curve is that of `animateHeight` */}
            <CollapsibleContent className="h-[min(var(--collapsible-panel-height),100vh)] overflow-hidden transition-[height] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:h-0 data-starting-style:h-0">
                {imdbId && (
                    <Sources
                        request={{ imdbId, type: "show", tvParams, media: showMedia, runtime: episode.runtime }}
                        nested
                        className="px-4 pb-4"
                    />
                )}
            </CollapsibleContent>
        </Collapsible>
    );
});

export function EpisodeSkeleton() {
    return (
        <Item className={EPISODE_ROW}>
            <Skeleton className="hidden h-7 self-center lg:row-span-2 lg:block" />
            <Skeleton className={EPISODE_THUMBNAIL} />
            <div className="space-y-1 self-center sm:self-start sm:pt-1">
                <SkeletonText className="w-3/4 text-base leading-snug sm:text-lg sm:leading-snug" />
                <SkeletonText className="w-1/4 text-xs sm:text-sm" />
            </div>
            <SkeletonText lines={2} className="leading-relaxed max-sm:col-span-full" />
        </Item>
    );
}
