import Link from "next/link";
import { ArtPlaceholder } from "@/components/art-placeholder";
import { ScrollCarouselItem } from "@/components/scroll-carousel";
import { SkeletonText } from "@/components/skeletons";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Skeleton } from "@/components/ui/skeleton";
import { MediaRow } from "@/features/media/components/media-row";
import { WatchedMark } from "@/features/media/components/watched-mark";
import { useTraktBoxOfficeMovies } from "@/features/media/hooks/use-trakt";
import { mediaKey } from "@/features/media/utils/media-key";
import { getTitleHref } from "@/features/media/utils/title-href";
import { useInView } from "@/hooks/use-in-view";
import { getBackdropUrl, resolveImageUrl } from "@/lib/media/images";
import { cn } from "@/lib/utils";
import { CatalogRow } from "./catalog-row";

const dollars = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
});

// A cinema ticket: the notches are cut where the stub tears off, 4.5rem from the bottom
const TICKET =
    "overflow-hidden rounded-xl mask-intersect [mask-image:radial-gradient(circle_at_0_calc(100%-4.5rem),transparent_7px,black_8px),radial-gradient(circle_at_100%_calc(100%-4.5rem),transparent_7px,black_8px)]";
const STUB = "flex h-18 flex-col justify-center border-t-3 border-dotted border-background px-4";

export function BoxOffice() {
    const { ref, inView } = useInView<HTMLDivElement>();
    const { data, error } = useTraktBoxOfficeMovies(inView);

    return (
        <CatalogRow id="box-office" ref={ref}>
            <MediaRow
                title="Weekend box office"
                note="US"
                type="movie"
                isLoading={!data && !error}
                error={error}
                skeleton={
                    <div className="w-60 sm:w-72 lg:w-80">
                        <div className={TICKET}>
                            <Skeleton className="aspect-video rounded-none" />
                            <div className={cn(STUB, "bg-card")}>
                                <SkeletonText className="w-24 text-2xl leading-7" />
                                <SkeletonText className="w-3/5 text-sm" />
                            </div>
                        </div>
                    </div>
                }>
                {data?.map(({ movie, revenue = 0 }) => {
                    if (!movie) return null;
                    const thumb = movie.images?.thumb?.[0];
                    const image = thumb ? resolveImageUrl(thumb) : getBackdropUrl(movie.images);

                    return (
                        <ScrollCarouselItem key={mediaKey({ movie })}>
                            <Link
                                href={getTitleHref({ movie })}
                                className="group block w-60 rounded-xl transition-transform outline-none focus-ring active:scale-[0.97] sm:w-72 lg:w-80">
                                <div className={TICKET}>
                                    <AspectRatio ratio={16 / 9} className="overflow-hidden bg-card">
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
                                        <WatchedMark type="movie" ids={movie.ids} />
                                    </AspectRatio>
                                    <div className={cn(STUB, "bg-secondary")}>
                                        <p className="font-heading text-2xl leading-7 font-semibold tabular-nums">
                                            {dollars.format(revenue)}
                                        </p>
                                        <h3 className="truncate text-sm font-medium text-muted-foreground">
                                            {movie.title}
                                        </h3>
                                    </div>
                                </div>
                            </Link>
                        </ScrollCarouselItem>
                    );
                })}
            </MediaRow>
        </CatalogRow>
    );
}
