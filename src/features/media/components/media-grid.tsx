import type { MediaItem } from "@/lib/trakt";
import { MediaTile, type MediaTileOptions, MediaTileSkeleton, mediaKey } from "./media-tile";

interface MediaGridProps<T extends MediaItem> extends MediaTileOptions<T> {
    /** Undefined while loading */
    items?: T[];
}

/** A whole list as posters; `MediaCard` skips drawing the ones off screen */
export function MediaGrid<T extends MediaItem>({ items, caption, captionLines = 1, hideRating }: MediaGridProps<T>) {
    return (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
            {items
                ? items.map((item, index) => (
                      <MediaTile key={mediaKey(item, index)} item={item} caption={caption} hideRating={hideRating} />
                  ))
                : Array.from({ length: 21 }, (_, i) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                      <MediaTileSkeleton key={i} captionLines={caption ? captionLines : 0} />
                  ))}
        </div>
    );
}
