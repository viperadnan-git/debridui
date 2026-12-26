import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { MediaItem } from "@/lib/trakt";
import { cn } from "@/lib/utils";
import { MediaCard } from "./media-card";

/** How the titles of a row or grid look */
export interface MediaTileOptions<T extends MediaItem> {
    hideRating?: boolean;
    /** Under each poster */
    caption?: (item: T) => ReactNode;
    /** Lines the caption takes, held while loading */
    captionLines?: 1 | 2;
}

export const mediaKey = ({ movie, show }: MediaItem, index: number) => {
    const ids = (movie ?? show)?.ids;
    return `${movie ? "movie" : "show"}-${ids?.imdb || ids?.slug || index}`;
};

/** A poster with its caption, the same in rows and grids. Fills its parent, which sets the width */
export function MediaTile<T extends MediaItem>({
    item,
    hideRating,
    caption,
}: Pick<MediaTileOptions<T>, "hideRating" | "caption"> & { item: T }) {
    const media = item.movie ?? item.show;
    if (!media) return null;

    return (
        <div className="space-y-2">
            <MediaCard media={media} type={item.movie ? "movie" : "show"} hideRating={hideRating} />
            {caption && <div className="text-xs text-muted-foreground sm:text-sm">{caption(item)}</div>}
        </div>
    );
}

export function MediaTileSkeleton({ captionLines }: { captionLines?: 0 | 1 | 2 }) {
    return (
        <div className="space-y-2">
            <Skeleton className="aspect-2/3 rounded-lg" />
            {!!captionLines && <Skeleton className={cn("w-2/3", captionLines === 2 ? "h-8 sm:h-10" : "h-4 sm:h-5")} />}
        </div>
    );
}
