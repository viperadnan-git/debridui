"use client";

import dynamic from "next/dynamic";
import { ContinueWatching } from "@/features/media/components/continue-watching";
import { HeroCarouselSkeleton } from "@/features/media/components/hero-carousel-skeleton";
import { MediaFooter } from "@/features/media/components/media-footer";
import { AddonCatalogs } from "./_components/addon-catalogs";
import { BoxOffice } from "./_components/box-office";
import { TraktRow } from "./_components/trakt-row";

const HeroCarousel = dynamic(
    () => import("@/features/media/components/hero-carousel").then((m) => ({ default: m.HeroCarousel })),
    {
        loading: () => <HeroCarouselSkeleton />,
        ssr: false,
    }
);

export default function DashboardPage() {
    return (
        <>
            <h1 className="sr-only">Home</h1>
            <HeroCarousel autoFocus />

            <div className="space-y-9 pb-6 lg:space-y-12 lg:pt-3 lg:px-6 lg:[--row-bleed:--spacing(10)]">
                <ContinueWatching />
                <AddonCatalogs />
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
