import Link from "next/link";
import { ScrollCarouselItem } from "@/components/scroll-carousel";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Skeleton } from "@/components/ui/skeleton";
import { ArtPlaceholder } from "@/features/media/components/art-placeholder";
import { MediaRow } from "@/features/media/components/media-row";
import { useTraktBoxOfficeMovies } from "@/features/media/hooks/use-trakt";
import { useInView } from "@/hooks/use-in-view";
import { getBackdropUrl, resolveImageUrl } from "@/lib/media/images";
import { HomeRow } from "./home-row";

const dollars = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
});

export function BoxOffice() {
    const { ref, inView } = useInView<HTMLDivElement>();
    const { data, error } = useTraktBoxOfficeMovies(inView);
    const top = data?.[0]?.revenue ?? 0;

    return (
        <HomeRow id="box-office" ref={ref}>
            <MediaRow
                title="Weekend box office"
                note="US"
                isLoading={!data && !error}
                error={error}
                skeleton={
                    <div className="w-60 space-y-3 py-1 sm:w-72 lg:w-80">
                        <Skeleton className="aspect-video rounded-lg" />
                        <Skeleton className="h-1" />
                        <Skeleton className="h-11 w-3/5" />
                    </div>
                }>
                {data?.map(({ movie, revenue = 0 }, index) => {
                    if (!movie) return null;
                    const thumb = movie.images?.thumb?.[0];
                    const image = thumb ? resolveImageUrl(thumb) : getBackdropUrl(movie.images);

                    return (
                        <ScrollCarouselItem key={movie.ids?.trakt ?? index}>
                            <Link
                                href={`/movies/${movie.ids?.slug}`}
                                className="group block w-60 space-y-3 rounded-lg py-1 transition-transform outline-none focus-ring active:scale-[0.97] sm:w-72 lg:w-80">
                                <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg bg-card">
                                    {image ? (
                                        <img
                                            src={image}
                                            alt=""
                                            loading="lazy"
                                            decoding="async"
                                            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                        />
                                    ) : (
                                        <ArtPlaceholder />
                                    )}
                                </AspectRatio>
                                {/* Takings relative to the top film */}
                                <div className="h-1 overflow-hidden rounded-full bg-foreground/15" aria-hidden>
                                    <div
                                        className="h-full rounded-full bg-brand"
                                        style={{ width: `${top ? (revenue / top) * 100 : 0}%` }}
                                    />
                                </div>
                                <div className="flex items-baseline justify-between gap-4">
                                    <h3 className="min-h-[2lh] leading-snug font-medium">{movie.title}</h3>
                                    <p className="text-lg leading-none font-semibold tabular-nums">
                                        {dollars.format(revenue)}
                                    </p>
                                </div>
                            </Link>
                        </ScrollCarouselItem>
                    );
                })}
            </MediaRow>
        </HomeRow>
    );
}
