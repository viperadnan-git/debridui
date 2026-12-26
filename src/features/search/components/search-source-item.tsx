"use client";

import { HardDrivesIcon, LightningIcon, UsersThreeIcon } from "@phosphor-icons/react";
import { memo } from "react";
import { AddSourceButton } from "@/features/media/components/sources";
import type { TorBoxSearchResult } from "@/lib/debrid/torbox";
import { formatSize } from "@/lib/utils";
import { SearchItemWrapper } from "./search-item-wrapper";

interface SearchSourceItemProps {
    result: TorBoxSearchResult;
    variant?: "modal" | "page";
    className?: string;
}

const SourceContent = memo(function SourceContent({ result }: { result: TorBoxSearchResult }) {
    return (
        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
            <div className="flex-1 min-w-0 space-y-1.5">
                {/* Status row */}
                <div className="flex items-center gap-2">
                    {result.cached ? (
                        <span className="inline-flex items-center gap-1 text-xs text-foreground">
                            <LightningIcon className="size-3" /> Cached
                        </span>
                    ) : (
                        <span className="text-xs text-muted-foreground">Uncached</span>
                    )}
                    <span className="text-muted-foreground/60">·</span>
                    <span className="text-xs text-muted-foreground">{result.type}</span>
                </div>

                {/* Title */}
                <h3 className="font-medium leading-snug wrap-break-word text-sm sm:text-base">{result.raw_title}</h3>

                {/* Metadata */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                        <HardDrivesIcon className="size-3" />
                        <span className="tabular-nums">{formatSize(result.size)}</span>
                    </span>
                    {result.files > 1 && (
                        <>
                            <span className="text-muted-foreground/60">·</span>
                            <span className="tabular-nums">{result.files} files</span>
                        </>
                    )}
                    <span className="text-muted-foreground/60">·</span>
                    <span className="inline-flex items-center gap-1">
                        <UsersThreeIcon className="size-3" />
                        <span className="tabular-nums">
                            {result.last_known_seeders}/{result.last_known_peers}
                        </span>
                    </span>
                    <span className="text-muted-foreground/60">·</span>
                    <span>{result.age}</span>
                </div>
            </div>

            {/* Action */}
            <div className="shrink-0 self-start sm:self-center">
                <AddSourceButton magnet={result.magnet} />
            </div>
        </div>
    );
});

export const SearchSourceItem = memo(function SearchSourceItem({
    result,
    variant = "modal",
    className,
}: SearchSourceItemProps) {
    return (
        <SearchItemWrapper
            variant={variant}
            commandValue={`source-${result.hash}-${result.title}`}
            commandKeywords={[result.title, result.raw_title, result.hash]}
            className={className}>
            <SourceContent result={result} />
        </SearchItemWrapper>
    );
});
