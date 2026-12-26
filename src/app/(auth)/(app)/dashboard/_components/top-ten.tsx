import { ScrollCarouselItem } from "@/components/scroll-carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { MediaCard } from "@/features/media/components/media-card";
import { MediaRow } from "@/features/media/components/media-row";
import type { TraktMediaItem } from "@/lib/trakt";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

const POSTER_WIDTH = "w-28 sm:w-34 lg:w-40";

interface TopTenProps {
    title: string;
    href: string;
    items?: TraktMediaItem[];
    isLoading: boolean;
    error: Error | null;
}

export function TopTen({ items, ...row }: TopTenProps) {
    return (
        <MediaRow
            skeleton={
                <>
                    <div className="flex items-end py-1">
                        <Skeleton className="mr-1 h-20 w-14 sm:h-24 sm:w-18 lg:h-30 lg:w-22" />
                        <Skeleton className={`aspect-2/3 rounded-lg ${POSTER_WIDTH}`} />
                    </div>
                    <Skeleton className="mt-1 ml-auto h-4 w-20 sm:h-5" />
                </>
            }
            {...row}>
            {items?.slice(0, 10).map((item, index) => {
                const media = item.movie ?? item.show;
                if (!media) return null;

                return (
                    <ScrollCarouselItem key={media.ids?.trakt ?? index}>
                        <div className="flex items-end py-1">
                            <span
                                aria-hidden
                                className="-mr-3 -ml-1 bg-linear-to-b from-foreground/90 to-foreground/15 bg-clip-text pr-1 text-[7.5rem] leading-[0.74] font-bold tracking-[-0.08em] text-transparent sm:text-[9rem] lg:text-[11rem]">
                                {index + 1}
                            </span>
                            <div className={`relative ${POSTER_WIDTH}`}>
                                <span className="sr-only">Number {index + 1}</span>
                                <MediaCard media={media} type={item.movie ? "movie" : "show"} />
                            </div>
                        </div>
                        {!!item.watcher_count && (
                            <p className="mt-1 text-right text-xs text-muted-foreground tabular-nums sm:text-sm">
                                {compact.format(item.watcher_count)} viewers
                            </p>
                        )}
                    </ScrollCarouselItem>
                );
            })}
        </MediaRow>
    );
}
