"use client";

import { memo, type ReactNode, useCallback } from "react";
import { CommandItem } from "@/components/ui/command";
import { Item } from "@/components/ui/item";
import { cn } from "@/lib/utils";

interface SearchItemWrapperProps<T> {
    data?: T;
    variant?: "modal" | "page";
    onSelect?: (data: T) => void;
    children: ReactNode;
    /** Control laid over the row's right edge; it cannot sit inside a row that is itself a button */
    action?: ReactNode;
    commandValue?: string;
    commandKeywords?: string[];
    className?: string;
}

function SearchItemWrapperComponent<T>({
    data,
    variant = "modal",
    onSelect,
    children,
    action,
    commandValue,
    commandKeywords,
    className,
}: SearchItemWrapperProps<T>) {
    const handleSelect = useCallback(() => {
        if (onSelect && data) {
            onSelect(data);
        }
    }, [data, onSelect]);

    const rowClasses =
        "flex items-center gap-3 sm:gap-4 px-4 lg:px-5 py-3.5 lg:py-4 rounded-none border-0 flex-nowrap hover:bg-muted/30 outline-none focus-visible:bg-muted/50 data-[selected=true]:bg-muted/50 transition-colors";

    if (variant === "modal") {
        return (
            <CommandItem
                value={commandValue}
                keywords={commandKeywords}
                onSelect={onSelect ? handleSelect : undefined}
                className={cn(rowClasses, onSelect && "cursor-pointer", className)}>
                {children}
                {action}
            </CommandItem>
        );
    }

    const interactive = !!onSelect;

    const row = (
        <Item
            onClick={interactive ? handleSelect : undefined}
            onKeyDown={
                interactive
                    ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleSelect();
                          }
                      }
                    : undefined
            }
            role={interactive ? "button" : undefined}
            tabIndex={interactive ? 0 : undefined}
            className={cn(rowClasses, interactive && "cursor-pointer", className)}>
            {children}
        </Item>
    );

    if (!action) return row;
    return (
        <div className="relative">
            {row}
            <div className="absolute top-1/2 right-4 -translate-y-1/2 lg:right-5">{action}</div>
        </div>
    );
}

export const SearchItemWrapper = memo(SearchItemWrapperComponent) as typeof SearchItemWrapperComponent;
