"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { useQueryState } from "nuqs";
import { useMemo } from "react";
import { EmptyState } from "@/components/empty-state";
import { SectionDivider } from "@/components/layout/section-divider";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MediaFooter } from "@/features/media/components/media-footer";
import { MediaGrid } from "@/features/media/components/media-grid";
import { MediaSection } from "@/features/media/components/media-section";
import { useTraktPersonMovies, useTraktPersonShows } from "@/features/media/hooks/use-trakt";
import { SearchFilters } from "@/features/search/components/search-filters";
import type { TraktPersonFull } from "@/lib/trakt";
import { type Credit, DEPARTMENTS, getKnownFor, groupCredits } from "./credits";

function creditCaption({ movie, show, roles, episodes }: Credit) {
    return (
        <>
            {roles.length > 0 && <p className="truncate font-medium text-foreground">{roles.join(", ")}</p>}
            <p className="truncate tabular-nums">
                {(movie ?? show)?.year ?? "Year unknown"}
                {!!episodes && `, ${episodes} ${episodes === 1 ? "episode" : "episodes"}`}
            </p>
        </>
    );
}

interface FilmographyProps {
    slug: string;
    /** Undefined while loading */
    person?: TraktPersonFull;
}

export function Filmography({ slug, person }: FilmographyProps) {
    const movies = useTraktPersonMovies(slug);
    const shows = useTraktPersonShows(slug);
    const [chosen, setDepartment] = useQueryState("department");

    const knownFor = person?.known_for_department;
    const groups = useMemo(() => groupCredits(movies.data, shows.data, knownFor), [movies.data, shows.data, knownFor]);
    const highlights = useMemo(() => getKnownFor(groups, knownFor), [groups, knownFor]);

    const failed = [movies, shows].filter((query) => query.isError);
    const [department, credits] = groups.find(([id]) => id === chosen) ?? groups[0] ?? [];

    // The header's height depends on the person, so nothing may show below it yet
    if (!person) return <div className="min-h-svh" />;

    // One placeholder that the credits replace all at once: which rows there will be is not known yet
    if (movies.isLoading || shows.isLoading) {
        return (
            <div className="min-h-svh">
                {person.images?.headshot?.length ? (
                    <MediaSection title="Known for" isLoading caption={creditCaption} captionLines={2} />
                ) : (
                    // People without a photo rarely have enough credits for that row
                    <div className="space-y-4">
                        <SectionDivider label="Filmography" />
                        <div className="py-1">
                            <Skeleton className="h-11 w-28 rounded-full md:h-9" />
                        </div>
                        <MediaGrid caption={creditCaption} captionLines={2} />
                    </div>
                )}
            </div>
        );
    }

    return (
        <>
            <MediaSection title="Known for" items={highlights} caption={creditCaption} />

            <section className="space-y-4">
                <SectionDivider label="Filmography" />
                {failed.length > 0 && (
                    <Alert className="items-center *:[svg]:translate-y-0">
                        <WarningCircleIcon weight="fill" />
                        <AlertTitle className="flex flex-wrap items-center justify-between gap-3">
                            {failed.length === 2 ? "Films and series" : movies.isError ? "Films" : "Series"} could not
                            be loaded
                            <Button
                                variant="secondary"
                                size="sm"
                                className="max-md:h-11"
                                onClick={() => failed.forEach((query) => void query.refetch())}>
                                Try again
                            </Button>
                        </AlertTitle>
                    </Alert>
                )}
                {department ? (
                    <>
                        <div className="-mx-4 overflow-x-auto px-4 py-1 scrollbar-none">
                            <SearchFilters
                                labels={Object.fromEntries(groups.map(([id]) => [id, DEPARTMENTS[id]]))}
                                counts={Object.fromEntries(groups.map(([id, { length }]) => [id, length]))}
                                filter={department}
                                setFilter={setDepartment}
                            />
                        </div>
                        <MediaGrid items={credits} caption={creditCaption} />
                    </>
                ) : (
                    failed.length === 0 && (
                        <EmptyState
                            title="No credits yet"
                            description="Trakt does not list any films or series for this person."
                        />
                    )
                )}
            </section>
            <MediaFooter />
        </>
    );
}
