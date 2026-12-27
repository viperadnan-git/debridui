"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { SkeletonRepeat } from "@/components/skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

interface PillPickerProps {
    /** What is being chosen, for screen readers */
    label: string;
    items: { value: string; label: ReactNode }[];
    value: string;
    onValueChange: (value: string) => void;
    onPrefetch?: (value: string) => void;
    className?: string;
}

/** One of several, such as a season or a resolution */
export function PillPicker({ label, items, value, onValueChange, onPrefetch, className }: PillPickerProps) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const row = ref.current;
        const selected = row?.querySelector<HTMLElement>(`[data-value="${CSS.escape(value)}"]`);
        if (!row || !selected) return;
        row.scrollTo({ left: selected.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2 });
    }, [value]);

    return (
        // Swipes on touch; wraps for a mouse, which has no easy way to scroll sideways
        <div ref={ref} className={cn("relative -mx-4 overflow-x-auto scrollbar-none lg:mx-0", className)}>
            <ToggleGroup
                variant="pill"
                value={[value]}
                onValueChange={([next]) => next && onValueChange(next)}
                aria-label={label}
                className="w-max px-4 py-1 pointer-fine:w-auto pointer-fine:flex-wrap lg:px-0">
                {items.map((item) => (
                    <ToggleGroupItem
                        key={item.value}
                        value={item.value}
                        data-value={item.value}
                        onMouseEnter={() => onPrefetch?.(item.value)}>
                        {item.label}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    );
}

export function PillPickerSkeleton({ count = 4 }: { count?: number }) {
    return (
        <div className="-mx-4 flex gap-2 overflow-hidden px-4 py-1 lg:mx-0 lg:px-0">
            <SkeletonRepeat count={count}>
                <Skeleton className="h-9 w-24 shrink-0 rounded-full" />
            </SkeletonRepeat>
        </div>
    );
}
