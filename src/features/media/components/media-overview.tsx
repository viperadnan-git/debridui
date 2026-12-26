"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function MediaOverview({ text }: { text: string }) {
    const [expanded, setExpanded] = useState(false);
    const [overflows, setOverflows] = useState(false);
    const ref = useRef<HTMLParagraphElement>(null);

    useLayoutEffect(() => {
        const el = ref.current;
        if (!el || expanded) return;
        const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [expanded]);

    return (
        <div className="relative max-w-2xl">
            <p
                ref={ref}
                className={cn(
                    "min-h-[3lh] text-sm md:text-base text-foreground/80 leading-relaxed",
                    !expanded && "line-clamp-3"
                )}>
                {text}
            </p>
            {overflows && (
                <Button
                    variant="link"
                    size="sm"
                    onClick={() => setExpanded((v) => !v)}
                    aria-expanded={expanded}
                    // Sits in the gap below: whether it is needed is only known after layout
                    className="absolute top-full left-0 px-0">
                    {expanded ? "Less" : "More"}
                </Button>
            )}
        </div>
    );
}
