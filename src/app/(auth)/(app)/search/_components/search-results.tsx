"use client";

import { MagnifyingGlassIcon, WarningCircleIcon } from "@phosphor-icons/react";
import type { UseQueryResult } from "@tanstack/react-query";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { PAGE_COLUMN } from "@/components/layout/page-column";
import { ScrollCarousel, ScrollCarouselItem } from "@/components/scroll-carousel";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileContextMenu } from "@/features/files/components/file-context-menu";
import { PersonCard } from "@/features/media/components/person-card";
import type { SearchState } from "@/features/search/hooks/use-search-logic";
import { isPersonFirst } from "@/features/search/lib/person-first";
import type { DebridFile } from "@/lib/debrid/types";
import type { TraktPersonFull } from "@/lib/trakt";
import { cn, formatRelativeTime, formatSize } from "@/lib/utils";
import { FILTERS, type Filter, type SearchGroups } from "./search-filters";
import { SECTION_ACTION, SearchSection } from "./search-section";
import { TitleList, TitlesSkeleton } from "./title-results";

/** Files shown among the other results; the filter shows the rest */
const FILES_SHOWN = 3;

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
    const { isFileError, isTraktError } = search;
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
        <div className={cn("space-y-6 pt-2", PAGE_COLUMN)}>
            {isFailed && !isLoading && (
                <Alert>
                    <WarningCircleIcon weight="fill" />
                    <AlertTitle className="flex items-center justify-between gap-4">
                        {[isTraktError && "Titles", peopleSearch.isError && "People", isFileError && "Your files"]
                            .filter(Boolean)
                            .join(" and ")}{" "}
                        could not be searched
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                                search.retry();
                                if (peopleSearch.isError) peopleSearch.refetch();
                            }}>
                            Try again
                        </Button>
                    </AlertTitle>
                </Alert>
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
                    {!isTitlesLoading && files.length > 0 && (
                        <SearchSection
                            title="Your files"
                            action={
                                files.length > FILES_SHOWN && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className={SECTION_ACTION}
                                        onClick={() => setFilter("files")}>
                                        Show all {files.length}
                                    </Button>
                                )
                            }>
                            <FileList files={files.slice(0, FILES_SHOWN)} />
                        </SearchSection>
                    )}
                    {!isTitlesLoading && (
                        <>
                            {titles.length > 0 && (
                                <SearchSection title="Films and series">
                                    <TitleList results={titles} />
                                </SearchSection>
                            )}
                            {!personFirst && peopleRow}
                        </>
                    )}
                </div>
            )}

            {(filter === "films" || filter === "series") &&
                (isPending ? <TitlesSkeleton /> : <TitleList results={filter === "films" ? films : series} />)}

            {filter === "people" && (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                    {people.map((person) => (
                        <PersonCard key={person.ids.trakt} person={person} caption={person.known_for_department} />
                    ))}
                </div>
            )}

            {filter === "files" && (isPending ? <FileSkeleton /> : !!files.length && <FileList files={files} />)}

            {isEmpty && !isFailed && (
                <EmptyState
                    icon={<MagnifyingGlassIcon weight="bold" />}
                    title={
                        filter === "all" ? `Nothing found for “${query}”` : `No ${FILTERS[filter].toLowerCase()} found`
                    }
                    description={
                        filter === "all" ? "Check the spelling, or paste a link from IMDb or Trakt." : undefined
                    }>
                    {filter !== "all" && (
                        <Button variant="secondary" size="sm" onClick={() => setFilter("all")}>
                            Show all results
                        </Button>
                    )}
                </EmptyState>
            )}
        </div>
    );
}

/** The frame of the Files page */
const FILE_LIST = "overflow-hidden max-md:-mx-4 max-md:border-y md:rounded-lg md:border border-border/50 bg-card";
const FILE_ROW = "flex flex-col gap-0.5 px-4 py-2 md:px-3";

function FileSkeleton() {
    return (
        <div className={FILE_LIST}>
            <div className={FILE_ROW}>
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-24" />
            </div>
        </div>
    );
}

function FileList({ files }: { files: DebridFile[] }) {
    return (
        <FileContextMenu files={files}>
            <div className={cn(FILE_LIST, "divide-y divide-border/50")}>
                {files.map((file) => (
                    <Link
                        key={file.id}
                        data-file-id={file.id}
                        href={`/files?q=${encodeURIComponent(`id:${file.id}`)}`}
                        className={cn(
                            FILE_ROW,
                            "transition-colors outline-none hover:bg-foreground/5 focus-visible:bg-foreground/10 data-menu-open:bg-foreground/5"
                        )}>
                        <span className="truncate text-sm">{file.name}</span>
                        <span className="flex items-center justify-between gap-3 text-xs text-muted-foreground tabular-nums">
                            <span>{formatSize(file.size)}</span>
                            {file.status && file.status !== "completed" ? (
                                <span className="capitalize">{file.status}</span>
                            ) : (
                                <span>{formatRelativeTime(file.completedAt || file.createdAt)}</span>
                            )}
                        </span>
                    </Link>
                ))}
            </div>
        </FileContextMenu>
    );
}
