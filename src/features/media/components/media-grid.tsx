import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { MediaItem } from "@/lib/trakt";
import { MediaCard } from "./media-card";

interface MediaGridProps<T extends MediaItem> {
    /** Undefined while loading */
    items?: T[];
    /** Line under each poster */
    caption?: (item: T) => ReactNode;
}

/** A whole list as posters; `MediaCard` skips drawing the ones off screen */
export function MediaGrid<T extends MediaItem>({ items, caption }: MediaGridProps<T>) {
    return (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
            {items
                ? items.map((item, index) => {
                      const media = item.movie ?? item.show;
                      if (!media) return null;
                      const type = item.movie ? "movie" : "show";
                      return (
                          <div key={`${type}-${media.ids?.imdb || media.ids?.slug || index}`} className="space-y-2">
                              <MediaCard media={media} type={type} hideRating={!!caption} />
                              {caption && <p className="text-xs text-muted-foreground sm:text-sm">{caption(item)}</p>}
                          </div>
                      );
                  })
                : Array.from({ length: 21 }, (_, i) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                      <div key={i} className="space-y-2">
                          <Skeleton className="aspect-2/3 rounded-lg" />
                          {caption && <Skeleton className="h-4 w-2/3 sm:h-5" />}
                      </div>
                  ))}
        </div>
    );
}
