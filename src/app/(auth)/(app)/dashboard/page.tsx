"use client";

import dynamic from "next/dynamic";
import { ContinueWatching } from "@/features/media/components/continue-watching";
import { HeroCarouselSkeleton } from "@/features/media/components/hero-carousel-skeleton";
import { MediaFooter } from "@/features/media/components/media-footer";
import { MediaSection } from "@/features/media/components/media-section";
import {
    useTraktAnticipatedMovies,
    useTraktAnticipatedShows,
    useTraktMostWatchedMovies,
    useTraktMostWatchedShows,
    useTraktPopularMovies,
    useTraktPopularShows,
    useTraktTrendingMovies,
    useTraktTrendingShows,
} from "@/features/media/hooks/use-trakt";
import { getReleaseDate, releaseDate } from "@/features/media/utils/lists";
import type { TraktMediaItem } from "@/lib/trakt";
import { AddonCatalogs } from "./_components/addon-catalogs";
import { BoxOffice } from "./_components/box-office";
import { TopTen } from "./_components/top-ten";

const HeroCarousel = dynamic(
    () => import("@/features/media/components/hero-carousel").then((m) => ({ default: m.HeroCarousel })),
    {
        loading: () => <HeroCarouselSkeleton />,
        ssr: false,
    }
);

const soonestFirst = (items?: TraktMediaItem[]) =>
    items?.toSorted((a, b) => (getReleaseDate(a) ?? "9999").localeCompare(getReleaseDate(b) ?? "9999"));

export default function DashboardPage() {
    const trendingMovies = useTraktTrendingMovies(20);
    const trendingShows = useTraktTrendingShows(20);
    const popularMovies = useTraktPopularMovies(20);
    const popularShows = useTraktPopularShows(20);
    const mostWatchedMovies = useTraktMostWatchedMovies("weekly", 20);
    const mostWatchedShows = useTraktMostWatchedShows("weekly", 20);
    const anticipatedMovies = useTraktAnticipatedMovies(20);
    const anticipatedShows = useTraktAnticipatedShows(20);

    return (
        <>
            <h1 className="sr-only">Home</h1>
            <HeroCarousel autoFocus />

            <div className="space-y-9 pt-4 pb-6 lg:space-y-12 lg:px-6 lg:[--row-bleed:--spacing(10)]">
                <ContinueWatching />
                <AddonCatalogs>
                    <TopTen
                        title="Top 10 series this week"
                        href="/discover/watched-series"
                        items={mostWatchedShows.data}
                        isLoading={mostWatchedShows.isLoading}
                        error={mostWatchedShows.error}
                    />
                    <TopTen
                        title="Top 10 films this week"
                        href="/discover/watched-films"
                        items={mostWatchedMovies.data}
                        isLoading={mostWatchedMovies.isLoading}
                        error={mostWatchedMovies.error}
                    />
                    <MediaSection
                        title="Trending series"
                        href="/discover/trending-series"
                        items={trendingShows.data}
                        isLoading={trendingShows.isLoading}
                        error={trendingShows.error}
                    />
                    <MediaSection
                        title="Trending films"
                        href="/discover/trending-films"
                        items={trendingMovies.data}
                        isLoading={trendingMovies.isLoading}
                        error={trendingMovies.error}
                    />
                    <BoxOffice />
                    <MediaSection
                        title="Series coming soon"
                        href="/discover/upcoming-series"
                        items={soonestFirst(anticipatedShows.data)}
                        isLoading={anticipatedShows.isLoading}
                        error={anticipatedShows.error}
                        caption={releaseDate}
                        hideRating
                    />
                    <MediaSection
                        title="Films coming soon"
                        href="/discover/upcoming-films"
                        items={soonestFirst(anticipatedMovies.data)}
                        isLoading={anticipatedMovies.isLoading}
                        error={anticipatedMovies.error}
                        caption={releaseDate}
                        hideRating
                    />
                    <MediaSection
                        title="Popular series"
                        href="/discover/popular-series"
                        items={popularShows.data}
                        isLoading={popularShows.isLoading}
                        error={popularShows.error}
                    />
                    <MediaSection
                        title="Popular films"
                        href="/discover/popular-films"
                        items={popularMovies.data}
                        isLoading={popularMovies.isLoading}
                        error={popularMovies.error}
                    />
                </AddonCatalogs>
                <MediaFooter />
            </div>
        </>
    );
}
