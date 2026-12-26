"use client";

import type { ReactNode } from "react";
import { CommandItem } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { TitleDetails, type TitleMedia } from "./title-details";

/** Hides the check mark every `CommandItem` ends with */
export const SEARCH_ITEM = "cursor-pointer gap-3.5 p-2 pr-3 [&>svg:last-child]:hidden";

interface SearchTitleItemProps {
    media: TitleMedia;
    type: "movie" | "show";
    value: string;
    onSelect: () => void;
    children?: ReactNode;
}

export function SearchTitleItem({ media, type, value, onSelect, children }: SearchTitleItemProps) {
    return (
        <CommandItem value={value} onSelect={onSelect} className={cn(SEARCH_ITEM, "gap-4")}>
            <TitleDetails media={media} type={type} />
            {children}
        </CommandItem>
    );
}
