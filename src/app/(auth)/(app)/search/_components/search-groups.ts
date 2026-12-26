import type { UseQueryResult } from "@tanstack/react-query";
import type { SearchState } from "@/features/search/hooks/use-search-logic";
import type { TraktPersonFull } from "@/lib/trakt";

/** Files come before people, so phones show them without scrolling */
export const FILTERS = { all: "All", films: "Films", series: "Series", files: "Files", people: "People" };
export type Filter = keyof typeof FILTERS;
export type SearchGroups = ReturnType<typeof groupResults>;

/** The results by kind. A count is undefined while its search runs */
export function groupResults(search: SearchState, peopleSearch: UseQueryResult<TraktPersonFull[]>) {
    const { linkedResult, titles: otherTitles, fileResults: files = [] } = search;
    const people = peopleSearch.data ?? [];

    // A pasted link names its title, so that one comes first
    const titles = linkedResult ? [linkedResult, ...otherTitles] : otherTitles;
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
