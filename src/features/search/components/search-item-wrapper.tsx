"use client";

import { memo, type ReactNode, useCallback } from "react";
import { CommandItem } from "@/components/ui/command";
import { cn } from "@/lib/utils";

interface SearchItemWrapperProps<T> {
    data: T;
    onSelect: (data: T) => void;
    children: ReactNode;
    commandValue: string;
    commandKeywords?: string[];
    className?: string;
}

function SearchItemWrapperComponent<T>({
    data,
    onSelect,
    children,
    commandValue,
    commandKeywords,
    className,
}: SearchItemWrapperProps<T>) {
    const handleSelect = useCallback(() => onSelect(data), [data, onSelect]);

    return (
        <CommandItem
            value={commandValue}
            keywords={commandKeywords}
            onSelect={handleSelect}
            className={cn(
                "flex cursor-pointer flex-nowrap items-center gap-3 rounded-none border-0 px-4 py-3.5 transition-colors outline-none hover:bg-muted/30 focus-visible:bg-muted/50 data-[selected=true]:bg-muted/50 sm:gap-4 lg:px-5 lg:py-4",
                className
            )}>
            {children}
        </CommandItem>
    );
}

export const SearchItemWrapper = memo(SearchItemWrapperComponent) as typeof SearchItemWrapperComponent;
