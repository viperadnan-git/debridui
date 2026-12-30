"use client";

import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { Children, type ComponentProps, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SCROLL_ARROW =
    "absolute inset-y-0 z-10 my-auto rounded-full border-foreground/15 opacity-0 transition-opacity duration-300 group-hover/scroll:opacity-100 disabled:hidden max-lg:hidden pointer-coarse:hidden";

/** Addon catalogs list 100 titles; building them all at once stalls scrolling */
const BATCH = 20;

/**
 * Free-scrolling row, edge to edge below `lg`; from `lg` up it bleeds by the parent's `--row-bleed`.
 * The browser does the scrolling, so it stays smooth while the page is busy.
 * It clips what sticks out, so it keeps 4px above and below for the items' focus rings.
 * Long rows add items as their end comes near.
 * Children must be `ScrollCarouselItem`s.
 */
export function ScrollCarousel({ className, children, ...props }: ComponentProps<"section">) {
    const ref = useRef<HTMLElement>(null);
    const [canScroll, setCanScroll] = useState({ left: false, right: false });

    const [shown, setShown] = useState(BATCH);
    const items = Children.toArray(children);

    const update = () => {
        if (!ref.current) return;
        const { scrollLeft, clientWidth, scrollWidth } = ref.current;
        const left = scrollLeft > 1;
        const right = scrollLeft + clientWidth < scrollWidth - 1;
        if (shown < items.length && scrollWidth - scrollLeft < clientWidth * 3) setShown(shown + BATCH);
        setCanScroll((old) => (old.left === left && old.right === right ? old : { left, right }));
    };

    const scroll = (direction: 1 | -1) =>
        ref.current?.scrollBy({ left: ref.current.clientWidth * 0.8 * direction, behavior: "smooth" });

    return (
        <div
            className={cn("group/scroll relative -mx-4 lg:mx-[calc(var(--row-bleed,0px)*-1)]", className)}
            onPointerEnter={update}>
            <section
                ref={ref}
                data-arrow-nav
                onScroll={update}
                className="flex overflow-x-auto py-1 overflow-y-hidden overscroll-x-contain scrollbar-none"
                {...props}>
                {items.slice(0, shown)}
            </section>
            <Button
                variant="secondary"
                size="icon"
                // Focus scrolls the row by itself
                tabIndex={-1}
                aria-label="Scroll back"
                disabled={!canScroll.left}
                onClick={() => scroll(-1)}
                className={cn(SCROLL_ARROW, "left-2")}>
                <CaretLeftIcon weight="bold" />
            </Button>
            <Button
                variant="secondary"
                size="icon"
                tabIndex={-1}
                aria-label="Scroll forward"
                disabled={!canScroll.right}
                onClick={() => scroll(1)}
                className={cn(SCROLL_ARROW, "right-2")}>
                <CaretRightIcon weight="bold" />
            </Button>
        </div>
    );
}

export function ScrollCarouselItem({ className, ...props }: ComponentProps<"div">) {
    return (
        <div
            className={cn(
                "shrink-0 pl-3 first:pl-4 last:pr-4 lg:first:pl-[var(--row-bleed,0px)] lg:last:pr-[var(--row-bleed,0px)]",
                className
            )}
            {...props}
        />
    );
}
