"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/empty-state";
import { CommandGroup, CommandList } from "@/components/ui/command";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { FileContextMenu } from "@/features/files/components/file-context-menu";
import type { SearchState } from "@/features/search/hooks/use-search-logic";
import type { DebridFile } from "@/lib/debrid/types";
import type { TraktSearchResult } from "@/lib/trakt";
import { cn } from "@/lib/utils";
import { SearchFileItem } from "./search-file-item";
import { SearchHistorySection } from "./search-history-section";
import { SearchMediaItem } from "./search-media-item";
import { SearchSourceItem } from "./search-source-item";

interface SearchResultsProps {
    query: string;
    search: SearchState;
    onFileSelect: (file: DebridFile) => void;
    onMediaSelect: (result: TraktSearchResult) => void;
    onHistoryItemClick?: () => void;
    variant?: "modal" | "page";
    className?: string;
}

function PageSectionHeader({
    label,
    count,
    detail,
    loading,
    className,
}: {
    label: string;
    count?: number;
    detail?: string;
    loading?: boolean;
    className?: string;
}) {
    return (
        <div className={cn("flex items-center gap-2", className)}>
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

/** A titled block of rows: a command group in the dialog, a page section elsewhere */
function ResultSection({ isModal, header, children }: { isModal: boolean; header: ReactNode; children: ReactNode }) {
    if (!isModal) {
        return (
            <section className="space-y-4 sm:space-y-5">
                {header}
                {children}
            </section>
        );
    }
    return <CommandGroup heading={header}>{children}</CommandGroup>;
}

export function SearchResults({
    query,
    search,
    onFileSelect,
    onMediaSelect,
    onHistoryItemClick,
    variant = "modal",
    className,
}: SearchResultsProps) {
    const {
        linkedResult,
        linkedSource,
        fileResults = [],
        traktResults = [],
        sourceResults = [],
        isTraktSearching,
        isSettled,
        hasFileResults,
        hasTraktResults,
        hasSourceResults,
        hasAnyResults,
        totalCount,
    } = search;
    const trimmedQuery = query.trim();
    const isSearching = trimmedQuery.length > 2;

    if (trimmedQuery.length <= 2) {
        return (
            <div className={cn(variant === "modal" ? "py-4 space-y-6" : "space-y-8", className)}>
                <SearchHistorySection variant={variant} onItemClick={onHistoryItemClick} />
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

    if (!isSearching) return null;

    const isModal = variant === "modal";
    const listClass = isModal
        ? "space-y-1"
        : "-mx-4 lg:mx-0 divide-y divide-border/30 lg:border lg:border-border/40 lg:rounded-lg lg:overflow-hidden";
    const sectionsWrap = cn(isModal ? "py-2 space-y-4" : "space-y-10 sm:space-y-12", className);

    // In the dialog these are the options of its list; everything with a button of its own stays outside
    const options = (
        <>
            {linkedResult && (
                <ResultSection isModal={isModal} header={<PageSectionHeader label="From link" detail={linkedSource} />}>
                    <div className={listClass}>
                        <SearchMediaItem result={linkedResult} onSelect={onMediaSelect} variant={variant} />
                    </div>
                </ResultSection>
            )}

            {/* Your Files */}
            {hasFileResults && (
                <ResultSection
                    isModal={isModal}
                    header={<PageSectionHeader label="Your Files" count={fileResults.length} />}>
                    <FileContextMenu files={fileResults}>
                        <div className={listClass}>
                            {fileResults.map((file) => (
                                <SearchFileItem key={file.id} file={file} onSelect={onFileSelect} variant={variant} />
                            ))}
                        </div>
                    </FileContextMenu>
                </ResultSection>
            )}

            {/* Movies & Shows */}
            {(hasTraktResults || (isTraktSearching && !hasAnyResults)) && (
                <ResultSection
                    isModal={isModal}
                    header={
                        <PageSectionHeader
                            label="Movies & Shows"
                            count={hasTraktResults ? traktResults.length : undefined}
                            loading={isTraktSearching && !hasTraktResults}
                        />
                    }>
                    {hasTraktResults ? (
                        <div className={listClass}>
                            {traktResults.map((result) => {
                                const media = result.movie || result.show;
                                const type = result.movie ? "movie" : "show";
                                return (
                                    <SearchMediaItem
                                        key={`${type}-${media?.ids?.trakt}`}
                                        result={result}
                                        onSelect={onMediaSelect}
                                        variant={variant}
                                    />
                                );
                            })}
                        </div>
                    ) : (
                        <div className={isModal ? "" : "-mx-4 lg:mx-0"}>
                            <SectionSkeleton rows={3} />
                        </div>
                    )}
                </ResultSection>
            )}
        </>
    );

    return (
        <div className={sectionsWrap}>
            {isModal ? (
                <CommandList label="Results" className="max-h-none overflow-visible">
                    <div className="space-y-4">{options}</div>
                </CommandList>
            ) : (
                options
            )}

            {/* Sources */}
            {hasSourceResults && (
                <section className={isModal ? "space-y-2 px-1.5" : "space-y-4 sm:space-y-5"}>
                    <PageSectionHeader
                        label="Sources"
                        count={sourceResults.length}
                        className={isModal ? "px-3" : undefined}
                    />
                    <div className={listClass}>
                        {sourceResults.map((result) => (
                            <SearchSourceItem key={result.hash} result={result} />
                        ))}
                    </div>
                </section>
            )}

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
