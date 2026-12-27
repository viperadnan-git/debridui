"use client";

import { useState } from "react";
import { HighlightProvider } from "@/components/highlight";
import { SkeletonRepeat } from "@/components/skeletons";
import { CommandGroup, CommandList } from "@/components/ui/command";
import { FileContextMenu } from "@/features/files/components/file-context-menu";
import type { SearchState } from "@/features/search/hooks/use-search-logic";
import { titleKey } from "@/features/search/lib/search-pick";
import type { DebridFile } from "@/lib/debrid/types";
import type { TraktSearchResult } from "@/lib/trakt";
import { SearchFileItem } from "./search-file-item";
import { SearchFilters } from "./search-filters";
import { NothingFound, SearchFailed, SearchOffline } from "./search-states";
import { SearchTitleItem } from "./search-title-item";
import { TitleDetailsSkeleton } from "./title-details";

interface SearchResultsProps {
    query: string;
    search: SearchState;
    onFileSelect: (file: DebridFile) => void;
    /** Another kind of result was chosen */
    onFilter: () => void;
    onMediaSelect: (result: TraktSearchResult) => void;
}

/** The list is what scrolls, so cmdk keeps the highlighted row in view */
export const SEARCH_LIST = "max-h-none min-h-0 scroll-py-2 overscroll-contain p-2";

const groupHeading = (label: string) => <h2 className="text-base font-semibold text-foreground">{label}</h2>;

export function TitlesSkeleton() {
    return (
        <SkeletonRepeat count={6}>
            <div className="flex items-center gap-4 p-2">
                <TitleDetailsSkeleton />
            </div>
        </SkeletonRepeat>
    );
}

const FILTERS = { titles: "Films and series", files: "Files" };

/** Files show when asked for, or when no title matches */
function useShownResults({ linkedResult, titles, fileResults, isTraktSearching, isLinkResolving }: SearchState) {
    const [filter, setFilter] = useState<keyof typeof FILTERS>("titles");
    const counts = {
        titles: isTraktSearching || isLinkResolving ? undefined : titles.length + (linkedResult ? 1 : 0),
        files: fileResults?.length ?? 0,
    };
    const shown: keyof typeof FILTERS =
        counts.files > 0 && (filter === "files" || counts.titles === 0) ? "files" : "titles";

    return { counts, shown, setFilter };
}

interface TitleResultsProps {
    search: SearchState;
    onSelect: (result: TraktSearchResult) => void;
}

function TitleResults({ search, onSelect }: TitleResultsProps) {
    const { linkedResult, linkedSource, titles, isTraktSearching } = search;

    // Rows are named by position, so the first stays highlighted when others take its place
    const titleRow = (result: TraktSearchResult, row: number) => {
        const media = result.movie ?? result.show;
        return (
            media && (
                <SearchTitleItem
                    key={titleKey(result)}
                    media={media}
                    type={result.movie ? "movie" : "show"}
                    value={`row-${row}`}
                    onSelect={() => onSelect(result)}
                />
            )
        );
    };

    return (
        <>
            {linkedResult && (
                <CommandGroup heading={groupHeading(`From ${linkedSource}`)} className="p-0 pb-3">
                    {titleRow(linkedResult, 0)}
                </CommandGroup>
            )}
            {isTraktSearching ? (
                <TitlesSkeleton />
            ) : (
                titles.map((result, i) => titleRow(result, i + (linkedResult ? 1 : 0)))
            )}
        </>
    );
}

export function SearchResults({ query, search, onFileSelect, onFilter, onMediaSelect }: SearchResultsProps) {
    const {
        linkedSource,
        fileResults: files = [],
        isFileError,
        isTraktError,
        isOffline,
        isSettled,
        hasAnyResults,
    } = search;
    const { counts, shown, setFilter } = useShownResults(search);
    const hasFailed = isFileError || isTraktError;

    return (
        // A pasted link is not text to look for
        <HighlightProvider value={linkedSource ? "" : query}>
            {files.length > 0 && (
                <div className="shrink-0 px-3 pt-2 pb-1">
                    <SearchFilters
                        labels={FILTERS}
                        counts={counts}
                        filter={shown}
                        setFilter={(next) => {
                            setFilter(next);
                            onFilter();
                        }}
                    />
                </div>
            )}

            {isSettled && hasFailed && (
                <SearchFailed
                    parts={[isTraktError && "Titles", isFileError && "Your files"]}
                    onRetry={search.retry}
                    className="mx-2 mt-2 w-auto shrink-0"
                />
            )}

            {/* Holds only options; everything with a button of its own stays outside. Each list starts at its top */}
            <CommandList key={shown} label={FILTERS[shown]} className={SEARCH_LIST}>
                {shown === "files" ? (
                    <FileContextMenu files={files}>
                        <div>
                            {files.map((file, i) => (
                                <SearchFileItem key={file.id} value={`row-${i}`} file={file} onSelect={onFileSelect} />
                            ))}
                        </div>
                    </FileContextMenu>
                ) : (
                    <TitleResults search={search} onSelect={onMediaSelect} />
                )}
            </CommandList>

            {isSettled &&
                !hasAnyResults &&
                !hasFailed &&
                (isOffline ? <SearchOffline /> : <NothingFound query={query} />)}
        </HighlightProvider>
    );
}
