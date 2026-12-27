import { ScrollCarouselItem } from "@/components/scroll-carousel";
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
            {items?.map((item) => (
                <ScrollCarouselItem key={mediaKey(item)}>
                    <div className="poster-width py-1">
                        <MediaTile item={item} caption={caption} hideRating={hideRating} />
                    </div>
                </ScrollCarouselItem>
            ))}
        </MediaRow>
    );
}
