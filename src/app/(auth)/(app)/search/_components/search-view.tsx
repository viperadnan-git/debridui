"use client";

import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { useEffect, useRef } from "react";
import { PAGE_COLUMN } from "@/components/layout/page-column";
import { InputGroupInput } from "@/components/ui/input-group";
import { SearchField } from "@/features/search/components/search-field";
import { SearchFilters } from "@/features/search/components/search-filters";
import { useSearchHistory } from "@/features/search/hooks/use-search-history";
import { MIN_QUERY_LENGTH, usePeopleSearch, useSearchLogic } from "@/features/search/hooks/use-search-logic";
import { useSearchQuery } from "@/features/search/hooks/use-search-query";
import { SEARCH_INPUT_ID, takeFocusRequest } from "@/features/search/lib/search-focus";
import { cn } from "@/lib/utils";
import { FILTERS, type Filter, groupResults } from "./search-groups";
import { SearchResults } from "./search-results";
import { MostSearched, Recent } from "./search-start";

const PARAMS = {
    q: parseAsString.withDefault(""),
    show: parseAsStringLiteral(Object.keys(FILTERS) as Filter[]).withDefault("all"),
};

export function SearchView() {
    const [{ q, show }, setParams] = useQueryStates(PARAMS);
    const inputRef = useRef<HTMLInputElement>(null);
    const { query, setQuery, debouncedQuery } = useSearchQuery(q);

    // Every search starts with all its results
    const filter = debouncedQuery === q ? show : "all";
    const setFilter = (next: Filter) => setParams({ show: next });

    // On phones the page opens without the keyboard, unless it was asked for
    useEffect(() => {
        if (takeFocusRequest() || window.matchMedia("(min-width: 768px)").matches) inputRef.current?.focus();
    }, []);

    useEffect(() => {
        if (debouncedQuery !== q) setParams({ q: debouncedQuery, show: null });
    }, [debouncedQuery, q, setParams]);

    const search = useSearchLogic(debouncedQuery);
    const people = usePeopleSearch(debouncedQuery);
    const isSearch = debouncedQuery.length >= MIN_QUERY_LENGTH;
    const groups = groupResults(search, people);

    const { data: history, isLoading: isHistoryLoading } = useSearchHistory();
    const hasRecent = isHistoryLoading || !!history?.length;

    return (
        <>
            <form
                // Floats over the results once they scroll under it; the backing hides them above the field
                className={cn(
                    "sticky top-[calc(env(safe-area-inset-top)+0.5rem)] z-20 md:top-13",
                    "before:absolute before:-inset-x-4 before:-top-[calc(env(safe-area-inset-top)+0.5rem)] before:-bottom-2 before:-z-10 before:bg-linear-to-b before:from-background before:from-80% before:to-transparent",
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
                    className="h-13 bg-popover shadow-md ring-1 ring-foreground/10">
                    <InputGroupInput
                        ref={inputRef}
                        id={SEARCH_INPUT_ID}
                        data-page-search
                        type="search"
                        enterKeyHint="search"
                        autoComplete="off"
                        aria-label="Search films, series, people and files"
                        placeholder="Films, series, people or files"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
                    />
                </SearchField>
            </form>

            <div className={PAGE_COLUMN}>
                {isSearch ? (
                    <div className="-mx-4 overflow-x-auto px-4 pt-3 pb-2 scrollbar-none lg:mx-0 lg:px-0">
                        <SearchFilters
                            labels={{ ...FILTERS, files: groups.files.length ? FILTERS.files : undefined }}
                            counts={search.isOffline ? {} : groups.counts}
                            filter={filter}
                            setFilter={setFilter}
                        />
                    </div>
                ) : (
                    hasRecent && (
                        // Takes back the room the row keeps for focus rings
                        <div className="-mb-1 pt-4">
                            <Recent />
                        </div>
                    )
                )}
            </div>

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
                // A section's gap, or the gap below the field
                <div className={cn(hasRecent ? "pt-9 lg:pt-12" : "pt-4", PAGE_COLUMN)}>
                    <MostSearched />
                </div>
            )}
        </>
    );
}
