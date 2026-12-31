import { EyeSlashIcon } from "@phosphor-icons/react/ssr";
import { EmptyState } from "@/components/empty-state";
import { SkeletonRepeat } from "@/components/skeletons";
import { useShownItems } from "@/features/media/hooks/use-trakt-user";
import { mediaKey } from "@/features/media/utils/media-key";
import type { MediaItem } from "@/lib/trakt";
import { MediaTile, type MediaTileOptions, MediaTileSkeleton } from "./media-tile";

interface MediaGridProps<T extends MediaItem> extends MediaTileOptions<T> {
    /** Undefined while loading */
    items?: T[];
}

/** A whole list as posters; `MediaCard` skips drawing the ones off screen */
export function MediaGrid<T extends MediaItem>({
    items,
    caption,
    captionLines = 1,
    hideRating,
    keepWatched,
}: MediaGridProps<T>) {
    const shown = useShownItems(items, keepWatched);

    if (items?.length && !shown?.length) {
        return (
            <EmptyState
                icon={<EyeSlashIcon />}
                title="You’ve watched everything here"
                description="Finished titles are hidden. To see them, choose Show or Dim under Trakt in Settings → Connections."
            />
        );
    }
    return (
        <div
            data-arrow-nav
            className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
            {shown ? (
                shown.map((item) => (
                    <MediaTile key={mediaKey(item)} item={item} caption={caption} hideRating={hideRating} />
                ))
            ) : (
                <SkeletonRepeat count={21}>
                    <MediaTileSkeleton captionLines={caption ? captionLines : 0} />
                </SkeletonRepeat>
            )}
        </div>
    );
}
