"use client";

import { CaretDownIcon, CheckCircleIcon, PlayIcon } from "@phosphor-icons/react";
import { memo, type ReactNode, type Ref, useRef, useState } from "react";
import { ArtPlaceholder } from "@/components/art-placeholder";
import { ExpandableText } from "@/components/expandable-text";
import { SkeletonText } from "@/components/skeletons";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Item, ItemDescription, ItemMedia } from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { useMarkEpisodes } from "@/features/media/hooks/use-season-watched";
import { useTraktShowProgress } from "@/features/media/hooks/use-trakt-user";
import type { StreamingRequest } from "@/features/media/stores/streaming";
import { countEpisodes, getUnwatched } from "@/features/media/utils/trakt-user";
import { resolveImageUrl } from "@/lib/media/images";
import type { TraktEpisode, TraktMedia } from "@/lib/trakt";
import { cn, formatLocalizedDate, formatRuntime, plural } from "@/lib/utils";
import { animateHeight } from "@/lib/utils/animate-height";
import { NothingToPlay } from "./nothing-to-play";
import { Rating } from "./rating";
import { Sources } from "./sources";
import { WatchButton } from "./watch-button";
import { type WatchedChoice, WatchedMenu } from "./watched-menu";

const EPISODE_ROW =
    "relative grid items-start grid-cols-[8.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 px-4 py-3 sm:grid-cols-[13rem_minmax(0,1fr)] sm:grid-rows-[auto_1fr] sm:gap-x-4 lg:grid-cols-[2rem_15rem_minmax(0,1fr)] lg:gap-x-5";
const EPISODE_THUMBNAIL = "relative aspect-video overflow-hidden rounded-lg bg-muted/30 sm:row-span-2";

const EPISODE_FACTS = "flex items-center gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground tabular-nums sm:text-sm";

interface EpisodeCardProps {
    episode: TraktEpisode;
    imdbId?: string;
    showMedia: TraktMedia;
    isLastPlayed?: boolean;
    /** On Trakt; undefined while not known */
    isWatched?: boolean;
}

interface EpisodeThumbnailProps {
    episode: TraktEpisode;
    title: string;
    isUpcoming: boolean;
    /** Without one it cannot be played */
    request?: StreamingRequest;
}

function EpisodeThumbnail({ episode, title, isUpcoming, request }: EpisodeThumbnailProps) {
    const [imgError, setImgError] = useState(false);
    const screenshot = episode.images?.screenshot?.[0];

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

    if (!request || isUpcoming) {
        return <ItemMedia className={cn(EPISODE_THUMBNAIL, isUpcoming && "opacity-50")}>{image}</ItemMedia>;
    }

    return (
        <WatchButton request={request}>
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
    );
}

function EpisodeDate({ firstAired, isUpcoming }: { firstAired?: string; isUpcoming: boolean }) {
    if (!firstAired) return null;
    return (
        <span>
            {isUpcoming && "Airs "}
            {formatLocalizedDate(firstAired)}
        </span>
    );
}

interface EpisodeSummaryProps extends Pick<EpisodeCardProps, "episode" | "isLastPlayed"> {
    title: string;
    /** The date, where a closed row shows it */
    children: ReactNode;
}

function EpisodeSummary({ episode, title, isLastPlayed, children }: EpisodeSummaryProps) {
    return (
        <>
            <span className="block text-base font-medium leading-snug max-sm:pr-7 sm:pr-24 sm:text-lg">
                <span className="lg:hidden">{episode.number}. </span>
                {title}
            </span>
            <span className={cn(EPISODE_FACTS, "flex-wrap max-sm:pr-7")}>
                {!!episode.runtime && <span>{formatRuntime(episode.runtime)}</span>}
                {children}
                {isLastPlayed && (episode.runtime || episode.first_aired) && (
                    <span className="-mx-1 text-muted-foreground/60" aria-hidden>
                        ·
                    </span>
                )}
                {isLastPlayed && <span className="font-medium text-foreground dark:text-brand">Last played</span>}
            </span>
        </>
    );
}

interface EpisodeDetailsProps {
    ref: Ref<HTMLDivElement>;
    episode: TraktEpisode;
    isOpen: boolean;
    /** Facts shown once open */
    children: ReactNode;
}

function EpisodeDetails({ ref, episode: { overview }, isOpen, children }: EpisodeDetailsProps) {
    return (
        <div ref={ref} className="group/overview max-sm:col-span-full sm:pr-8">
            {overview &&
                (isOpen ? (
                    // Only More opens the text; taps on it go to the row. More shares a line with the facts
                    <div className="pointer-events-none *:max-w-none [&_button]:pointer-events-auto [&_button]:after:-inset-x-3 [&_button]:right-0 [&_button]:left-auto">
                        <ExpandableText
                            text={overview}
                            clamp="line-clamp-2"
                            className="text-muted-foreground sm:text-sm"
                        />
                    </div>
                ) : (
                    <ItemDescription className="leading-relaxed">{overview}</ItemDescription>
                ))}
            {isOpen && (
                <div className={cn(EPISODE_FACTS, "h-8 empty:hidden group-has-[button]/overview:empty:flex")}>
                    {children}
                </div>
            )}
        </div>
    );
}

