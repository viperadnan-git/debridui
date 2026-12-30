"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { SkeletonRepeat } from "@/components/skeletons";
import { Item } from "@/components/ui/item";
import { titleKey } from "@/features/media/utils/media-key";
import { getTitleHref } from "@/features/media/utils/title-href";
import { TitleDetails, TitleDetailsSkeleton } from "@/features/search/components/title-details";
import { useRecordSearchPick } from "@/features/search/hooks/use-search-history";
import { toSearchPick } from "@/features/search/lib/search-pick";
import type { TraktSearchResult } from "@/lib/trakt";
import { cn } from "@/lib/utils";

export function ResultRow({ className, ...props }: ComponentProps<typeof Item>) {
    return <Item className={cn("flex-nowrap gap-4 bg-card p-2.5 pr-4", className)} {...props} />;
}

function TitleRow({ result }: { result: TraktSearchResult }) {
    const { mutate: recordPick } = useRecordSearchPick();
    const media = result.movie ?? result.show;
    if (!media) return null;

    return (
        <ResultRow
            render={
                <Link
                    href={getTitleHref(result)}
                    onClick={() => {
                        const pick = toSearchPick(result);
                        if (pick) recordPick(pick);
                    }}
                />
            }
            className="[content-visibility:auto] [contain-intrinsic-size:auto_8.875rem] sm:[contain-intrinsic-size:auto_10.25rem]">
            <TitleDetails media={media} type={result.movie ? "movie" : "show"} />
        </ResultRow>
    );
}

export function TitleList({ results }: { results: TraktSearchResult[] }) {
    return (
        <div className="grid gap-3">
            {results.map((result) => (
                <TitleRow key={titleKey(result)} result={result} />
            ))}
        </div>
    );
}

export function TitlesSkeleton() {
    return (
        <div className="grid gap-3">
            <SkeletonRepeat count={6}>
                <ResultRow>
                    <TitleDetailsSkeleton />
                </ResultRow>
            </SkeletonRepeat>
        </div>
    );
}
