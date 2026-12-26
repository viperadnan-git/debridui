"use client";

import { Play } from "lucide-react";
import { SectionDivider } from "@/components/layout/section-divider";
import { ScrollCarousel, ScrollCarouselItem } from "@/components/scroll-carousel";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTraktVideos } from "@/features/media/hooks/use-trakt";
import { getYouTubeId, VideoDialog } from "./video-dialog";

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
            <ScrollCarousel>
                {isLoading &&
                    Array.from({ length: 6 }, (_, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                        <ScrollCarouselItem key={i}>
                            <div className="w-56 space-y-2 sm:w-64">
                                <Skeleton className="aspect-video rounded-lg" />
                                <Skeleton className="h-9.5" />
                                <Skeleton className="h-4 w-12" />
                            </div>
                        </ScrollCarouselItem>
                    ))}
                {videos.map((video) => (
                    <ScrollCarouselItem key={video.id}>
                        <VideoDialog videoId={video.id} title={video.title}>
                            <Button
                                variant="ghost"
                                className="group/video h-auto w-56 flex-col items-stretch justify-start gap-2 rounded-lg border-0 p-0 text-left whitespace-normal hover:bg-transparent aria-expanded:bg-transparent sm:w-64">
                                <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg bg-muted/30">
                                    <img
                                        src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`}
                                        alt=""
                                        loading="lazy"
                                        className="size-full object-cover transition-transform duration-500 ease-out group-hover/video:scale-105"
                                    />
                                    <span className="absolute inset-0 m-auto flex size-9 items-center justify-center rounded-full bg-black/60 text-white">
                                        <Play className="fill-current" aria-hidden />
                                    </span>
                                </AspectRatio>
                                <span className="min-h-[2lh] leading-snug">{video.title}</span>
                                <span className="text-xs font-normal text-muted-foreground first-letter:uppercase">
                                    {video.type}
                                </span>
                            </Button>
                        </VideoDialog>
                    </ScrollCarouselItem>
                ))}
            </ScrollCarousel>
        </section>
    );
}
