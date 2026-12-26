"use client";

import { ArrowsClockwiseIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { PAGE_COLUMN } from "@/components/layout/page-column";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

export const EXPLORER_CHECKBOX =
    "data-checked:border-brand data-checked:bg-brand data-checked:text-brand-foreground dark:data-checked:bg-brand data-indeterminate:border-brand data-indeterminate:bg-brand data-indeterminate:text-brand-foreground";

/** The column Files and Links share: header, add box, list, pagination */
export function ExplorerPage({ children }: { children: ReactNode }) {
    return <div className={cn("flex flex-col gap-3 pb-24 max-md:-mx-1 md:gap-4", PAGE_COLUMN)}>{children}</div>;
}

interface ExplorerListProps {
    /** What the rows are, e.g. "Files" */
    title: string;
    currentPage: number;
    isAllSelected: boolean | "indeterminate";
    onSelectAll: (checked: boolean) => void;
    selectedCount: number;
    onRefresh: () => void;
    isRefreshing: boolean;
    /** Rows, or their loading, empty or error state */
    children: ReactNode;
}

export function ExplorerList({
    title,
    currentPage,
    isAllSelected,
    onSelectAll,
    selectedCount,
    onRefresh,
    isRefreshing,
    children,
}: ExplorerListProps) {
    const heading = currentPage > 1 ? `Page ${currentPage}` : title;

    return (
        <div className="overflow-hidden max-md:-mx-3 md:rounded-lg md:border md:border-border/50">
            <div className="relative flex items-center gap-2.5 px-3 py-1 border-b max-md:border-t bg-muted/20 text-sm text-muted-foreground">
                <div className="shrink-0 mobile-touch:hidden">
                    <Checkbox
                        aria-label={`Select all ${title.toLowerCase()} on this page`}
                        checked={isAllSelected === true}
                        indeterminate={isAllSelected === "indeterminate"}
                        className={EXPLORER_CHECKBOX}
                        // A partial selection clears
                        onCheckedChange={() => onSelectAll(!isAllSelected)}
                    />
                </div>

                <div className="flex flex-1 items-center min-w-0 justify-between gap-2">
                    <span className={cn(selectedCount > 0 && "max-md:hidden text-foreground")}>
                        {selectedCount > 0 ? `${selectedCount} selected` : heading}
                    </span>
                    {selectedCount > 0 && <span className="md:hidden">{heading}</span>}
                    <Button
                        onClick={onRefresh}
                        disabled={isRefreshing}
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Refresh"
                        className="-mr-2">
                        <ArrowsClockwiseIcon weight="bold" className={cn(isRefreshing && "animate-spin")} />
                    </Button>
                </div>
            </div>
            {children}
        </div>
    );
}
