import { Skeleton } from "@/components/ui/skeleton";

export function HeroCarouselSkeleton() {
    return (
        <div className="dark relative -mx-4 -mt-6 overflow-hidden bg-background portrait:aspect-9/14 md:portrait:aspect-auto landscape:h-136 landscape:xl:h-160 landscape:2xl:h-184">
            <Skeleton className="mx-auto mt-6 aspect-2/3 h-[56svh] max-md:hidden landscape:hidden" />
            <div className="absolute inset-x-0 bottom-0 px-4 pb-14 md:px-8 md:pt-5 md:pb-16 md:portrait:relative lg:pb-32">
                <div className="space-y-4 landscape:max-w-xl portrait:mx-auto portrait:max-w-md">
                    <Skeleton className="h-16 sm:h-24 lg:h-32 w-3/5" />
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-12 md:h-18 w-full md:portrait:hidden" />
                    <div className="flex gap-3 pt-1">
                        <Skeleton className="h-10 w-36 portrait:flex-1" />
                        <Skeleton className="h-10 w-24 portrait:max-md:w-10" />
                    </div>
                </div>
            </div>
        </div>
    );
}
