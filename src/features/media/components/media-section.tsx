import { ScrollCarouselItem } from "@/components/scroll-carousel";
import { useShownItems } from "@/features/media/hooks/use-trakt-user";
import { mediaKey } from "@/features/media/utils/media-key";
import type { MediaItem } from "@/lib/trakt";
import { MediaRow } from "./media-row";
import { MediaTile, type MediaTileOptions, MediaTileSkeleton } from "./media-tile";

interface MediaSectionProps<T extends MediaItem> extends MediaTileOptions<T> {
    title: string;
    type?: "movie" | "show";
    href?: string;
    items?: T[];
    isLoading?: boolean;
    error?: Error | null;
}

export function MediaSection<T extends MediaItem>({
    items,
    isLoading,
    hideRating,
    caption,
    captionLines = 1,
    keepWatched,
    ...row
}: MediaSectionProps<T>) {
    const shown = useShownItems(items, keepWatched);

    return (
        <MediaRow
            isLoading={isLoading}
            skeleton={
                <div className="poster-width">
                    <MediaTileSkeleton captionLines={caption ? captionLines : 0} />
                </div>
            }
            {...row}>
            {shown?.map((item) => (
                <ScrollCarouselItem key={mediaKey(item)}>
                    <div className="poster-width">
                        <MediaTile item={item} caption={caption} hideRating={hideRating} />
                    </div>
                </ScrollCarouselItem>
            ))}
        </MediaRow>
    );
}
