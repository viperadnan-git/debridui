"use client";

import { PlayIcon } from "@phosphor-icons/react";
import { SectionDivider } from "@/components/layout/section-divider";
import { ScrollCarousel, ScrollCarouselItem } from "@/components/scroll-carousel";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTraktVideos } from "@/features/media/hooks/use-trakt";
import { cn, formatLocalizedDate } from "@/lib/utils";
import { getYouTubeId, VideoDialog } from "./video-dialog";

const CARD = "my-1 w-56 flex-col items-stretch gap-2 sm:w-64";
/** Always three lines tall, so the row keeps its height as titles arrive */
const CAPTION = "min-h-[3lh] text-sm leading-snug";

const TYPE_ORDER = ["trailer", "teaser", "clip"];
const typeRank = (type: string) => {
    const rank = TYPE_ORDER.indexOf(type);
    return rank < 0 ? TYPE_ORDER.length : rank;
};

export function MediaVideos({ mediaId, type }: { mediaId: string; type: "movies" | "shows" }) {
    const { data, isLoading } = useTraktVideos(mediaId, type);

    const videos = (data ?? [])
        .flatMap((video) => {
            const id = getYouTubeId(video.url);
            return id ? [{ ...video, id }] : [];
        })
        .sort((a, b) => typeRank(a.type) - typeRank(b.type) || b.published_at.localeCompare(a.published_at))
        .slice(0, 12);

    if (!isLoading && !videos.length) return null;

    return (
        <section className="space-y-4">
            <SectionDivider label="Trailers & clips" />
            {/* Takes back the room its cards keep for the focus ring */}
            <ScrollCarousel aria-label="Trailers & clips" className="-my-1">
                {isLoading &&
                    Array.from({ length: 6 }, (_, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                        <ScrollCarouselItem key={i}>
                            <div className={cn(CARD, "flex")}>
                                <Skeleton className="aspect-video rounded-lg" />
                                <div className={cn(CAPTION, "space-y-1")}>
                                    <Skeleton className="h-4 w-4/5" />
                                    <Skeleton className="h-4 w-1/3" />
                                </div>
                            </div>
                        </ScrollCarouselItem>
                    ))}
                {videos.map((video) => (
                    <ScrollCarouselItem key={video.id}>
                        <VideoDialog videoId={video.id} title={video.title}>
                            <Button
                                variant="ghost"
                                className={cn(
                                    CARD,
                                    "group/video h-auto justify-start rounded-lg border-0 p-0 text-left whitespace-normal hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent"
                                )}>
                                <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg bg-muted/30">
                                    {/* The largest size every video has; the crop hides its black bars */}
                                    <img
                                        src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                                        alt=""
                                        loading="lazy"
                                        className="size-full object-cover transition-transform duration-500 ease-out group-hover/video:scale-105"
                                    />
                                    <span className="absolute top-2 left-2 rounded-full bg-black/70 px-2.5 py-1 text-xs text-white">
                                        <span className="inline-block first-letter:uppercase">{video.type}</span>
                                    </span>
                                    <span className="absolute inset-0 m-auto flex size-9 items-center justify-center rounded-full bg-black/70 text-white transition-colors group-hover/video:bg-white group-hover/video:text-black">
                                        <PlayIcon aria-hidden />
                                    </span>
                                </AspectRatio>
                                <span className={CAPTION}>
                                    <span className="line-clamp-2">{video.title}</span>
                                    <span className="font-normal text-muted-foreground">
                                        {formatLocalizedDate(video.published_at)}
                                    </span>
                                </span>
                            </Button>
                        </VideoDialog>
                    </ScrollCarouselItem>
                ))}
            </ScrollCarousel>
        </section>
    );
}
