"use client";

import Link from "next/link";
import { Item } from "@/components/ui/item";
import { TitleDetails, TitleDetailsSkeleton } from "@/features/search/components/title-details";
import { useRecordSearchPick } from "@/features/search/hooks/use-search-history";
import { getTitleHref, titleKey, toSearchPick } from "@/features/search/lib/search-pick";
import type { TraktSearchResult } from "@/lib/trakt";
import { cn } from "@/lib/utils";

export const RESULT_LIST = "grid gap-3";
export const RESULT_ROW = "flex-nowrap items-center gap-4 rounded-2xl p-2.5 pr-4";

function TitleRow({ result }: { result: TraktSearchResult }) {
    const { mutate: recordPick } = useRecordSearchPick();
    const media = result.movie ?? result.show;
    if (!media) return null;

    return (
        <Item
            variant="muted"
            render={
                <Link
                    href={getTitleHref(result)}
                    onClick={() => {
                        const pick = toSearchPick(result);
                        if (pick) recordPick(pick);
                    }}
                />
            }
            className={cn(
                RESULT_ROW,
                "bg-card [content-visibility:auto] [contain-intrinsic-size:auto_10rem] sm:[contain-intrinsic-size:auto_10.25rem]"
            )}>
            <TitleDetails media={media} type={result.movie ? "movie" : "show"} />
        </Item>
    );
}

export function TitleList({ results }: { results: TraktSearchResult[] }) {
    return (
        <div className={RESULT_LIST}>
            {results.map((result) => (
                <TitleRow key={titleKey(result)} result={result} />
            ))}
        </div>
    );
}

export function TitlesSkeleton() {
    return (
        <div className={RESULT_LIST}>
            {Array.from({ length: 6 }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                <div key={i} className={cn("flex bg-card", RESULT_ROW)}>
                    <TitleDetailsSkeleton />
                </div>
            ))}
        </div>
    );
}
