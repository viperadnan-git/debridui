"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { animateHeight } from "@/lib/utils/animate-height";

interface ExpandableTextProps {
    text: string;
    /** Lines shown while closed, as a `line-clamp-*` class */
    clamp?: string;
    className?: string;
}

/** Long text cut to a few lines. A click on the text or on More opens and closes it. */
export function ExpandableText({ text, clamp = "line-clamp-3", className }: ExpandableTextProps) {
    const [expanded, setExpanded] = useState(false);
    const [overflows, setOverflows] = useState(false);
    const ref = useRef<HTMLParagraphElement>(null);

    useLayoutEffect(() => {
        const el = ref.current;
        if (!el || expanded) return;
        const measure = () => {
            // Halfway through closing, the text still fits
            if (!el.getAnimations().length) setOverflows(el.scrollHeight > el.clientHeight + 1);
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [expanded]);

    const toggle = () => animateHeight(ref.current, () => setExpanded(!expanded));

    return (
        <div className="relative max-w-2xl">
            {/* biome-ignore lint/a11y/noStaticElementInteractions: a bigger target for the button below, which serves keyboards and screen readers */}
            <div
                role="presentation"
                // Selecting text is not a click
                onClick={() => overflows && getSelection()?.isCollapsed !== false && toggle()}
                className={cn(overflows && "cursor-pointer")}>
                <p
                    ref={ref}
                    className={cn(
                        "overflow-hidden text-sm sm:text-base text-foreground/80 leading-relaxed",
                        className,
                        !expanded && clamp
                    )}>
                    {text}
                </p>
            </div>
            {overflows && (
                <Button
                    variant="link"
                    size="sm"
                    onClick={toggle}
                    aria-expanded={expanded}
                    // Sits in the gap below: whether it is needed is only known after layout
                    className="absolute top-full left-0 px-0 after:absolute after:-inset-x-2 after:-inset-y-1.75">
                    {expanded ? "Less" : "More"}
                </Button>
            )}
        </div>
    );
}
