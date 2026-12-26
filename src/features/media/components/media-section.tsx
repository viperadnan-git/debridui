import type { ReactNode } from "react";
import { ScrollCarouselItem } from "@/components/scroll-carousel";
import { Skeleton } from "@/components/ui/skeleton";
import type { MediaItem } from "@/lib/trakt";
import { MediaCard } from "./media-card";
import { MediaRow } from "./media-row";

const WIDTH = "w-30 sm:w-36 lg:w-40 2xl:w-48";

interface MediaSectionProps<T extends MediaItem> {
    title: string;
    note?: string;
    noteType?: "movie" | "show";
    href?: string;
    items?: T[];
    isLoading?: boolean;
    error?: Error | null;
    hideRating?: boolean;
    /** Line under each poster */
    caption?: (item: T) => ReactNode;
}

export function MediaSection<T extends MediaItem>({
    items,
    isLoading,
    hideRating,
    caption,
    ...row
}: MediaSectionProps<T>) {
    if (!isLoading && !row.error && !items?.length) return null;

    return (
        <MediaRow
            isLoading={isLoading}
            skeleton={
                <div className={`space-y-2 py-1 ${WIDTH}`}>
                    <Skeleton className="aspect-2/3 rounded-lg" />
                    {caption && <Skeleton className="h-4 w-2/3 sm:h-5" />}
                </div>
            }
            {...row}>
            {items?.map((item, index) => {
                const media = item.movie ?? item.show;
                if (!media) return null;
                const type = item.movie ? "movie" : "show";

                return (
                    <ScrollCarouselItem key={`${type}-${media.ids?.imdb || media.ids?.slug || index}`}>
                        <div className={`space-y-2 py-1 ${WIDTH}`}>
                            <MediaCard media={media} type={type} hideRating={hideRating} />
                            {caption && <p className="text-xs text-muted-foreground sm:text-sm">{caption(item)}</p>}
                        </div>
                    </ScrollCarouselItem>
                );
            })}
        </MediaRow>
    );
}
