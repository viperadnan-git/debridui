import { ScrollCarouselItem } from "@/components/scroll-carousel";
import type { MediaItem } from "@/lib/trakt";
import { MediaRow } from "./media-row";
import { MediaTile, type MediaTileOptions, MediaTileSkeleton, mediaKey } from "./media-tile";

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
    ...row
}: MediaSectionProps<T>) {
    if (!isLoading && !row.error && !items?.length) return null;

    return (
        <MediaRow
            isLoading={isLoading}
            skeleton={
                <div className="poster-width py-1">
                    <MediaTileSkeleton captionLines={caption ? captionLines : 0} />
                </div>
            }
            {...row}>
            {items?.map((item, index) => (
                <ScrollCarouselItem key={mediaKey(item, index)}>
                    <div className="poster-width py-1">
                        <MediaTile item={item} caption={caption} hideRating={hideRating} />
                    </div>
                </ScrollCarouselItem>
            ))}
        </MediaRow>
    );
}
