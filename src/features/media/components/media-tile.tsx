import { memo, type ReactNode } from "react";
import { SkeletonText, SkeletonTile } from "@/components/skeletons";
import type { MediaItem } from "@/lib/trakt";
import { MediaCard } from "./media-card";

/** How a row or grid shows its titles */
export interface MediaTileOptions<T extends MediaItem> {
    hideRating?: boolean;
    /** Under each poster */
    caption?: (item: T) => ReactNode;
    /** Lines the caption takes, held while loading */
    captionLines?: 1 | 2;
    /** For charts, and lists that are not there to browse: finished titles stay, whatever the user chose */
    keepWatched?: boolean;
}

function Tile<T extends MediaItem>({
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

/** A poster with its caption, the same in rows and grids. Fills its parent, which sets the width */
// The cast keeps the type of `item`, which `memo` drops
export const MediaTile = memo(Tile) as typeof Tile;

export function MediaTileSkeleton({ captionLines }: { captionLines?: 0 | 1 | 2 }) {
    return (
        <SkeletonTile aspect="aspect-2/3">
            {!!captionLines && <SkeletonText lines={captionLines} className="w-2/3 text-xs sm:text-sm" />}
        </SkeletonTile>
    );
}
