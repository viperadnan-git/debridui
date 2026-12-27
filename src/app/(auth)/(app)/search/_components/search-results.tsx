"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import type { UseQueryResult } from "@tanstack/react-query";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { HighlightProvider } from "@/components/highlight";
import { PAGE_COLUMN } from "@/components/layout/page-column";
import { ScrollCarousel, ScrollCarouselItem } from "@/components/scroll-carousel";
import { Button } from "@/components/ui/button";
import { Item } from "@/components/ui/item";
import { FileContextMenu } from "@/features/files/components/file-context-menu";
import { PersonCard } from "@/features/media/components/person-card";
import { FileDetails } from "@/features/search/components/file-details";
import { NothingFound, SearchFailed } from "@/features/search/components/search-states";
import type { SearchState } from "@/features/search/hooks/use-search-logic";
import { isPersonFirst } from "@/features/search/lib/person-first";
import { getFileHref } from "@/features/search/lib/search-pick";
import type { DebridFile } from "@/lib/debrid/types";
import type { TraktPersonFull } from "@/lib/trakt";
import { cn } from "@/lib/utils";
import { FILTERS, type Filter, type SearchGroups } from "./search-groups";
import { SearchSection } from "./search-section";
import { RESULT_LIST, RESULT_ROW, TitleList, TitlesSkeleton } from "./title-results";

interface SearchResultsProps {
    query: string;
    search: SearchState;
    people: UseQueryResult<TraktPersonFull[]>;
    groups: SearchGroups;
    filter: Filter;
    setFilter: (filter: Filter) => void;
}

export function SearchResults({ query, search, people: peopleSearch, groups, filter, setFilter }: SearchResultsProps) {
    const { titles, films, series, people, files, counts, isTitlesLoading } = groups;
    const { isFileError, isTraktError, linkedResult, linkedSource, titles: otherTitles } = search;
    const isLoading = isTitlesLoading || search.isFileSearching;
    const isFailed = isFileError || isTraktError || peopleSearch.isError;
    const isPending = filter === "all" ? isLoading : counts[filter] === undefined;
    const isEmpty =
        !isPending && (filter === "all" ? titles.length + people.length + files.length === 0 : counts[filter] === 0);

    const peopleRow = !!people.length && (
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
    const personFirst = isPersonFirst(query, people[0], titles[0]?.movie ?? titles[0]?.show);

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

                {filter === "all" && (
                    <div className="space-y-9 lg:space-y-12">
                        {isTitlesLoading ? (
                            <SearchSection title="Films and series">
                                <TitlesSkeleton />
                            </SearchSection>
                        ) : (
                            personFirst && peopleRow
                        )}
                        {!isTitlesLoading && linkedResult && (
                            <SearchSection title={`From ${linkedSource}`}>
                                <TitleList results={[linkedResult]} />
                            </SearchSection>
                        )}
                        {!isTitlesLoading && (
                            <>
                                {otherTitles.length > 0 && (
                                    <SearchSection title="Films and series">
                                        <TitleList results={otherTitles} />
                                    </SearchSection>
                                )}
                                {!personFirst && peopleRow}
                                {files.length > 0 &&
                                    (titles.length > 0 ? (
                                        <Button
                                            variant="secondary"
                                            size="lg"
                                            className="w-full max-md:h-11"
                                            onClick={() => {
                                                setFilter("files");
                                                window.scrollTo({ top: 0 });
                                            }}>
                                            Show {files.length} {files.length === 1 ? "match" : "matches"} in your files
                                        </Button>
                                    ) : (
                                        <SearchSection title="Your files">
                                            <FileList files={files} />
                                        </SearchSection>
                                    ))}
                            </>
                        )}
                    </div>
                )}

                {filter !== "all" && isPending && <TitlesSkeleton />}

                {(filter === "films" || filter === "series") && !isPending && (
                    <TitleList results={filter === "films" ? films : series} />
                )}

                {filter === "people" && (
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                        {people.map((person) => (
                            <PersonCard key={person.ids.trakt} person={person} caption={person.known_for_department} />
                        ))}
                    </div>
                )}

                {filter === "files" && files.length > 0 && <FileList files={files} />}

                {isEmpty &&
                    !isFailed &&
                    (filter === "all" ? (
                        <NothingFound query={query} />
                    ) : (
                        <EmptyState
                            icon={<MagnifyingGlassIcon weight="bold" />}
                            title={`No ${FILTERS[filter].toLowerCase()} found`}>
                            <Button variant="secondary" size="sm" onClick={() => setFilter("all")}>
                                Show all results
                            </Button>
                        </EmptyState>
                    ))}
            </div>
        </HighlightProvider>
    );
}

function FileList({ files }: { files: DebridFile[] }) {
    return (
        <FileContextMenu files={files}>
            <div className={RESULT_LIST}>
                {files.map((file) => (
                    <Item
                        key={file.id}
                        variant="muted"
                        data-file-id={file.id}
                        render={<Link href={getFileHref(file.id)} />}
                        className={cn(
                            RESULT_ROW,
                            "bg-card [content-visibility:auto] [contain-intrinsic-size:auto_5rem] data-menu-open:bg-muted"
                        )}>
                        <FileDetails file={file} />
                    </Item>
                ))}
            </div>
        </FileContextMenu>
    );
}
