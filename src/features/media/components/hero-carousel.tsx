"use client";

import { InfoIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { type KeyboardEvent, memo, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArtPlaceholder } from "@/components/art-placeholder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTraktTrendingMixed } from "@/features/media/hooks/use-trakt";
import { useWatchCount } from "@/features/media/hooks/use-trakt-user";
import { mediaKey } from "@/features/media/utils/media-key";
import { getTitleHref } from "@/features/media/utils/title-href";
import { getBackdropUrl, getPosterUrl, resolveImageUrl } from "@/lib/media/images";
import type { TraktMedia, TraktMediaItem } from "@/lib/trakt";
import { cn, formatLocalizedDate, formatRuntime, plural } from "@/lib/utils";
import { CreditRoll } from "./credit-roll";
import {
    HERO_CONTENT,
    HERO_CREDITS,
    HERO_OVERVIEW,
    HERO_SLIDE,
    HERO_TEXT,
    HeroCarouselSkeleton,
} from "./hero-carousel-skeleton";
import { HERO_FRAME } from "./hero-frame";
import { HeroLogo } from "./hero-logo";
import { MediaTitle } from "./media-title";
import { Rating } from "./rating";
import { WatchButton } from "./watch-button";
import { WatchedFact } from "./watched-mark";

/** Trakt links its `medium` artwork (1280px wide); `full` (1920px) and `thumb` (640px) sit beside it */
const sized = (url: string, size: "full" | "thumb") => url.replace("/medium/", `/${size}/`);

/** 44px, the least a touch target may be */
const HERO_ACTION = "h-11 gap-2 px-5 [&_svg]:size-5";

/** Dots left behind keep their progress while it fades, so it rewinds on return */
const restartAnimation = (element: HTMLElement | null) => {
    for (const animation of element?.getAnimations() ?? []) animation.currentTime = 0;
};

interface HeroMediaProps {
    media: TraktMedia;
    type: "movie" | "show";
}

function HeroArt({ media, index }: { media: TraktMedia; index: number }) {
    const poster = getPosterUrl(media.images);
    const image = getBackdropUrl(media.images) ?? poster;
    if (!image) return <ArtPlaceholder />;

    return (
        <picture>
            {poster && <source media="(orientation: portrait) and (width < 48rem)" srcSet={poster} />}
            <source media="(width >= 48rem)" srcSet={sized(image, "full")} />
            {/* Upright phones fade out the lower poster, where many print the title */}
            <img
                src={image}
                alt=""
                className="absolute inset-0 size-full object-cover object-[50%_25%] max-md:portrait:object-top max-md:portrait:mask-b-from-25% max-md:portrait:mask-b-to-62%"
                loading={index < 2 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                decoding="async"
            />
        </picture>
    );
}

function HeroFacts({ media, type }: HeroMediaProps) {
    const count = useWatchCount(type, media.ids);
    const watched = !!count?.completed && <WatchedFact count={count} />;

    return (
        <div className="flex items-center gap-x-2 text-sm font-medium whitespace-nowrap tabular-nums sm:gap-x-3">
            {media.year && <span>{media.year}</span>}
            <Rating imdb={media.imdbRating} fallback={media.rating} />
            {type === "movie"
                ? !!media.runtime && <span>{formatRuntime(media.runtime)}</span>
                : !!media.aired_episodes && (watched || <span>{plural(media.aired_episodes, "episode")}</span>)}
            {media.certification && <Badge variant="outline">{media.certification}</Badge>}
            {type === "movie" && watched}
        </div>
    );
}

function HeroActions({ media, type }: HeroMediaProps) {
    const href = getTitleHref({ [type]: media });

    return (
        <div className="flex gap-3">
            {type === "show" ? (
                <Link
                    href={`${href}?season=latest#seasons`}
                    className={cn(buttonVariants({ size: "lg" }), HERO_ACTION, "max-sm:flex-1")}>
                    <PlayIcon aria-hidden />
                    Browse episodes
                </Link>
            ) : (
                media.ids?.imdb && (
                    <WatchButton request={{ imdbId: media.ids.imdb, type, media, runtime: media.runtime }}>
                        <Button size="lg" className={cn(HERO_ACTION, "max-sm:flex-1")}>
                            <PlayIcon aria-hidden />
                            Watch now
                        </Button>
                    </WatchButton>
                )
            )}
            <Link
                href={href}
                className={cn(
                    buttonVariants({ variant: "secondary", size: "lg" }),
                    HERO_ACTION,
                    "max-sm:w-11 max-sm:px-0"
                )}>
                <InfoIcon aria-hidden />
                <span className="max-sm:sr-only">More info</span>
            </Link>
        </div>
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
    const genres = media.genres?.map((genre) => genre.replaceAll("-", " ")) ?? [];
    const released = formatLocalizedDate(media.released ?? media.first_aired);

    return (
        <div inert={!isActive} className={HERO_SLIDE}>
            <HeroArt media={media} index={index} />
            <div className="absolute inset-0 bg-linear-to-t from-background via-background/50 via-30% to-transparent to-70% max-md:portrait:hidden" />
            <div className="absolute inset-0 bg-linear-to-r from-background/85 via-background/40 via-40% to-transparent to-70% max-md:portrait:hidden" />

            <div
                className={cn(
                    HERO_CONTENT,
                    "transition-opacity ease-out",
                    isActive ? "duration-300" : "opacity-0 duration-150"
                )}>
                <div className={HERO_TEXT}>
                    <MediaTitle media={media} />
                    {media.tagline && (
                        <p className="line-clamp-2 font-heading text-xl leading-snug text-pretty text-foreground/80 max-md:hidden">
                            {media.tagline}
                        </p>
                    )}
                    <HeroFacts media={media} type={type} />

                    {/* From `lg` the credits list these */}
                    <p className="flex gap-x-3 text-sm whitespace-nowrap text-muted-foreground lg:hidden">
                        <span className="truncate capitalize">{genres.slice(0, 2).join(", ")}</span>
                        {!!item.watchers && (
                            <span className="tabular-nums">{item.watchers.toLocaleString()} watching now</span>
                        )}
                    </p>

                    <HeroActions media={media} type={type} />

                    <p className={cn(HERO_OVERVIEW, "line-clamp-2 text-pretty text-foreground/80 lg:line-clamp-3")}>
                        {media.overview}
                    </p>
                </div>

                {/* Only what came with the list: asking for the cast would cost a request per title */}
                <CreditRoll
                    className={HERO_CREDITS}
                    credits={[
                        { role: "Genres", names: genres.slice(0, 3).map((name) => ({ name })) },
                        { role: "Released", names: released ? [{ name: released }] : [] },
                        {
                            role: "Watching now",
                            names: item.watchers ? [{ name: `${item.watchers.toLocaleString()} people` }] : [],
                        },
                    ].filter((credit) => credit.names.length)}
                />
            </div>
        </div>
    );
});

export function HeroCarousel() {
    const scrollerRef = useRef<HTMLDivElement>(null);
    const [current, setCurrent] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const { data, isLoading } = useTraktTrendingMixed(10);
    const items = data?.mixed;
    const hasItems = !!items?.length;

    useEffect(() => {
        if (hasItems) scrollerRef.current?.focus({ preventScroll: true, focusVisible: false });
    }, [hasItems]);

    if (isLoading) return <HeroCarouselSkeleton />;

    if (!items?.length) return null;

    const showSlide = (index: number) => {
        const scroller = scrollerRef.current;
        if (!scroller) return;
        const next = (index + items.length) % items.length;
        // Only neighbours slide; anything further would sweep past every title between, so it fades in
        const isNeighbour = Math.abs(next - current) === 1;
        scroller.scrollTo({ left: next * scroller.clientWidth, behavior: isNeighbour ? "auto" : "instant" });
        if (!isNeighbour && next !== current) {
            scroller.animate({ opacity: [0, 1] }, { duration: 300, easing: "ease-out" });
        }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        // Alt or Cmd with an arrow is the browser's back and forward
        if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        const scroller = scrollerRef.current;
        if (!scroller) return;
        // Instant, so quick presses each count
        const next = (current + (event.key === "ArrowLeft" ? -1 : 1) + items.length) % items.length;
        scroller.scrollTo({ left: next * scroller.clientWidth, behavior: "instant" });

        // The slide left behind turns inert and would drop the focus, so the same button of the next one takes it
        const focused = document.activeElement;
        const controls = (index: number) => [...scroller.children[index].querySelectorAll<HTMLElement>("a, button")];
        const position = controls(current).indexOf(focused as HTMLElement);
        const isDot = focused?.hasAttribute("data-dot");
        flushSync(() => setCurrent(next));
        if (position >= 0) (controls(next)[position] ?? scroller).focus({ preventScroll: true });
        else if (isDot) event.currentTarget.querySelector<HTMLElement>("[data-dot][aria-current]")?.focus();
    };

    return (
        <section
            aria-label="Trending now"
            aria-roledescription="carousel"
            onKeyDownCapture={handleKeyDown}
            className={cn(HERO_FRAME, "group/hero")}>
            {/* Native scrolling: the browser, not a script, tells a swipe from scrolling the page */}
            <div
                ref={scrollerRef}
                // Not a Tab stop and no ring: its buttons are the stops, and the arrows work from any of them
                tabIndex={-1}
                onScroll={({ currentTarget: el }) => setCurrent(Math.round(el.scrollLeft / el.clientWidth))}
                className="flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain outline-none scrollbar-none [-webkit-tap-highlight-color:transparent] motion-safe:scroll-smooth">
                {items.map((item, index) => (
                    <div key={mediaKey(item)} className="w-full shrink-0 snap-start snap-always">
                        <HeroSlide item={item} index={index} isActive={index === current} />
                    </div>
                ))}
            </div>
            <HeroLogo />

            {/* Pointing at a dot previews its title */}
            <div className="absolute inset-x-0 bottom-0 flex justify-center lg:pb-3">
                {items.map((item, index) => {
                    const media = item.movie ?? item.show;
                    const preview = media?.images?.thumb?.[0] ?? media?.images?.fanart?.[0];
                    const isActive = index === current;

                    return (
                        <Tooltip key={mediaKey(item)}>
                            <TooltipTrigger
                                data-dot
                                // One Tab stop for all of them
                                tabIndex={isActive ? 0 : -1}
                                onClick={() => showSlide(index)}
                                aria-label={`Show ${media?.title}`}
                                aria-current={isActive || undefined}
                                className="group/dot flex h-11 items-center rounded-full px-0.5 focus-ring lg:h-8">
                                {/* Clipped, not resized: the other dots stay put and the ends stay round */}
                                <span
                                    className={cn(
                                        "block h-1.5 w-5 transition-[clip-path,background-color] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]",
                                        isActive
                                            ? "bg-foreground/40 [clip-path:inset(0_0_round_3px)]"
                                            : "bg-foreground/30 [clip-path:inset(0_7px_round_3px)] pointer-fine:group-hover/dot:bg-foreground/70"
                                    )}>
                                    {/* The dot is the autoplay timer. paused! because the animation shorthand resets play state */}
                                    <span
                                        ref={isActive ? restartAnimation : undefined}
                                        onAnimationEnd={() => showSlide(current + 1)}
                                        className={cn(
                                            "block h-full rounded-full bg-brand motion-safe:animate-hero-progress",
                                            isActive
                                                ? "group-hover/hero:paused! group-active/hero:paused! group-has-[:is(a,button):focus-visible]/hero:paused!"
                                                : "paused! opacity-0 transition-opacity duration-150 ease-out",
                                            isPaused && "paused!"
                                        )}
                                    />
                                </span>
                            </TooltipTrigger>
                            <TooltipContent className="block w-56 max-w-none p-1 text-left">
                                {preview && (
                                    <img
                                        src={sized(resolveImageUrl(preview), "thumb")}
                                        alt=""
                                        width={640}
                                        height={360}
                                        className="aspect-video w-full rounded-lg object-cover"
                                    />
                                )}
                                <span className="block truncate px-2 pt-1.5 text-sm font-medium">{media?.title}</span>
                                {!!item.watchers && (
                                    <span className="block px-2 pb-1 text-background/70 tabular-nums">
                                        {item.watchers.toLocaleString()} watching now
                                    </span>
                                )}
                            </TooltipContent>
                        </Tooltip>
                    );
                })}
                <button
                    type="button"
                    onClick={() => setIsPaused(!isPaused)}
                    aria-label={isPaused ? "Play slideshow" : "Pause slideshow"}
                    className="flex h-11 w-11 items-center justify-center rounded-full text-foreground/60 transition-colors focus-ring motion-reduce:hidden lg:h-8 lg:w-8 pointer-fine:hover:text-foreground">
                    {isPaused ? (
                        <PlayIcon aria-hidden className="size-4" />
                    ) : (
                        <PauseIcon aria-hidden className="size-4" />
                    )}
                </button>
            </div>
        </section>
    );
}
