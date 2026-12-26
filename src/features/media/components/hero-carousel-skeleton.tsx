import { Skeleton } from "@/components/ui/skeleton";
import { HeroLogo } from "./hero-logo";

export function HeroCarouselSkeleton() {
    return (
        <div className="dark relative -mx-4 -mt-[calc(var(--page-top)+var(--header-h))] overflow-hidden bg-background portrait:aspect-9/14 md:portrait:aspect-auto landscape:h-136 landscape:xl:h-160 landscape:2xl:h-184">
            <Skeleton className="mx-auto mt-[calc(var(--header-h)+1rem)] aspect-2/3 h-[56svh] max-md:hidden landscape:hidden" />
            <div className="absolute inset-x-0 bottom-0 px-4 pb-14 lg:px-10 md:pt-5 md:pb-16 md:portrait:relative lg:pb-[calc(5.625vw+2.875rem)]">
                <div className="space-y-4 landscape:max-w-xl portrait:mx-auto portrait:max-w-md">
                    <div className="space-y-3 landscape:space-y-4">
                        <Skeleton className="h-16 sm:h-24 lg:h-32 w-3/5" />
                        <Skeleton className="h-5 w-2/3" />
                    </div>
                    <Skeleton className="h-12 md:h-18 w-full md:portrait:hidden" />
                    <div className="flex gap-3 landscape:pt-1">
                        <Skeleton className="rounded-sm h-11 w-48 portrait:flex-1" />
                        <Skeleton className="rounded-sm h-11 w-32 portrait:max-md:w-11" />
                    </div>
                </div>
            </div>
            <HeroLogo />
        </div>
    );
}