function EpisodeWatchedButton({
    episode: { season, number, first_aired },
    media,
    isWatched,
}: {
    episode: TraktEpisode;
    media: TraktMedia;
    isWatched: boolean;
}) {
    const { data: progress } = useTraktShowProgress(media.ids?.trakt ?? 0);
    const { mark, unmark } = useMarkEpisodes(media);
    const own = [{ season, episodes: [number] }];
    // Specials have no place in the order
    const upToHere = season > 0 ? getUnwatched(progress, { season, number }) : [];
    const count = countEpisodes(upToHere);
    const hasEarlier = count > (isWatched ? 0 : 1);

    const choices: WatchedChoice[] = [];
    if (!isWatched) {
        choices.push({
            label: hasEarlier ? "This episode" : undefined,
            releaseLabel: "On release date",
            releaseDate: formatLocalizedDate(first_aired),
            onMark: (onRelease) => mark(own, onRelease),
        });
    }
    if (hasEarlier) {
        choices.push({
            label: `Up to here, ${plural(count, "episode")}`,
            releaseLabel: "On release dates",
            onMark: (onRelease) => mark(upToHere, onRelease),
        });
    }

    return (
        <WatchedMenu
            size="sm"
            className="absolute z-10 text-muted-foreground after:absolute after:-inset-x-3.25 after:-inset-y-1.75 max-sm:-top-1.5 max-sm:right-0 max-sm:col-start-2 max-sm:col-end-3 max-sm:row-start-1 max-sm:row-end-2 max-sm:w-5 max-sm:px-0 sm:top-3 sm:right-1"
            choices={choices}
            isWatched={isWatched}
            onUnmark={() => unmark(own)}>
            <CheckCircleIcon
                weight={isWatched ? "fill" : "regular"}
                className={cn("size-5", isWatched && "text-brand-text")}
                aria-hidden
            />
            <span className="max-sm:sr-only">Watched</span>
        </WatchedMenu>
    );
}

export const EpisodeCard = memo(function EpisodeCard({
    episode,
    imdbId,
    showMedia,
    isLastPlayed,
    isWatched,
}: EpisodeCardProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [now] = useState(Date.now);
    const overviewRef = useRef<HTMLDivElement>(null);
    const title = episode.title || `Episode ${episode.number}`;
    const isUpcoming = !!episode.first_aired && Date.parse(episode.first_aired) > now;

    // A closed row says how long it is, or when it airs. The rest is one tap away
    const showsDate = isUpcoming || !episode.runtime;
    const date = <EpisodeDate firstAired={episode.first_aired} isUpcoming={isUpcoming} />;

    // Specials eps have season number 0, so those episodes wont work
    const request: StreamingRequest | undefined =
        imdbId && episode.season
            ? {
                  imdbId,
                  type: "show",
                  media: showMedia,
                  tvParams: { season: episode.season, episode: episode.number, title: episode.title },
                  runtime: episode.runtime,
              }
            : undefined;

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

                <EpisodeThumbnail episode={episode} title={title} isUpcoming={isUpcoming} request={request} />

                {/* The trigger covers the whole row; the thumbnail sits above it */}
                <CollapsibleTrigger className="w-full space-y-1 self-center rounded-lg text-left outline-none after:absolute after:inset-0 focus-ring sm:self-start sm:pt-1">
                    <EpisodeSummary episode={episode} title={title} isLastPlayed={isLastPlayed}>
                        {showsDate && date}
                    </EpisodeSummary>
                </CollapsibleTrigger>

                {isWatched !== undefined && (
                    <EpisodeWatchedButton episode={episode} media={showMedia} isWatched={isWatched} />
                )}

                {(episode.overview || isOpen) && (
                    <EpisodeDetails ref={overviewRef} episode={episode} isOpen={isOpen}>
                        {!isUpcoming && (
                            <>
                                {!showsDate && date}
                                <Rating fallback={episode.rating} quiet />
                            </>
                        )}
                    </EpisodeDetails>
                )}

                {/* On phones beside the picture, as the text below it has the full width */}
                <CaretDownIcon
                    weight="bold"
                    className={cn(
                        "absolute size-5 text-muted-foreground transition-transform duration-300 max-sm:right-0 max-sm:bottom-0 max-sm:col-start-2 max-sm:col-end-3 max-sm:row-start-1 max-sm:row-end-2 sm:right-4 sm:bottom-4.5",
                        isOpen && "rotate-180"
                    )}
                    aria-hidden
                />
            </Item>

            {/* Moves one screen at most, as the rest of a long list is out of sight. The curve is that of `animateHeight` */}
            <CollapsibleContent className="h-[min(var(--collapsible-panel-height),100vh)] overflow-hidden transition-[height] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:h-0 data-starting-style:h-0">
                {request ? (
                    <Sources request={request} nested className="px-4 pb-4" />
                ) : (
                    !episode.season && (
                        <div className="px-4 pb-4">
                            <NothingToPlay
                                title="Can’t play specials"
                                description="Addons only find regular episodes"
                            />
                        </div>
                    )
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
            <SkeletonText lines={2} className="leading-relaxed max-sm:col-span-full sm:pr-8" />
        </Item>
    );
}
