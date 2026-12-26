"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { SearchState } from "@/features/search/hooks/use-search-logic";
import type { TraktPersonFull, TraktSearchResult } from "@/lib/trakt";

export const FILTERS = { all: "All", films: "Films", series: "Series", people: "People", files: "Files" };
export type Filter = keyof typeof FILTERS;
export type SearchGroups = ReturnType<typeof groupResults>;

const titleKey = ({ movie, show }: TraktSearchResult) =>
    movie ? `movie-${movie.ids?.trakt}` : `show-${show?.ids?.trakt}`;

/** The results by kind. A count is undefined while its search runs */
export function groupResults(search: SearchState, peopleSearch: UseQueryResult<TraktPersonFull[]>) {
    const { linkedResult, traktResults = [], fileResults: files = [] } = search;
    const people = peopleSearch.data ?? [];

    // A pasted link names its title, so that one comes first
    const titles = linkedResult
        ? [linkedResult, ...traktResults.filter((result) => titleKey(result) !== titleKey(linkedResult))]
        : traktResults;
    const films = titles.filter(({ movie }) => movie);
    const series = titles.filter(({ show }) => show);

    // People and links can change what comes first, so titles wait for them
    const isTitlesLoading = search.isTraktSearching || search.isLinkResolving || peopleSearch.isLoading;

    const counts: Record<Filter, number | undefined> = {
        all: undefined,
        films: isTitlesLoading ? undefined : films.length,
        series: isTitlesLoading ? undefined : series.length,
        people: isTitlesLoading ? undefined : people.length,
        files: search.isFileSearching ? undefined : files.length,
    };

    return { titles, films, series, people, files, counts, isTitlesLoading };
}

interface SearchFiltersProps {
    filter: Filter;
    setFilter: (filter: Filter) => void;
    counts: SearchGroups["counts"];
}

export function SearchFilters({ filter, setFilter, counts }: SearchFiltersProps) {
    return (
        <div className="-mx-4 pt-3 overflow-x-auto py-1 scrollbar-none lg:mx-0">
            <ToggleGroup
                aria-label="Show"
                value={[filter]}
                // Pressing the chosen one again would leave none
                onValueChange={([next]) => next && setFilter(next as Filter)}
                spacing={1}
                className="w-max px-4 lg:px-0">
                {(Object.keys(FILTERS) as Filter[]).map((id) => (
                    <ToggleGroupItem
                        key={id}
                        value={id}
                        className="gap-1.5 rounded-full bg-card px-4 aria-pressed:bg-primary aria-pressed:text-primary-foreground max-md:h-11">
                        {FILTERS[id]}
                        {counts[id] !== undefined && (
                            <span className="font-normal tabular-nums opacity-65">{counts[id]}</span>
                        )}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    );
}
