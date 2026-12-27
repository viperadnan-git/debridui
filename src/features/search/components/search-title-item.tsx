"use client";

import type { ReactNode } from "react";
import { CommandItem } from "@/components/ui/command";
import { TitleDetails, type TitleMedia } from "./title-details";

interface SearchTitleItemProps {
    media: TitleMedia;
    type: "movie" | "show";
    value: string;
    onSelect: () => void;
    children?: ReactNode;
}

export function SearchTitleItem({ media, type, value, onSelect, children }: SearchTitleItemProps) {
    return (
        <CommandItem value={value} onSelect={onSelect} className="cursor-pointer gap-4 p-2 pr-3">
            <TitleDetails media={media} type={type} />
            {children}
        </CommandItem>
    );
}
