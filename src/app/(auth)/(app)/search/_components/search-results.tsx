"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import type { UseQueryResult } from "@tanstack/react-query";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { HighlightProvider } from "@/components/highlight";
import { PAGE_COLUMN } from "@/components/layout/page-column";
import { ScrollCarousel, ScrollCarouselItem } from "@/components/scroll-carousel";
import { Button } from "@/components/ui/button";
import { FileContextMenu } from "@/features/files/components/file-context-menu";
import { PersonCard } from "@/features/media/components/person-card";
import { FileDetails } from "@/features/search/components/file-details";
import { NothingFound, SearchFailed, SearchOffline } from "@/features/search/components/search-states";
import type { SearchState } from "@/features/search/hooks/use-search-logic";
import { isPersonFirst } from "@/features/search/lib/person-first";
import { getFileHref } from "@/features/search/lib/search-pick";
import type { DebridFile } from "@/lib/debrid/types";
import type { TraktPersonFull } from "@/lib/trakt";
import { cn } from "@/lib/utils";
import { FILTERS, type Filter, type SearchGroups } from "./search-groups";
import { SearchSection } from "./search-section";
import { ResultRow, TitleList, TitlesSkeleton } from "./title-results";

interface SearchResultsProps {
    query: string;
    search: SearchState;
    people: UseQueryResult<TraktPersonFull[]>;
    groups: SearchGroups;
    filter: Filter;
    setFilter: (filter: Filter) => void;
}

export function SearchResults({ query, search, people: peopleSearch, groups, filter, setFilter }: SearchResultsProps) {
    const { titles, people, files, counts, isTitlesLoading } = groups;
    const { isFileError, isTraktError, linkedSource } = search;
    const isLoading = isTitlesLoading || search.isFileSearching;
    const isFailed = isFileError || isTraktError || peopleSearch.isError;
    const total = isLoading ? undefined : titles.length + people.length + files.length;
    const count = filter === "all" ? total : counts[filter];

    return (
        // A pasted link is not text to look for
        <HighlightProvider value={linkedSource ? "" : query}>
            <div className={cn("space-y-6 pt-2", PAGE_COLUMN)}>
                {isFailed && !isLoading && (
                    <SearchFailed
                        parts={[
                            isTraktError && "Titles",
                            peopleSearch.isError && "People",
                            isFileError && "Your files",
                        ]}
                        onRetry={() => {
                            search.retry();
                            if (peopleSearch.isError) peopleSearch.refetch();
                        }}
                    />
                )}

                {filter === "all" ? (
                    <AllResults
                        query={query}
                        search={search}
                        groups={groups}
                        onShowFiles={() => {
                            setFilter("files");
                            window.scrollTo({ top: 0 });
                        }}
                    />
                ) : (
                    <FilteredResults filter={filter} groups={groups} isPending={count === undefined} />
                )}

                {count === 0 &&
                    !isFailed &&
                    (search.isOffline ? (
                        <SearchOffline />
                    ) : (
                        <Empty query={query} filter={filter} onShowAll={() => setFilter("all")} />
                    ))}
            </div>
        </HighlightProvider>
    );
}

function Empty({ query, filter, onShowAll }: { query: string; filter: Filter; onShowAll: () => void }) {
    if (filter === "all") return <NothingFound query={query} />;
    return (
        <EmptyState icon={<MagnifyingGlassIcon weight="bold" />} title={`No ${FILTERS[filter].toLowerCase()} found`}>
            <Button variant="secondary" size="sm" onClick={onShowAll}>
                Show all results
            </Button>
        </EmptyState>
    );
}

interface AllResultsProps extends Pick<SearchResultsProps, "query" | "search" | "groups"> {
    onShowFiles: () => void;
}

function AllResults({ query, search, groups, onShowFiles }: AllResultsProps) {
    const { titles, people, files, isTitlesLoading } = groups;
    const { linkedResult, linkedSource, titles: otherTitles } = search;

    if (isTitlesLoading) {
        return (
            <SearchSection title="Films and series">
                <TitlesSkeleton />
            </SearchSection>
        );
    }

    const peopleRow = !!people.length && <PeopleRow people={people} />;
    const personFirst = isPersonFirst(query, people[0], titles[0]?.movie ?? titles[0]?.show);

    return (
        <div className="space-y-9 lg:space-y-12">
            {personFirst && peopleRow}
            {linkedResult && (
                <SearchSection title={`From ${linkedSource}`}>
                    <TitleList results={[linkedResult]} />
                </SearchSection>
            )}
            {otherTitles.length > 0 && (
                <SearchSection title="Films and series">
                    <TitleList results={otherTitles} />
                </SearchSection>
            )}
            {!personFirst && peopleRow}
            {files.length > 0 && <FileResults files={files} hasTitles={titles.length > 0} onShowAll={onShowFiles} />}
        </div>
    );
}

function PeopleRow({ people }: { people: TraktPersonFull[] }) {
    return (
        <SearchSection title="People">
            {/* Takes back the room its cards keep for the focus ring */}
            <ScrollCarousel aria-label="People" className="-my-1">
                {people.map((person) => (
                    <ScrollCarouselItem key={person.ids.trakt}>
                        <div className="w-28 py-1 sm:w-32">
                            <PersonCard person={person} caption={person.known_for_department} />
                        </div>
                    </ScrollCarouselItem>
                ))}
            </ScrollCarousel>
        </SearchSection>
    );
}

/** Only a button when there are titles, which matter more */
function FileResults({
    files,
    hasTitles,
    onShowAll,
}: {
    files: DebridFile[];
    hasTitles: boolean;
    onShowAll: () => void;
}) {
    if (hasTitles) {
        return (
            <Button variant="secondary" size="lg" className="w-full" onClick={onShowAll}>
                Show {files.length} {files.length === 1 ? "match" : "matches"} in your files
            </Button>
        );
    }
    return (
        <SearchSection title="Your files">
            <FileList files={files} />
        </SearchSection>
    );
}

function FilteredResults({
    filter,
    groups,
    isPending,
}: {
    filter: Exclude<Filter, "all">;
    groups: SearchGroups;
    isPending: boolean;
}) {
    const { films, series, people, files } = groups;

    return (
        <>
            {isPending && <TitlesSkeleton />}

            {(filter === "films" || filter === "series") && !isPending && (
                <TitleList results={filter === "films" ? films : series} />
            )}

            {filter === "people" && (
                <div data-arrow-nav className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                    {people.map((person) => (
                        <PersonCard key={person.ids.trakt} person={person} caption={person.known_for_department} />
                    ))}
                </div>
            )}

            {filter === "files" && files.length > 0 && <FileList files={files} />}
        </>
    );
}

function FileList({ files }: { files: DebridFile[] }) {
    return (
        <FileContextMenu files={files}>
            <div className="grid gap-3">
                {files.map((file) => (
                    <ResultRow
                        key={file.id}
                        data-file-id={file.id}
                        render={<Link href={getFileHref(file.id)} />}
                        className="[content-visibility:auto] [contain-intrinsic-size:auto_5rem] data-menu-open:bg-muted">
                        <FileDetails file={file} />
                    </ResultRow>
                ))}
            </div>
        </FileContextMenu>
    );
}
