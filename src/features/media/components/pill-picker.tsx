"use client";

import { type ReactNode, useEffect, useRef } from "react";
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

    // biome-ignore lint/correctness/useExhaustiveDependencies: re-centre whenever the selection changes
    useEffect(() => {
        const row = ref.current;
        const selected = row?.querySelector<HTMLElement>("[aria-pressed=true]");
        if (!row || !selected) return;
        row.scrollTo({ left: selected.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2 });
    }, [value]);

    return (
        // Swipes on touch; wraps for a mouse, which has no easy way to scroll sideways
        <div ref={ref} className={cn("relative -mx-4 overflow-x-auto scrollbar-none lg:mx-0", className)}>
            <ToggleGroup
                spacing={2}
                value={[value]}
                onValueChange={([next]) => next && onValueChange(next)}
                aria-label={label}
                className="w-max px-4 py-1 pointer-fine:w-auto pointer-fine:flex-wrap lg:px-0">
                {items.map((item) => (
                    <ToggleGroupItem
                        key={item.value}
                        value={item.value}
                        onMouseEnter={() => onPrefetch?.(item.value)}
                        // The touch area is as tall as the row
                        className="relative rounded-full bg-secondary px-4 before:absolute before:inset-x-0 before:-inset-y-1 aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                        {item.label}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    );
}

export function PillPickerSkeleton() {
    return (
        <div className="flex gap-2 overflow-hidden py-1">
            {Array.from({ length: 4 }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                <Skeleton key={i} className="h-9 w-24 shrink-0 rounded-full" />
            ))}
        </div>
    );
}
