"use client";

import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PAGE_COLUMN } from "@/components/layout/page-column";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { useTraktMedia, useTraktMostSearched } from "@/features/media/hooks/use-trakt";
import { useSearchHistory } from "@/features/search/hooks/use-search-history";
import { MIN_QUERY_LENGTH, usePeopleSearch, useSearchLogic } from "@/features/search/hooks/use-search-logic";
import { SEARCH_INPUT_ID, takeFocusRequest } from "@/features/search/lib/search-focus";
import { cn } from "@/lib/utils";
import { type Filter, groupResults, SearchFilters } from "./search-filters";
import { SearchResults } from "./search-results";
import { SearchStage } from "./search-stage";
import { MostSearched, Recent, TILES } from "./search-start";

export function SearchView() {
    const initialQuery = useSearchParams().get("q") ?? "";
    const inputRef = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState(initialQuery);
    const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());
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

    // Mirrors the query to `?q=` with replaceState, so the progress bar doesn't run on every keystroke
    useEffect(() => {
        const timer = setTimeout(() => {
            const trimmed = query.trim();
            setDebouncedQuery(trimmed);
            const url = new URL(window.location.href);
            if ((url.searchParams.get("q") ?? "") === trimmed) return;
            if (trimmed) url.searchParams.set("q", trimmed);
            else url.searchParams.delete("q");
            window.history.replaceState(window.history.state, "", url);
        }, 300);
        return () => clearTimeout(timer);
    }, [query]);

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

    const length = query.trim().length;
    const isBusy =
        length >= MIN_QUERY_LENGTH && (query.trim() !== debouncedQuery || !search.isSettled || people.isLoading);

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
                <InputGroup className="h-(--field-h) bg-popover shadow-md shadow-black/25 ring-1 ring-foreground/10">
                    <InputGroupAddon className="pl-4.5">
                        {isBusy ? (
                            <Spinner aria-label="Searching" className="size-5" />
                        ) : (
                            <MagnifyingGlassIcon weight="bold" className="size-5" />
                        )}
                    </InputGroupAddon>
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
                        className="h-full pl-3! text-base md:text-base [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
                    />
                    {query !== "" && (
                        <InputGroupAddon align="inline-end">
                            {length > 0 && length < MIN_QUERY_LENGTH && (
                                <span className="font-normal">Type at least {MIN_QUERY_LENGTH} characters</span>
                            )}
                            <InputGroupButton
                                size="icon-sm"
                                aria-label="Clear search"
                                className="max-md:size-11"
                                onClick={() => {
                                    setQuery("");
                                    inputRef.current?.focus();
                                }}>
                                <XIcon weight="bold" />
                            </InputGroupButton>
                        </InputGroupAddon>
                    )}
                </InputGroup>
            </form>

            {/* One stage for both views, so typing leaves its artwork alone */}
            <SearchStage images={images}>
                {isSearch ? (
                    <SearchFilters filter={filter} setFilter={setFilter} counts={groups.counts} />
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
