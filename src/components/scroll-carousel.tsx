"use client";

import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

const ARROW =
    "z-10 bg-card opacity-0 transition-opacity duration-300 group-hover/scroll:opacity-100 focus-visible:opacity-100 disabled:hidden max-lg:hidden pointer-coarse:hidden";

/**
 * Free-scrolling row, edge to edge below `lg`; from `lg` up it bleeds by the parent's `--row-bleed`.
 * Children must be `ScrollCarouselItem`s.
 */
export function ScrollCarousel({ className, children, ...props }: React.ComponentProps<"div">) {
    return (
        <Carousel
            opts={{ align: "start", dragFree: true, slidesToScroll: "auto" }}
            plugins={[WheelGesturesPlugin()]}
            className={cn("group/scroll -mx-4 lg:mx-[calc(var(--row-bleed,0px)*-1)]", className)}
            {...props}>
            <CarouselContent className="ml-0 touch-pan-y">{children}</CarouselContent>
            <CarouselPrevious className={cn(ARROW, "left-2")} />
            <CarouselNext className={cn(ARROW, "right-2")} />
        </Carousel>
    );
}

export function ScrollCarouselItem({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <CarouselItem
            className={cn(
                "basis-auto pl-3 first:pl-4 last:pr-4 lg:first:pl-[var(--row-bleed,0px)] lg:last:pr-[var(--row-bleed,0px)]",
                className
            )}
            {...props}
        />
    );
}
