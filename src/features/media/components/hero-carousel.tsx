"use client";

import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";
import { ArrowRight, ChevronLeft, ChevronRight, Film, Pause, Play, Star, Tv } from "lucide-react";
import Link from "next/link";
import { memo, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Carousel, type CarouselApi, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { useTraktTrendingMixed } from "@/features/media/hooks/use-trakt";
import { getBackdropUrl, getPosterUrl, resolveImageUrl } from "@/lib/media/images";
import type { TraktMedia, TraktMediaItem } from "@/lib/trakt";
import { cn } from "@/lib/utils";
import { HeroCarouselSkeleton } from "./hero-carousel-skeleton";
import { WatchButton } from "./watch-button";

function HeroTitle({ media }: { media: TraktMedia }) {
    const [failed, setFailed] = useState(false);
    const logo = media.images?.logo?.[0];

    return (
        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-light leading-tight text-balance line-clamp-3">
            {logo && !failed ? (
                <img
                    src={resolveImageUrl(logo)}
                    alt={media.title}
                    className="h-16 sm:h-24 lg:h-32 w-auto max-w-full landscape:max-w-[75%] object-contain object-left-bottom"
                    decoding="async"
                    onError={() => setFailed(true)}
                />
            ) : (
                media.title
            )}
        </h2>
    );
}

interface HeroSlideProps {
    item: TraktMediaItem;
    index: number;
    isActive: boolean;
}

const HeroSlide = memo(function HeroSlide({ item, index, isActive }: HeroSlideProps) {
    const media = item.movie ?? item.show;
    if (!media) return null;

    const type = item.movie ? "movie" : "show";
    const poster = getPosterUrl(media.images);
    const image = getBackdropUrl(media.images) ?? poster;
    const slug = media.ids?.slug || media.ids?.imdb;
    const href = slug ? `/${type}s/${slug}` : "#";
    const genres = media.genres?.slice(0, 2).join(", ").replaceAll("-", " ");
    const TypeIcon = type === "movie" ? Film : Tv;

    return (
        <div
            inert={!isActive}
            className="relative overflow-hidden portrait:aspect-9/14 md:portrait:aspect-auto landscape:h-136 landscape:xl:h-160 landscape:2xl:h-184">
            {image && (
                <picture>
                    {poster && <source media="(orientation: portrait)" srcSet={poster} />}
                    <img
                        src={image}
                        alt=""
                        className="absolute inset-0 size-full object-cover landscape:object-[50%_25%] portrait:scale-110 portrait:opacity-60 portrait:blur-2xl"
                        loading={index < 2 ? "eager" : "lazy"}
                        decoding="async"
                    />
                </picture>
            )}
            <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 via-35% to-transparent to-75%" />
            <div className="absolute inset-0 portrait:hidden bg-linear-to-r from-background/80 via-background/30 via-45% to-transparent to-70%" />

            {/* Phones fade out the lower poster, where many print the title, to make room for the text */}
            {poster && (
                <img
                    src={poster}
                    alt=""
                    className="absolute inset-0 size-full object-cover object-top mask-b-from-25% mask-b-to-62% landscape:hidden md:relative md:mx-auto md:mt-6 md:aspect-2/3 md:h-[56svh] md:w-auto md:mask-none"
                    loading="lazy"
                    decoding="async"
                />
            )}

            <div
                className={cn(
                    "absolute inset-x-0 bottom-0 px-4 pb-14 transition-opacity duration-500 md:px-8 md:pt-5 md:pb-16 md:portrait:relative lg:pb-32",
                    !isActive && "opacity-0"
                )}>
                <div className="grid grid-cols-[1fr_auto] items-end gap-4 portrait:mx-auto portrait:max-w-md">
                    <div className="min-w-0 max-w-xl space-y-3 landscape:space-y-4">
                        <HeroTitle media={media} />
                        <div className="flex items-center gap-2.5 whitespace-nowrap text-sm font-medium">
                            <span className="flex items-center gap-1.5">
                                <TypeIcon className="size-4 text-primary" aria-hidden />
                                <span className="max-sm:sr-only">{type === "movie" ? "Film" : "Series"}</span>
                            </span>
                            {media.year && (
                                <span className="border-l border-foreground/30 pl-2.5 leading-none tabular-nums">
                                    {media.year}
                                </span>
                            )}
                            {genres && (
                                <span className="truncate border-l border-foreground/30 pl-2.5 leading-none font-normal text-foreground/70 capitalize">
                                    {genres}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 landscape:col-start-2 landscape:row-start-1 landscape:row-end-4">
                        {!!media.rating && (
                            <p className="flex items-center gap-1.5 text-4xl lg:text-5xl font-light leading-none tabular-nums">
                                <Star className="size-4 lg:size-5 fill-primary text-primary" aria-hidden />
                                <span className="sr-only">Rating</span>
                                {media.rating.toFixed(1)}
                            </p>
                        )}
                        {media.certification && (
                            <p className="border border-foreground/50 px-1.5 py-0.5 text-xs">{media.certification}</p>
                        )}
                    </div>
                    {media.overview && (
                        <p className="max-w-xl text-sm md:text-base leading-relaxed text-foreground/80 line-clamp-2 md:line-clamp-3 portrait:col-span-2 md:portrait:hidden">
                            {media.overview}
                        </p>
                    )}
                    <div className="flex items-center gap-3 portrait:col-span-2">
                        {type === "show" ? (
                            <Button size="lg" className="portrait:flex-1" asChild>
                                <Link href={`${href}?season=latest#seasons`}>
                                    <Play className="fill-current" />
                                    Browse Episodes
                                </Link>
                            </Button>
                        ) : (
                            media.ids?.imdb && (
                                <WatchButton request={{ imdbId: media.ids.imdb, type, media }}>
                                    <Button size="lg" className="portrait:flex-1">
                                        <Play className="fill-current" />
                                        Watch Now
                                    </Button>
                                </WatchButton>
                            )
                        )}
                        <Button
                            size="lg"
                            variant="ghost"
                            className="bg-foreground/10 backdrop-blur-sm portrait:max-md:size-10 portrait:max-md:px-0"
                            asChild>
                            <Link href={href}>
                                <span className="portrait:max-md:sr-only">More Info</span>
                                <ArrowRight className="md:hidden landscape:hidden" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
});

interface HeroCarouselProps {
    autoFocus?: boolean;
}

export const HeroCarousel = memo(function HeroCarousel({ autoFocus = false }: HeroCarouselProps) {
    const carouselRef = useRef<HTMLDivElement>(null);
    const [api, setApi] = useState<CarouselApi>();
    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(false);
    const { data, isLoading } = useTraktTrendingMixed(10);

    useEffect(() => {
        if (!api) return;
        const onSelect = () => setCurrent(api.selectedScrollSnap());
        api.on("select", onSelect);
        if (autoFocus) carouselRef.current?.focus({ preventScroll: true });
        return () => {
            api.off("select", onSelect);
        };
    }, [api, autoFocus]);

    if (isLoading) return <HeroCarouselSkeleton />;

    const items = data?.mixed;
    if (!items?.length) return null;

    return (
        // Always dark: title logos are mostly white artwork
        <Carousel
            ref={carouselRef}
            tabIndex={0}
            aria-label="Trending now"
            setApi={setApi}
            className="dark group/hero -mx-4 -mt-6 bg-background text-foreground outline-none"
            opts={{ loop: true }}
            plugins={[WheelGesturesPlugin()]}>
            <CarouselContent className="ml-0">
                {items.map((item, index) => (
                    <CarouselItem key={(item.movie ?? item.show)?.ids?.trakt ?? `hero-${index}`} className="pl-0">
                        <HeroSlide item={item} index={index} isActive={index === current} />
                    </CarouselItem>
                ))}
            </CarouselContent>

            <div className="absolute inset-x-0 bottom-0 flex items-center gap-4 px-4 pb-3 md:px-8 lg:items-end lg:pb-6">
                <div className="flex min-w-0 flex-1 gap-1.5 lg:gap-2">
                    {items.map((item, index) => {
                        const media = item.movie ?? item.show;
                        const thumb = media?.images?.thumb?.[0];
                        const src = thumb ? resolveImageUrl(thumb) : getBackdropUrl(media?.images);
                        const isActive = index === current;

                        return (
                            <button
                                type="button"
                                key={media?.ids?.trakt ?? `thumb-${index}`}
                                onClick={() => api?.scrollTo(index)}
                                aria-label={`Show ${media?.title}`}
                                aria-current={isActive || undefined}
                                className="group/thumb min-w-0 flex-1 cursor-pointer py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:max-w-28 lg:py-0">
                                {src && (
                                    <img
                                        src={src}
                                        alt=""
                                        className={cn(
                                            "mb-2 hidden aspect-video w-full object-cover transition-opacity duration-300 lg:block",
                                            !isActive && "opacity-50 group-hover/thumb:opacity-100"
                                        )}
                                        decoding="async"
                                    />
                                )}
                                <span className={cn("block h-0.5", isActive ? "bg-foreground/60" : "bg-foreground/25")}>
                                    {isActive && (
                                        // The bar is the autoplay timer. paused! because the animation shorthand resets play state
                                        <span
                                            onAnimationEnd={() => api?.scrollNext()}
                                            className={cn(
                                                "block h-full origin-left bg-primary motion-safe:animate-hero-progress",
                                                "group-hover/hero:paused! group-active/hero:paused! group-has-[:is(a,button):focus-visible]/hero:paused!",
                                                paused && "paused!"
                                            )}
                                        />
                                    )}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="ml-auto flex shrink-0 lg:-mr-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="hidden md:inline-flex"
                        aria-label="Previous title"
                        onClick={() => api?.scrollPrev()}>
                        <ChevronLeft />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="motion-reduce:hidden"
                        aria-label={paused ? "Resume autoplay" : "Pause autoplay"}
                        onClick={() => setPaused(!paused)}>
                        {paused ? <Play /> : <Pause />}
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="hidden md:inline-flex"
                        aria-label="Next title"
                        onClick={() => api?.scrollNext()}>
                        <ChevronRight />
                    </Button>
                </div>
            </div>
        </Carousel>
    );
});
