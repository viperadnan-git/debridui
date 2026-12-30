import { SkeletonText } from "@/components/skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { CreditRoll } from "./credit-roll";
import { HERO_FRAME } from "./hero-frame";
import { HeroLogo } from "./hero-logo";
import { HeroTextSkeleton } from "./hero-text-skeleton";

/**
 * Leaves the next row in view and stays near the 16:9 of its artwork. Upright phones follow the poster instead,
 * in whole pixels, or its faded edge shows as a thin line
 */
export const HERO_SLIDE =
    "relative h-[max(26rem,min(74svh,56.25vw_+_10rem))] overflow-hidden max-md:portrait:h-[round(down,155vw,1px)]";

/** The bottom padding clears the dots. From `lg` the credits sit beside the text, as on a title's page */
export const HERO_CONTENT =
    "absolute inset-x-0 bottom-0 grid items-end gap-x-12 px-4 pb-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:px-10 lg:pb-14";

export const HERO_TEXT = "max-w-xl min-w-0 space-y-3 lg:space-y-4";

export const HERO_CREDITS = "max-lg:hidden [--credit-axis:6.5rem]";

/** Holds its lines, so a short summary moves nothing */
export const HERO_OVERVIEW = "min-h-[2lh] text-sm leading-relaxed md:text-base lg:min-h-[3lh]";

export function HeroCarouselSkeleton() {
    return (
        <div className={cn(HERO_FRAME, HERO_SLIDE)}>
            {/* The artwork, faded like the media header's */}
            <Skeleton className="absolute inset-0 rounded-none mask-b-from-25% max-md:portrait:mask-b-to-62%" />
            <div className={HERO_CONTENT}>
                <HeroTextSkeleton className={HERO_TEXT} facts={<Skeleton className="h-5 w-56 lg:hidden" />}>
                    {/* Two lines, three from `lg` */}
                    <SkeletonText lines={3} className={cn(HERO_OVERVIEW, "max-lg:*:first:hidden")} />
                </HeroTextSkeleton>
                <CreditRoll
                    className={HERO_CREDITS}
                    credits={[
                        { role: "Genres", names: [], pendingLines: 3 },
                        { role: "Released", names: [], pendingLines: 1 },
                        { role: "Watching now", names: [], pendingLines: 1 },
                    ]}
                />
            </div>
            <HeroLogo />
        </div>
    );
}
