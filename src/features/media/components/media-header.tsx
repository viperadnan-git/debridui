"use client";

import { FilmSlateIcon } from "@phosphor-icons/react";
import { memo, type ReactNode, useEffect, useState } from "react";
import { ArtPlaceholder } from "@/components/art-placeholder";
import { ExpandableText } from "@/components/expandable-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTraktNextEpisode, useTraktPeople, useTraktRatings } from "@/features/media/hooks/use-trakt";
import { getBackdropUrl, getPosterUrl } from "@/lib/media/images";
import type { TraktMedia, TraktPerson } from "@/lib/trakt";
import { cn, formatLocalizedDate, formatRuntime } from "@/lib/utils";
import { CreditRoll } from "./credit-roll";
import { MediaTitle } from "./media-title";
import { MoviePlayButton, ShowPlayButton } from "./play-button";
import { Rating } from "./rating";
import { getYouTubeId, VideoDialog } from "./video-dialog";

interface MediaHeaderProps {
    media: TraktMedia;
    mediaId: string;
    type: "movie" | "show";
}

// Phones and tablets get these from the cast row and About instead
const CREDITS = "max-lg:hidden [--credit-axis:5rem]";

/** Always dark: title logos are mostly white artwork, and so is the app header it is pulled up behind */
export const HERO_FRAME =
    "dark relative -mx-4 -mt-[calc(var(--page-top)+var(--header-h))] bg-background text-foreground";

function HeroFrame({ art, children }: { art: ReactNode; children: ReactNode }) {
    return (
        <div className={HERO_FRAME}>
            {art}
            <div className="relative mx-auto flex max-w-328 flex-col justify-end px-4 pb-8 portrait:pt-[78vw] md:portrait:pt-[64vw] landscape:min-h-[80svh] landscape:pt-24 lg:px-8">
                {children}
            </div>
        </div>
    );
}

/** When the film would finish if it started now */
function EndsAt({ minutes }: { minutes: number }) {
    const [now, setNow] = useState(Date.now);

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 30_000);
        return () => clearInterval(timer);
    }, []);

    const end = new Date(now + minutes * 60_000);
    return (
        <span className="font-normal text-muted-foreground">
            ends {end.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
        </span>
    );
}

function NextEpisode({ mediaId, status }: { mediaId: string; status?: string }) {
    const { data: next, isPending } = useTraktNextEpisode(mediaId);

    // Always one line, so the date arriving late moves nothing
    return (
        <p
            className={cn(
                "min-h-[1lh] text-sm font-medium",
                next?.first_aired ? "text-brand" : "text-muted-foreground"
            )}>
            {next?.first_aired ? (
                <>
                    Season {next.season}, episode {next.number} airs {formatLocalizedDate(next.first_aired)}
                </>
            ) : (
                !isPending && <span className="inline-block first-letter:uppercase">{status}</span>
            )}
        </p>
    );
}

