"use client";

import { WarningCircleIcon, XIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ScrollCarouselItem } from "@/components/scroll-carousel";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { ArtPlaceholder } from "@/features/media/components/art-placeholder";
import { MediaCard } from "@/features/media/components/media-card";
import { MediaRow } from "@/features/media/components/media-row";
import { useTraktMostSearched } from "@/features/media/hooks/use-trakt";
import {
    useClearSearchHistory,
    useRecordSearchPick,
    useRemoveFromSearchHistory,
    useSearchHistory,
} from "@/features/search/hooks/use-search-history";
import { toHistoryMedia } from "@/features/search/lib/search-pick";
import type { SearchHistory } from "@/lib/db/schema";
import { getBackdropUrl, resolveImageUrl } from "@/lib/media/images";
import type { TraktMediaItem } from "@/lib/trakt";
import { cn } from "@/lib/utils";
import { SECTION_ACTION, SearchSection } from "./search-section";

/** As the poster rows on Home */
const POSTER_WIDTH = "w-30 sm:w-36 lg:w-40 2xl:w-48";

export function Recent() {
    const { data: history, isLoading } = useSearchHistory();
    const { mutate: clearAll } = useClearSearchHistory();
    const [confirmOpen, setConfirmOpen] = useState(false);

    return (
        <>
            <MediaRow
                title="Recent"
                isLoading={isLoading}
                skeleton={
                    <div className={cn("py-1", POSTER_WIDTH)}>
                        <Skeleton className="aspect-2/3 rounded-lg" />
                    </div>
                }
                action={
                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={isLoading}
                        onClick={() => setConfirmOpen(true)}
                        className={SECTION_ACTION}>
                        Clear all
                    </Button>
                }>
                {history?.map((entry) => (
                    <ScrollCarouselItem key={`${entry.provider}-${entry.providerId}`}>
                        <RecentPoster entry={entry} />
                    </ScrollCarouselItem>
                ))}
            </MediaRow>
            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Clear search history?"
                description="This removes every title from your recent searches. It cannot be undone."
                confirmText="Clear all"
                variant="destructive"
                onConfirm={() => clearAll({})}
            />
        </>
    );
}

/** Only the poster. A mouse or the keyboard gets a remove button on it, touch gets the menu by holding it */
function RecentPoster({ entry }: { entry: SearchHistory }) {
    const { mutate: recordPick } = useRecordSearchPick();
    const { mutate: removeEntry } = useRemoveFromSearchHistory();
    const { provider, providerId, title, metadata } = entry;
    const remove = () => removeEntry({ provider, providerId });

    return (
        <ContextMenu>
            <ContextMenuTrigger className={cn("group/recent relative py-1", POSTER_WIDTH)}>
                <MediaCard
                    media={toHistoryMedia(entry)}
                    type={metadata.type}
                    onClick={() => recordPick({ provider: "trakt", providerId, title, metadata })}
                />
                <Button
                    size="icon-sm"
                    aria-label={`Remove ${title} from recent searches`}
                    onClick={remove}
                    className="absolute top-3 right-2 bg-black/70 text-white opacity-0 transition-opacity group-hover/recent:opacity-100 hover:bg-black focus-visible:opacity-100 pointer-coarse:hidden">
                    <XIcon weight="bold" />
                </Button>
            </ContextMenuTrigger>
            <ContextMenuContent>
                <ContextMenuItem onClick={remove}>
                    <XIcon weight="bold" />
                    Remove from recent
                </ContextMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
}

/** One large tile and two rows of four beside and below it */
export const TILES = 9;
const TILE = "first:col-span-2 md:first:row-span-2 md:first:aspect-auto aspect-video rounded-lg";

export function MostSearched() {
    const { data: items, isError, refetch } = useTraktMostSearched(TILES);

    return (
        <SearchSection title="Most searched right now">
            {isError ? (
                <Alert>
                    <WarningCircleIcon weight="fill" />
                    <AlertTitle className="flex items-center justify-between gap-4">
                        Trakt did not answer
                        <Button variant="secondary" size="sm" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </AlertTitle>
                </Alert>
            ) : (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {items
                        ? items.map((item, index) => (
                              <BackdropTile
                                  key={(item.movie ?? item.show)?.ids?.slug ?? index}
                                  item={item}
                                  isLarge={index === 0}
                              />
                          ))
                        : Array.from({ length: TILES }, (_, i) => (
                              // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                              <Skeleton key={i} className={TILE} />
                          ))}
                </div>
            )}
        </SearchSection>
    );
}

function BackdropTile({ item, isLarge }: { item: TraktMediaItem; isLarge: boolean }) {
    const [logoFailed, setLogoFailed] = useState(false);
    const [backdropFailed, setBackdropFailed] = useState(false);
    const media = item.movie ?? item.show;
    if (!media?.ids) return null;

    const backdrop = getBackdropUrl(media.images);
    const logo = media.images?.logo?.[0];

    return (
        <Link
            href={`/${item.movie ? "movie" : "show"}s/${media.ids.slug}`}
            className={cn(
                "group dark relative block overflow-hidden bg-muted/30 text-foreground transition-transform duration-300 ease-out outline-none active:scale-[0.98] focus-ring",
                TILE
            )}>
            {backdrop && !backdropFailed ? (
                <img
                    src={backdrop}
                    alt=""
                    className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-hover"
                    decoding="async"
                    onError={() => setBackdropFailed(true)}
                />
            ) : (
                <ArtPlaceholder />
            )}
            <span className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent" />
            <span className={cn("absolute inset-x-0 bottom-0 p-3", isLarge && "sm:p-5")}>
                {logo && !logoFailed ? (
                    <img
                        src={resolveImageUrl(logo)}
                        alt={media.title}
                        className={cn(
                            "w-auto max-w-3/4 object-contain object-left-bottom",
                            isLarge ? "h-16 sm:h-24" : "h-9 sm:h-11"
                        )}
                        decoding="async"
                        onError={() => setLogoFailed(true)}
                    />
                ) : (
                    <span
                        className={cn(
                            "line-clamp-2 font-heading leading-tight font-semibold",
                            isLarge ? "text-2xl sm:text-4xl" : "text-sm sm:text-base"
                        )}>
                        {media.title}
                    </span>
                )}
            </span>
        </Link>
    );
}
