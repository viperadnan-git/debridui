"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { EmptyState } from "@/components/empty-state";
import { CommandGroup, CommandList } from "@/components/ui/command";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { FileContextMenu } from "@/features/files/components/file-context-menu";
import type { SearchState } from "@/features/search/hooks/use-search-logic";
import type { DebridFile } from "@/lib/debrid/types";
import type { TraktSearchResult } from "@/lib/trakt";
import { SearchFileItem } from "./search-file-item";
import { SearchHistorySection } from "./search-history-section";
import { SearchMediaItem } from "./search-media-item";

interface SearchResultsProps {
    query: string;
    search: SearchState;
    onFileSelect: (file: DebridFile) => void;
    onMediaSelect: (result: TraktSearchResult) => void;
    onHistoryItemClick?: () => void;
}

function ResultHeading({
    label,
    count,
    detail,
    loading,
}: {
    label: string;
    count?: number;
    detail?: string;
    loading?: boolean;
}) {
    return (
        <div className="flex items-center gap-2">
            <h2 className="text-sm font-medium">{label}</h2>
            {detail ? <span className="text-xs text-muted-foreground">· {detail}</span> : null}
            {loading ? (
                <Spinner className="size-3 text-muted-foreground/60" />
            ) : count !== undefined ? (
                <span className="text-[10px] sm:text-xs text-muted-foreground tabular-nums">
                    · {String(count).padStart(2, "0")}
                </span>
            ) : null}
        </div>
    );
}

function SectionSkeleton({ rows = 3 }: { rows?: number }) {
    return (
        <div className="divide-y divide-border/30">
            {Array.from({ length: rows }, (_, i) => `skeleton-${i}`).map((id) => (
                <div key={id} className="flex items-start gap-3 sm:gap-4 px-4 lg:px-5 py-3.5 lg:py-4">
                    <Skeleton className="w-16 h-24 sm:w-20 sm:h-28 shrink-0 rounded-lg" />
                    <div className="flex-1 min-w-0 space-y-2 pt-1">
                        <Skeleton className="h-4 sm:h-5 w-3/4" />
                        <Skeleton className="h-3 w-1/3" />
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-2/3" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function SearchResults({ query, search, onFileSelect, onMediaSelect, onHistoryItemClick }: SearchResultsProps) {
    const {
        linkedResult,
        linkedSource,
        fileResults = [],
        traktResults = [],
        isTraktSearching,
        isSettled,
        hasFileResults,
        hasTraktResults,
        hasAnyResults,
        totalCount,
    } = search;
    const trimmedQuery = query.trim();

    if (trimmedQuery.length <= 2) {
        return (
            <div className="space-y-6 py-4">
                <SearchHistorySection onItemClick={onHistoryItemClick} />
                <EmptyState
                    icon={<MagnifyingGlassIcon weight="bold" />}
                    title="Start searching"
                    description={
                        trimmedQuery.length > 0
                            ? "Type at least 3 characters"
                            : "Type to discover movies, TV shows, and your files"
                    }
                />
            </div>
        );
    }

    // These are the options of its list; everything with a button of its own stays outside
    const options = (
        <>
            {linkedResult && (
                <CommandGroup heading={<ResultHeading label="From link" detail={linkedSource} />}>
                    <div className="space-y-1">
                        <SearchMediaItem result={linkedResult} onSelect={onMediaSelect} />
                    </div>
                </CommandGroup>
            )}

            {/* Your Files */}
            {hasFileResults && (
                <CommandGroup heading={<ResultHeading label="Your Files" count={fileResults.length} />}>
                    <FileContextMenu files={fileResults}>
                        <div className="space-y-1">
                            {fileResults.map((file) => (
                                <SearchFileItem key={file.id} file={file} onSelect={onFileSelect} />
                            ))}
                        </div>
                    </FileContextMenu>
                </CommandGroup>
            )}

            {/* Movies & Shows */}
            {(hasTraktResults || (isTraktSearching && !hasAnyResults)) && (
                <CommandGroup
                    heading={
                        <ResultHeading
                            label="Movies & Shows"
                            count={hasTraktResults ? traktResults.length : undefined}
                            loading={isTraktSearching && !hasTraktResults}
                        />
                    }>
                    {hasTraktResults ? (
                        <div className="space-y-1">
                            {traktResults.map((result) => {
                                const media = result.movie || result.show;
                                const type = result.movie ? "movie" : "show";
                                return (
                                    <SearchMediaItem
                                        key={`${type}-${media?.ids?.trakt}`}
                                        result={result}
                                        onSelect={onMediaSelect}
                                    />
                                );
                            })}
                        </div>
                    ) : (
                        <SectionSkeleton rows={3} />
                    )}
                </CommandGroup>
            )}
        </>
    );

    return (
        <div className="space-y-4 py-2">
            <CommandList label="Results" className="max-h-none overflow-visible">
                <div className="space-y-4">{options}</div>
            </CommandList>

            {/* Summary footer */}
            {isSettled && hasAnyResults && (
                <div className="flex items-center justify-center gap-3 pt-2">
                    <Separator className="data-horizontal:w-12" />
                    <span className="text-xs text-muted-foreground tabular-nums">
                        End · {String(totalCount).padStart(2, "0")} results
                    </span>
                    <Separator className="data-horizontal:w-12" />
                </div>
            )}

            {isSettled && !hasAnyResults && (
                <EmptyState
                    icon={<MagnifyingGlassIcon weight="bold" />}
                    title="No results found"
                    description="Try different keywords or check your spelling"
                />
            )}
        </div>
    );
}
