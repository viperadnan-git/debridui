"use client";

import { useState } from "react";
import { ArtPlaceholder } from "@/components/art-placeholder";
import { Highlight } from "@/components/highlight";
import { SkeletonText } from "@/components/skeletons";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getPosterUrl } from "@/lib/media/images";
import type { Media, TraktMedia } from "@/lib/trakt";
import { cn } from "@/lib/utils";
import { TitleMeta } from "./title-meta";

const TITLE_POSTER = "relative aspect-2/3 w-20 shrink-0 overflow-hidden rounded-lg sm:w-24";

/** Recent searches come without the optional facts */
export type TitleMedia = Media &
    Pick<TraktMedia, "runtime" | "certification" | "network" | "aired_episodes" | "status">;

/** What a title's row shows, in both searches. The row itself is the caller's, a flex container */
export function TitleDetails({ media, type }: { media: TitleMedia; type: "movie" | "show" }) {
    const [failed, setFailed] = useState(false);
    const poster = getPosterUrl(media.images);
    const { certification, network, aired_episodes: episodes, status } = media;
    const details = [
        certification,
        network,
        episodes ? `${episodes} ${episodes === 1 ? "episode" : "episodes"}` : undefined,
        // Nearly every film is released, so only the others say where they are
        status === "released" ? undefined : status,
    ].filter((detail) => !!detail);

    return (
        <>
            <div className={cn(TITLE_POSTER, "bg-muted")}>
                {poster && !failed ? (
                    <img
                        src={poster}
                        alt=""
                        className="size-full object-cover"
                        loading="lazy"
                        decoding="async"
                        onError={() => setFailed(true)}
                    />
                ) : (
                    <ArtPlaceholder />
                )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
                <h3 className="line-clamp-2 text-base leading-snug sm:text-lg">
                    <Highlight>{media.title}</Highlight>
                </h3>
                <TitleMeta media={media} type={type} />
                {media.overview && (
                    <p className="line-clamp-2 text-sm leading-snug font-normal text-muted-foreground">
                        {media.overview}
                    </p>
                )}
                {details.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {details.map((detail) => (
                            <Badge key={detail} variant="outline" className="font-normal text-muted-foreground">
                                <span className="first-letter:uppercase">{detail}</span>
                            </Badge>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

export function TitleDetailsSkeleton() {
    return (
        <>
            <Skeleton className={TITLE_POSTER} />
            <div className="flex-1 space-y-2">
                <SkeletonText className="w-1/2 text-base leading-snug sm:text-lg sm:leading-snug" />
                {/* Phones wrap the facts */}
                <SkeletonText
                    lines={2}
                    className="text-xs leading-5 sm:w-1/3 sm:text-sm sm:leading-4 sm:*:last:hidden"
                />
                <SkeletonText lines={2} className="text-sm leading-snug" />
                <Skeleton className="mt-2.5 h-5 w-12" />
            </div>
        </>
    );
}
