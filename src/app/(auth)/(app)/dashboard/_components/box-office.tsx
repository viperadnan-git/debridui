import Link from "next/link";
import { ArtPlaceholder } from "@/components/art-placeholder";
import { ScrollCarouselItem } from "@/components/scroll-carousel";
import { SkeletonText, SkeletonTile } from "@/components/skeletons";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { MediaRow } from "@/features/media/components/media-row";
import { useTraktBoxOfficeMovies } from "@/features/media/hooks/use-trakt";
import { useInView } from "@/hooks/use-in-view";
import { getBackdropUrl, resolveImageUrl } from "@/lib/media/images";
import { CatalogRow } from "./catalog-row";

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
        <CatalogRow id="box-office" ref={ref}>
            <MediaRow
                title="Weekend box office"
                note="US"
                type="movie"
                isLoading={!data && !error}
                error={error}
                skeleton={
                    <SkeletonTile aspect="aspect-video" className="w-60 py-1 sm:w-72 lg:w-80">
                        <Skeleton className="h-1" />
                        <div className="flex justify-between leading-snug">
                            <SkeletonText className="w-3/5" />
                            <SkeletonText className="w-14" />
                        </div>
                    </SkeletonTile>
                }>
                {data?.map(({ movie, revenue = 0 }, index) => {
                    if (!movie) return null;
                    const thumb = movie.images?.thumb?.[0];
                    const image = thumb ? resolveImageUrl(thumb) : getBackdropUrl(movie.images);

                    return (
                        <ScrollCarouselItem key={movie.ids?.trakt ?? index}>
                            <Link
                                href={`/movies/${movie.ids?.slug}`}
                                className="group block w-60 space-y-2 rounded-lg py-1 transition-transform outline-none focus-ring active:scale-[0.97] sm:w-72 lg:w-80">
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
                                <Progress aria-hidden value={top ? (revenue / top) * 100 : 0} />
                                <div className="flex items-baseline justify-between gap-4">
                                    <h3 className="min-w-0 truncate leading-snug font-medium">{movie.title}</h3>
                                    <p className="shrink-0 text-lg leading-none font-semibold tabular-nums">
                                        {dollars.format(revenue)}
                                    </p>
                                </div>
                            </Link>
                        </ScrollCarouselItem>
                    );
                })}
            </MediaRow>
        </CatalogRow>
    );
}
