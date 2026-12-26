"use client";

import { useEffect, useRef } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface SeasonPickerProps {
    seasons: { value: string; label: string }[];
    value: string;
    onValueChange: (value: string) => void;
    onPrefetch?: (value: string) => void;
}

export function SeasonPicker({ seasons, value, onValueChange, onPrefetch }: SeasonPickerProps) {
    const ref = useRef<HTMLDivElement>(null);

    // biome-ignore lint/correctness/useExhaustiveDependencies: re-centre whenever the selection changes
    useEffect(() => {
        const row = ref.current;
        const selected = row?.querySelector<HTMLElement>("[data-state=on]");
        if (!row || !selected) return;
        row.scrollTo({ left: selected.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2 });
    }, [value]);

    return (
        // Swipes on touch; wraps for a mouse, which has no easy way to scroll sideways
        <div ref={ref} className="relative -mx-4 overflow-x-auto scrollbar-none lg:mx-0">
            <ToggleGroup
                type="single"
                spacing={2}
                value={value}
                onValueChange={(next) => next && onValueChange(next)}
                aria-label="Season"
                className="w-max px-4 py-1 pointer-fine:w-auto pointer-fine:flex-wrap lg:px-0">
                {seasons.map((season) => (
                    <ToggleGroupItem
                        key={season.value}
                        value={season.value}
                        onMouseEnter={() => onPrefetch?.(season.value)}
                        className="rounded-full bg-card px-4 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                        {season.label}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    );
}
