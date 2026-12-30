"use client";

import { ContinueWatching } from "@/features/media/components/continue-watching";
import { HeroCarousel } from "@/features/media/components/hero-carousel";
import { MediaFooter } from "@/features/media/components/media-footer";
import { AddonCatalogs } from "./_components/addon-catalogs";
import { BoxOffice } from "./_components/box-office";
import { TraktRow } from "./_components/trakt-row";
import { RecommendedRow, UpNextRow, WatchlistRow } from "./_components/trakt-user-rows";

export default function DashboardPage() {
    return (
        <>
            <h1 className="sr-only">Home</h1>
            <HeroCarousel />

            <div className="space-y-9 pb-6 lg:space-y-12 lg:pt-3 lg:px-6 lg:[--row-bleed:--spacing(10)]">
                <ContinueWatching />
                <UpNextRow />
                <WatchlistRow />
                <AddonCatalogs />
                <RecommendedRow type="show" title="Recommended series for you" />
                <RecommendedRow type="movie" title="Recommended films for you" />
                <TraktRow list="watched-series" title="Top 10 series this week" ranked />
                <TraktRow list="watched-films" title="Top 10 films this week" ranked />
                <TraktRow list="trending-series" title="Trending series" />
                <TraktRow list="trending-films" title="Trending films" />
                <BoxOffice />
                <TraktRow list="upcoming-series" title="Series coming soon" />
                <TraktRow list="upcoming-films" title="Films coming soon" />
                <TraktRow list="popular-series" title="Popular series" />
                <TraktRow list="popular-films" title="Popular films" />
                <MediaFooter />
            </div>
        </>
    );
}