export const MediaHeader = memo(function MediaHeader({ media, mediaId, type }: MediaHeaderProps) {
    const { data: people, isPending: peoplePending } = useTraktPeople(mediaId, type === "movie" ? "movies" : "shows");
    const { data: ratings, isLoading: ratingsLoading } = useTraktRatings(
        mediaId,
        type === "movie" ? "movies" : "shows"
    );
    const poster = getPosterUrl(media.images);
    const image = getBackdropUrl(media.images) ?? poster;
    const imdbId = media.ids?.imdb;
    const trailerId = getYouTubeId(media.trailer);

    const isFinished = media.status === "ended" || media.status === "canceled";

    const names = (list?: { person: TraktPerson }[]) =>
        list?.slice(0, 3).map(({ person }) => ({
            name: person.name,
            href: `/people/${person.ids.slug || person.ids.trakt}`,
        })) ?? [];
    const credits = [
        { role: "Starring", names: names(people?.cast), pendingLines: peoplePending ? 3 : 0 },
        {
            role: type === "movie" ? "Director" : "Created by",
            names: names(
                type === "movie"
                    ? people?.crew?.directing?.filter((member) => member.jobs?.includes("Director"))
                    : people?.crew?.["created by"]
            ),
            pendingLines: peoplePending ? 1 : 0,
        },
        {
            role: "Genres",
            names: media.genres?.slice(0, 2).map((genre) => ({ name: genre.replaceAll("-", " ") })) ?? [],
        },
    ].filter((credit) => credit.names.length || credit.pendingLines);

    return (
        <HeroFrame
            art={
                image ? (
                    <div className="absolute inset-0 animate-in overflow-hidden fade-in-0 duration-700">
                        <picture>
                            {poster && <source media="(orientation: portrait)" srcSet={poster} />}
                            {/* Portrait fades out the lower poster, where many print the title. Its height is in
                                whole pixels, or the faded edge shows as a thin line */}
                            <img
                                src={image}
                                alt=""
                                className="w-full object-cover portrait:h-[round(down,150vw,1px)] portrait:object-top portrait:mask-b-from-25% portrait:mask-b-to-62% md:portrait:h-[round(down,(100vw-4.5rem)*1.25,1px)] landscape:h-full landscape:object-[50%_20%]"
                                decoding="async"
                            />
                        </picture>
                        <div className="absolute inset-0 portrait:hidden bg-linear-to-t from-background via-background/50 via-30% to-transparent to-70%" />
                        <div className="absolute inset-0 portrait:hidden bg-linear-to-r from-background/85 via-background/40 via-40% to-transparent to-70%" />
                    </div>
                ) : (
                    <ArtPlaceholder className="bg-background portrait:bottom-auto portrait:aspect-2/3 portrait:mask-b-from-25% portrait:mask-b-to-62% md:portrait:aspect-4/5" />
                )
            }>
            <div className="grid animate-in fade-in-0 slide-in-from-bottom-2 duration-500 gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
                <div className="min-w-0 space-y-4">
                    {/* A title without a logo is shorter; hold the logo's height */}
                    <div className="flex min-h-16 items-end sm:min-h-24 lg:min-h-32">
                        <MediaTitle media={media} as="h1" />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm font-medium tabular-nums sm:gap-x-3">
                        {media.year && <span>{media.year}</span>}
                        {/* Without an address it is plain text */}
                        <a
                            href={(ratings?.imdb?.rating && ratings.imdb.link) || undefined}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative flex rounded-sm transition-opacity focus-ring after:absolute after:-inset-x-1 after:-inset-y-3 [&:any-link:active]:opacity-70 pointer-fine:[&:any-link:hover]:opacity-80">
                            {/* Held back until the IMDb answer is in, so the score never changes on screen */}
                            <Rating
                                imdb={ratings?.imdb?.rating}
                                fallback={media.rating}
                                className={cn("min-w-14 transition-opacity", ratingsLoading && "opacity-0")}
                            />
                        </a>
                        {!!media.runtime && (
                            <span className="flex gap-1.5">
                                {formatRuntime(media.runtime)}
                                {type === "movie" && <EndsAt minutes={media.runtime} />}
                            </span>
                        )}
                        {type === "show" && !!media.aired_episodes && <span>{media.aired_episodes} episodes</span>}
                        {type === "show" && isFinished && (
                            <span className="text-muted-foreground capitalize">{media.status}</span>
                        )}
                        {media.certification && <Badge variant="outline">{media.certification}</Badge>}
                    </div>

                    {type === "show" && !isFinished && <NextEpisode mediaId={mediaId} status={media.status} />}

                    <div className="flex gap-3">
                        {imdbId &&
                            (type === "movie" ? (
                                <MoviePlayButton media={media} imdbId={imdbId} />
                            ) : (
                                !!media.aired_episodes && (
                                    <ShowPlayButton media={media} mediaId={mediaId} imdbId={imdbId} />
                                )
                            ))}
                        {trailerId && (
                            <VideoDialog videoId={trailerId} title={`${media.title} trailer`}>
                                <Button
                                    size="lg"
                                    variant="secondary"
                                    className="h-16 gap-2.5 px-6 backdrop-blur-sm max-sm:w-16 max-sm:px-0">
                                    <FilmSlateIcon className="size-7 sm:size-6" />
                                    <span className="max-sm:sr-only">Trailer</span>
                                </Button>
                            </VideoDialog>
                        )}
                    </div>

                    {media.overview && <ExpandableText text={media.overview} className="min-h-[3lh]" />}
                </div>

                <CreditRoll credits={credits} className={CREDITS} />
            </div>
        </HeroFrame>
    );
});

export function MediaHeaderSkeleton({ type }: { type?: "movie" | "show" }) {
    return (
        <HeroFrame
            art={
                <Skeleton className="absolute inset-x-0 top-0 rounded-none mask-b-from-25% portrait:aspect-2/3 portrait:mask-b-to-62% md:portrait:aspect-4/5 landscape:h-full" />
            }>
            <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
                <div className="space-y-4">
                    <Skeleton className="h-16 w-56 sm:h-24 sm:w-80 lg:h-32" />
                    <Skeleton className="h-5 w-64" />
                    {type === "show" && <Skeleton className="h-5 w-52" />}
                    <div className="flex gap-3">
                        <Skeleton className="h-16 rounded-4xl max-sm:flex-1 sm:w-80" />
                        <Skeleton className="size-16 rounded-4xl sm:w-32" />
                    </div>
                    <div className="flex h-[3lh] max-w-2xl flex-col justify-around text-sm leading-relaxed md:text-base">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                    </div>
                </div>
                <CreditRoll
                    className={CREDITS}
                    credits={[
                        { role: "Starring", names: [], pendingLines: 3 },
                        { role: type === "show" ? "Created by" : "Director", names: [], pendingLines: 1 },
                        { role: "Genres", names: [], pendingLines: 2 },
                    ]}
                />
            </div>
        </HeroFrame>
    );
}
