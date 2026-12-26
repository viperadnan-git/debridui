"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PAGE_COLUMN } from "@/components/layout/page-column";
import { InputGroupInput } from "@/components/ui/input-group";
import { useTraktMedia, useTraktMostSearched } from "@/features/media/hooks/use-trakt";
import { SEARCH_INPUT, SearchField } from "@/features/search/components/search-field";
import { SearchFilters } from "@/features/search/components/search-filters";
import { useSearchHistory } from "@/features/search/hooks/use-search-history";
import { MIN_QUERY_LENGTH, usePeopleSearch, useSearchLogic } from "@/features/search/hooks/use-search-logic";
import { useSearchQuery } from "@/features/search/hooks/use-search-query";
import { SEARCH_INPUT_ID, takeFocusRequest } from "@/features/search/lib/search-focus";
import { cn } from "@/lib/utils";
import { FILTERS, type Filter, groupResults } from "./search-groups";
import { SearchResults } from "./search-results";
import { SearchStage } from "./search-stage";
import { MostSearched, Recent, TILES } from "./search-start";

export function SearchView() {
    const initialQuery = useSearchParams().get("q") ?? "";
    const inputRef = useRef<HTMLInputElement>(null);
    const { query, setQuery, debouncedQuery } = useSearchQuery(initialQuery);
    const [filter, setFilter] = useState<Filter>("all");

    // Every search starts with all its results
    const [filteredQuery, setFilteredQuery] = useState(debouncedQuery);
    if (filteredQuery !== debouncedQuery) {
        setFilteredQuery(debouncedQuery);
        setFilter("all");
    }

    // On phones the page opens without the keyboard, unless it was asked for
    useEffect(() => {
        if (takeFocusRequest() || window.matchMedia("(min-width: 768px)").matches) inputRef.current?.focus();
    }, []);

    // Mirrors the query to `?q=` with replaceState, so the progress bar doesn't run on every search
    useEffect(() => {
        const url = new URL(window.location.href);
        if ((url.searchParams.get("q") ?? "") === debouncedQuery) return;
        if (debouncedQuery) url.searchParams.set("q", debouncedQuery);
        else url.searchParams.delete("q");
        window.history.replaceState(window.history.state, "", url);
    }, [debouncedQuery]);

    const search = useSearchLogic({ query: debouncedQuery });
    const people = usePeopleSearch(debouncedQuery);
    const isSearch = debouncedQuery.length >= MIN_QUERY_LENGTH;
    const groups = groupResults(search, people);

    // The title opened last is the backdrop, whatever is typed. Without one, the most searched title is
    const { data: history, isLoading: isHistoryLoading } = useSearchHistory();
    const last = history?.[0];
    const hasRecent = isHistoryLoading || !!last;
    const { media: backdrop } = useTraktMedia({
        id: last ? (last.metadata.slug ?? last.providerId) : "",
        type: last?.metadata.type ?? "movie",
    });
    const top = useTraktMostSearched(TILES).data?.[0];
    const images = hasRecent ? backdrop?.images : (top?.movie ?? top?.show)?.images;

    return (
        <>
            <form
                // Floats over the artwork, and over the results once they scroll under it
                className={cn(
                    "dark sticky top-[calc(env(safe-area-inset-top)+0.5rem)] z-20 text-foreground md:top-13",
                    PAGE_COLUMN
                )}
                onSubmit={(e) => {
                    e.preventDefault();
                    inputRef.current?.blur();
                }}>
                <SearchField
                    query={query}
                    isLoading={query.trim() !== debouncedQuery || !search.isSettled || people.isLoading}
                    onClear={() => {
                        setQuery("");
                        inputRef.current?.focus();
                    }}
                    className="h-(--field-h) bg-popover shadow-md shadow-black/25 ring-1 ring-foreground/10">
                    <InputGroupInput
                        ref={inputRef}
                        id={SEARCH_INPUT_ID}
                        type="search"
                        enterKeyHint="search"
                        autoComplete="off"
                        aria-label="Search films, series, people and files"
                        placeholder="Films, series, people or files"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className={cn(
                            SEARCH_INPUT,
                            "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
                        )}
                    />
                </SearchField>
            </form>

            {/* One stage for both views, so typing leaves its artwork alone */}
            <SearchStage images={images}>
                {isSearch ? (
                    <div className="-mx-4 overflow-x-auto px-4 pt-3 pb-1 scrollbar-none lg:mx-0 lg:px-0">
                        <SearchFilters
                            labels={{ ...FILTERS, files: groups.files.length ? FILTERS.files : undefined }}
                            counts={groups.counts}
                            filter={filter}
                            setFilter={setFilter}
                        />
                    </div>
                ) : (
                    hasRecent && (
                        // Takes back the room the posters keep for the focus ring
                        <div className="-mb-1 pt-4">
                            <Recent />
                        </div>
                    )
                )}
            </SearchStage>

            {isSearch ? (
                <SearchResults
                    key={debouncedQuery}
                    query={debouncedQuery}
                    search={search}
                    people={people}
                    groups={groups}
                    filter={filter}
                    setFilter={setFilter}
                />
            ) : (
                // With the 4px under the stage: a section's gap, or the gap below the field
                <div className={cn(hasRecent ? "pt-8 lg:pt-11" : "pt-3", PAGE_COLUMN)}>
                    <MostSearched />
                </div>
            )}
        </>
    );
}
