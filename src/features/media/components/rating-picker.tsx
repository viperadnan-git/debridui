"use client";

import { StarIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PopoverContent, PopoverTitle } from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

/** Trakt's own words for each score, from 1 */
const WORDS = ["Weak sauce", "Terrible", "Bad", "Poor", "Meh", "Fair", "Good", "Great", "Superb", "Totally ninja"];

/** Ten stars. `onRate` gets null to remove the rating */
export function RatingPicker({ rating, onRate }: { rating?: number; onRate: (rating: number | null) => void }) {
    const strip = useRef<HTMLDivElement>(null);
    const [preview, setPreview] = useState<number | null>(null);
    const shown = preview ?? rating ?? 0;

    return (
        <PopoverContent
            align="start"
            // It opens over the artwork, which is dark in both themes
            className="dark w-80 gap-1 p-2.5 max-sm:w-(--available-width)"
            initialFocus={() => strip.current?.querySelector<HTMLElement>(`[aria-label^="${rating ?? 1},"]`) ?? true}>
            <PopoverTitle className="sr-only">Your rating</PopoverTitle>
            <div className="flex h-8 items-center gap-2 px-1 font-heading text-lg font-medium">
                {!!shown && (
                    <span aria-hidden className="text-3xl leading-none font-semibold tabular-nums">
                        {shown}
                    </span>
                )}
                <span aria-hidden className="min-w-0 flex-1 truncate">
                    {WORDS[shown - 1] ?? "How was it?"}
                </span>
                {!!rating && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="relative -mr-1 font-sans text-muted-foreground after:absolute after:-inset-x-1 after:-top-2 after:-bottom-1.5"
                        onClick={() => onRate(null)}>
                        Remove
                    </Button>
                )}
            </div>
            <ToggleGroup
                ref={strip}
                spacing={0}
                aria-label="Your rating, from 1 to 10"
                value={rating ? [String(rating)] : []}
                // Empty when they press the score they gave, which stays
                onValueChange={([score]) => onRate(Number(score ?? rating))}
                onPointerLeave={() => setPreview(null)}
                className="h-11 w-full touch-manipulation select-none">
                {WORDS.map((word, index) => {
                    const score = index + 1;
                    return (
                        <ToggleGroupItem
                            key={word}
                            value={String(score)}
                            aria-label={`${score}, ${word}`}
                            onFocus={(event) => event.currentTarget.matches(":focus-visible") && setPreview(score)}
                            onBlur={() => setPreview(null)}
                            onPointerEnter={() => setPreview(score)}
                            className="h-full min-w-0 flex-1 rounded-lg! bg-transparent! px-0!">
                            <StarIcon
                                weight="fill"
                                aria-hidden
                                className={cn(
                                    "size-6 transition-transform max-sm:size-[7.4vw] duration-150 ease-out",
                                    score <= shown ? "text-brand" : "text-muted-foreground/30",
                                    score === preview && "scale-130"
                                )}
                            />
                        </ToggleGroupItem>
                    );
                })}
            </ToggleGroup>
        </PopoverContent>
    );
}
