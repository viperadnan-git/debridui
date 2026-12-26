"use client";

import { FilmSlateIcon, TelevisionSimpleIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Item } from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { ArtPlaceholder } from "@/features/media/components/art-placeholder";
import { Rating } from "@/features/media/components/rating";
import { useRecordSearchPick } from "@/features/search/hooks/use-search-history";
import { toSearchPick } from "@/features/search/lib/search-pick";
import { getPosterUrl } from "@/lib/media/images";
import type { TraktSearchResult } from "@/lib/trakt";
import { cn, formatRuntime } from "@/lib/utils";

/** Where a result leads, and the click that puts it in the recent searches */
function useTitleLink(result: TraktSearchResult) {
    const { mutate: recordPick } = useRecordSearchPick();
    const ids = (result.movie ?? result.show)?.ids;

    return {
        href: `/${result.movie ? "movie" : "show"}s/${ids?.slug || ids?.imdb}`,
        onClick: () => {
            const pick = toSearchPick(result);
            if (pick) recordPick(pick);
        },
    };
}

function TitleMeta({ result }: { result: TraktSearchResult }) {
    const media = result.movie ?? result.show;
    const TypeIcon = result.movie ? FilmSlateIcon : TelevisionSimpleIcon;

    return (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
            <span className="flex items-center gap-1.5">
                <TypeIcon className="size-[1.2em] text-brand-text" aria-hidden />
                {result.movie ? "Film" : "Series"}
            </span>
            {media?.year && <span>{media.year}</span>}
            <Rating fallback={media?.rating} />
            {!!media?.runtime && <span>{formatRuntime(media.runtime)}</span>}
            {!!media?.genres?.length && (
                <span className="first-letter:uppercase">
                    {media.genres.slice(0, 2).join(", ").replaceAll("-", " ")}
                </span>
            )}
        </p>
    );
}

const LIST = "grid gap-3";
const ROW = "flex-nowrap items-center gap-4 rounded-2xl p-2.5 pr-4";
const POSTER = "relative aspect-2/3 w-20 shrink-0 overflow-hidden rounded-lg sm:w-24";

function TitleRow({ result }: { result: TraktSearchResult }) {
    const link = useTitleLink(result);
    const [failed, setFailed] = useState(false);
    const media = result.movie ?? result.show;
    if (!media) return null;
    const poster = getPosterUrl(media.images);

    return (
        <Item
            variant="muted"
            render={<Link {...link} />}
            className={cn(
                ROW,
                "group bg-card [content-visibility:auto] [contain-intrinsic-size:auto_8.75rem] sm:[contain-intrinsic-size:auto_10.25rem]"
            )}>
            <div className={cn(POSTER, "bg-muted/30")}>
                {poster && !failed ? (
                    <img
                        src={poster}
                        alt=""
                        className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        loading="lazy"
                        decoding="async"
                        onError={() => setFailed(true)}
                    />
                ) : (
                    <ArtPlaceholder />
                )}
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="line-clamp-2 text-base leading-snug font-medium sm:text-lg">{media.title}</h3>
                <TitleMeta result={result} />
                {media.overview && (
                    <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">{media.overview}</p>
                )}
            </div>
        </Item>
    );
}

export function TitleList({ results }: { results: TraktSearchResult[] }) {
    return (
        <div className={LIST}>
            {results.map((result) => (
                <TitleRow key={`${result.type}-${(result.movie ?? result.show)?.ids?.trakt}`} result={result} />
            ))}
        </div>
    );
}

export function TitlesSkeleton() {
    return (
        <div className={LIST}>
            {Array.from({ length: 6 }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                <div key={i} className={cn("flex bg-card", ROW)}>
                    <Skeleton className={POSTER} />
                    <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-6 w-2/3" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-9 w-full" />
                    </div>
                </div>
            ))}
        </div>
    );
}
