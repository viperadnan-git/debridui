"use client";

import { SectionDivider } from "@/components/layout/section-divider";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTraktPeople, useTraktRatings } from "@/features/media/hooks/use-trakt";
import type { TraktMedia } from "@/lib/trakt";
import { formatLocalizedDate } from "@/lib/utils";
import { CreditRoll } from "./credit-roll";

const displayName = (type: "region" | "language", code?: string) =>
    code && new Intl.DisplayNames("en", { type }).of(type === "region" ? code.toUpperCase() : code);

interface MediaAboutProps {
    media: TraktMedia;
    mediaId: string;
    type: "movie" | "show";
}

export function MediaAbout({ media, mediaId, type }: MediaAboutProps) {
    const traktType = type === "movie" ? "movies" : "shows";
    const { data: ratings, isLoading: ratingsLoading } = useTraktRatings(mediaId, traktType);
    const { data: people, isPending: peoplePending } = useTraktPeople(mediaId, traktType);
    const { ids } = media;

    const scores = [
        { label: "IMDb", score: ratings?.imdb, format: (n: number) => n.toFixed(1) },
        { label: "Rotten Tomatoes", score: ratings?.rotten_tomatoes, format: (n: number) => `${n}%` },
        { label: "Metacritic", score: ratings?.metascore, format: (n: number) => String(n) },
        { label: "Letterboxd", score: ratings?.letterboxd, format: (n: number) => `${n.toFixed(1)}/5` },
    ].flatMap(({ label, score, format }) =>
        score?.rating ? [{ label, value: format(score.rating), href: score.link ?? undefined }] : []
    );

    const writers = new Set(people?.crew?.writing?.map((member) => member.person.name));
    const makers =
        type === "movie"
            ? people?.crew?.directing?.filter((member) => member.jobs?.includes("Director"))
            : people?.crew?.["created by"];
    const facts: { role: string; names: (string | null | undefined)[]; pendingLines?: number }[] = [
        {
            role: type === "movie" ? "Directed by" : "Created by",
            names: [...new Set(makers?.map((member) => member.person.name))].slice(0, 3),
            pendingLines: peoplePending ? 1 : 0,
        },
        { role: "Written by", names: [...writers].slice(0, 4), pendingLines: peoplePending ? 1 : 0 },
        { role: "Genres", names: [media.genres?.join(", ").replaceAll("-", " ")] },
        { role: "Network", names: [media.network] },
        {
            role: type === "movie" ? "Released" : "First aired",
            names: [formatLocalizedDate(type === "movie" ? media.released : media.first_aired)],
        },
        { role: "Status", names: [media.status] },
        { role: "Country", names: [displayName("region", media.country)] },
        { role: "Language", names: [displayName("language", media.language)] },
    ];
    const credits = facts
        .map((fact) => ({ ...fact, names: fact.names.filter((name): name is string => !!name) }))
        .filter((fact) => fact.names.length || fact.pendingLines);

    const links = [
        ["Website", media.homepage],
        ["IMDb", ids?.imdb && `https://www.imdb.com/title/${ids.imdb}`],
        ["TMDB", ids?.tmdb && `https://www.themoviedb.org/${type === "movie" ? "movie" : "tv"}/${ids.tmdb}`],
        ["Trakt", ids?.trakt && `https://trakt.tv/${traktType}/${ids.trakt}`],
        ["TV Charts", type === "show" && ids?.imdb && `https://tvcharts.co/show/${ids.imdb}`],
    ].filter((link): link is [string, string] => !!link[1]);

    return (
        <section className="space-y-4">
            <SectionDivider label={`About ${media.title}`} />
            <Card className="max-sm:[--card-spacing:--spacing(4)]">
                <CardContent className="grid gap-x-12 gap-y-8 lg:grid-cols-2">
                    <div className="space-y-6">
                        {ratingsLoading && <Skeleton className="h-13 w-64" />}
                        {scores.length > 0 && (
                            <ul className="flex flex-wrap gap-x-10 gap-y-4">
                                {scores.map(({ label, value, href }) => (
                                    <li key={label}>
                                        <a
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group/score block">
                                            <span className="block text-2xl font-semibold tabular-nums">{value}</span>
                                            <span className="text-sm text-muted-foreground group-hover/score:text-foreground">
                                                {label}
                                            </span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <div className="flex flex-wrap gap-2">
                            {links.map(([label, href]) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={buttonVariants({ variant: "secondary", size: "sm" })}>
                                    {label}
                                </a>
                            ))}
                        </div>
                    </div>
                    <CreditRoll credits={credits} />
                </CardContent>
            </Card>
        </section>
    );
}
