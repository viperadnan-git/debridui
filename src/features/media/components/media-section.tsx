import { ScrollCarouselItem } from "@/components/scroll-carousel";
import type { MediaItem } from "@/lib/trakt";
import { MediaRow } from "./media-row";
import { MediaTile, type MediaTileOptions, MediaTileSkeleton, mediaKey } from "./media-tile";

const TILE = "py-1 w-30 sm:w-36 lg:w-40 2xl:w-48";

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
                <div className={TILE}>
                    <MediaTileSkeleton captionLines={caption ? captionLines : 0} />
                </div>
            }
            {...row}>
            {items?.map((item, index) => (
                <ScrollCarouselItem key={mediaKey(item, index)}>
                    <div className={TILE}>
                        <MediaTile item={item} caption={caption} hideRating={hideRating} />
                    </div>
                </ScrollCarouselItem>
            ))}
        </MediaRow>
    );
}
