"use client";

import { ChartLineIcon, GlobeIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { SectionDivider } from "@/components/layout/section-divider";
import { SkeletonRepeat, SkeletonText } from "@/components/skeletons";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toggleVariants } from "@/components/ui/toggle-variants";
import { useTraktPeople, useTraktRatings } from "@/features/media/hooks/use-trakt";
import type { TraktMedia } from "@/lib/trakt";
import { formatLocalizedDate } from "@/lib/utils";
import { SiteLogo } from "./site-logo";

const SCORES = "grid shrink-0 grid-cols-2 gap-x-8 gap-y-4 sm:flex";

const displayName = (type: "region" | "language", code?: string) =>
    code && new Intl.DisplayNames("en", { type }).of(type === "region" ? code.toUpperCase() : code);

const listFormat = new Intl.ListFormat("en");

interface MediaAboutProps {
    media: TraktMedia;
    mediaId: string;
    type: "movie" | "show";
}

export function MediaAbout({ media, mediaId, type }: MediaAboutProps) {
    const traktType = type === "movie" ? "movies" : "shows";
    const { data: ratings, isLoading: ratingsLoading } = useTraktRatings(mediaId, traktType);
    const { data: people, isPending: peoplePending } = useTraktPeople(mediaId, traktType);

    const scores = [
        { label: "IMDb", logo: "imdb" as const, score: ratings?.imdb, format: (n: number) => n.toFixed(1) },
        {
            label: "Rotten Tomatoes",
            logo: "rottenTomatoes" as const,
            score: ratings?.rotten_tomatoes,
            format: (n: number) => `${n}%`,
        },
        {
            label: "Metacritic",
            logo: "metacritic" as const,
            score: ratings?.metascore,
            format: (n: number) => String(n),
        },
        {
            label: "Letterboxd",
            logo: "letterboxd" as const,
            score: ratings?.letterboxd,
            format: (n: number) => `${n.toFixed(1)}/5`,
        },
    ].flatMap(({ label, logo, score, format }) =>
        score?.rating ? [{ label, logo, value: format(score.rating), href: score.link ?? undefined }] : []
    );

    const makers =
        type === "movie"
            ? people?.crew?.directing?.filter((member) => member.jobs?.includes("Director"))
            : people?.crew?.["created by"];
    const billing = [
        { role: type === "movie" ? "Directed by" : "Created by", members: makers },
        { role: "Written by", members: people?.crew?.writing },
    ]
        .map(({ role, members }) => ({
            role,
            people: [...new Map(members?.map(({ person }) => [person.ids.trakt, person])).values()].slice(0, 4),
        }))
        .filter((credit) => credit.people.length || peoplePending);

    return (
        <section className="space-y-4">
            <SectionDivider label={`About ${media.title}`} />
            <Card className="gap-0 divide-y divide-hairline py-0">
                {(billing.length > 0 || scores.length > 0 || ratingsLoading) && (
                    <div className="flex flex-col gap-x-12 gap-y-5 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
                        <dl className="space-y-3">
                            {billing.map(({ role, people }) => (
                                <div key={role}>
                                    <dt className="text-muted-foreground">{role}</dt>
                                    <dd className="font-heading text-xl leading-7 font-semibold text-balance">
                                        {people.length ? (
                                            listFormat
                                                .formatToParts(people.map(({ name }) => name))
                                                .map(({ type, value }, i) => {
                                                    // Names and separators take turns
                                                    const person = people[i / 2];
                                                    return type === "element" ? (
                                                        <Link
                                                            key={person.ids.trakt}
                                                            href={`/people/${person.ids.slug || person.ids.trakt}`}
                                                            className="rounded-sm py-1 underline decoration-foreground/25 decoration-1 underline-offset-4 transition-colors hover:decoration-foreground focus-ring">
                                                            {value}
                                                        </Link>
                                                    ) : (
                                                        <Fragment key={`after-${people[(i - 1) / 2].ids.trakt}`}>
                                                            {value}
                                                        </Fragment>
                                                    );
                                                })
                                        ) : (
                                            <SkeletonText className="w-44" />
                                        )}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        {ratingsLoading && (
                            <div className={SCORES}>
                                <SkeletonRepeat count={4}>
                                    <Skeleton className="h-13 w-20" />
                                </SkeletonRepeat>
                            </div>
                        )}
                        {scores.length > 0 && (
                            <ul className={SCORES}>
                                {scores.map(({ label, logo, value, href }) => (
                                    <li key={label}>
                                        <a
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group/score block rounded-sm focus-ring">
                                            <span className="flex h-8 items-center gap-2 font-heading text-2xl font-semibold tabular-nums">
                                                <SiteLogo name={logo} className="size-6" />
                                                {value}
                                            </span>
                                            <span className="text-muted-foreground transition-colors group-hover/score:text-foreground">
                                                {label}
                                            </span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}

                <div className="space-y-6 p-4 sm:p-6">
                    <Facts media={media} type={type} />
                    <ExternalLinks media={media} type={type} hidesImdb={ratingsLoading || !!ratings?.imdb?.link} />
                </div>
            </Card>
        </section>
    );
}

function Facts({ media, type }: Pick<MediaAboutProps, "media" | "type">) {
    const facts = [
        ["Genres", media.genres?.join(", ").replaceAll("-", " ")],
        [
            type === "movie" ? "Released" : "First aired",
            formatLocalizedDate(type === "movie" ? media.released : media.first_aired),
        ],
        ["Status", media.status],
        ["Network", media.network],
        ["Country", displayName("region", media.country)],
        ["Language", displayName("language", media.language)],
    ].filter(([, value]) => value);

    return (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:flex lg:flex-wrap lg:gap-x-12">
            {facts.map(([label, value]) => (
                <div key={label} className="max-sm:first:col-span-2">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="font-medium first-letter:uppercase">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

interface ExternalLinksProps extends Pick<MediaAboutProps, "media" | "type"> {
    /** Its score is already a link */
    hidesImdb: boolean;
}

function ExternalLinks({ media: { ids, homepage }, type, hidesImdb }: ExternalLinksProps) {
    const links: { label: string; icon: ReactNode; href?: string | 0 | false }[] = [
        { label: "Website", icon: <GlobeIcon />, href: homepage },
        {
            label: "IMDb",
            icon: <SiteLogo name="imdb" className="size-4" />,
            href: !hidesImdb && ids?.imdb && `https://www.imdb.com/title/${ids.imdb}`,
        },
        {
            label: "TMDB",
            icon: <SiteLogo name="tmdb" className="size-4" />,
            href: ids?.tmdb && `https://www.themoviedb.org/${type === "movie" ? "movie" : "tv"}/${ids.tmdb}`,
        },
        {
            label: "TVDB",
            icon: <SiteLogo name="tvdb" className="size-4" />,
            href: type === "show" && ids?.tvdb && `https://thetvdb.com/dereferrer/series/${ids.tvdb}`,
        },
        {
            label: "Trakt",
            icon: <SiteLogo name="trakt" className="size-4" />,
            href: ids?.trakt && `https://trakt.tv/${type}s/${ids.trakt}`,
        },
        {
            label: "TV Charts",
            icon: <ChartLineIcon weight="bold" />,
            href: type === "show" && ids?.imdb && `https://tvcharts.co/show/${ids.imdb}`,
        },
    ];

    return (
        <div className="flex flex-wrap gap-2">
            {links.map(
                ({ label, icon, href }) =>
                    href && (
                        <a
                            key={label}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={toggleVariants({ variant: "pill" })}>
                            {icon}
                            {label}
                        </a>
                    )
            )}
        </div>
    );
}
