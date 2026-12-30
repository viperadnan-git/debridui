"use client";

import { ArrowsClockwiseIcon } from "@phosphor-icons/react";
import { type ReactNode, useRef } from "react";
import { PAGE_COLUMN } from "@/components/layout/page-column";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useRowHotkeys } from "@/hooks/use-row-hotkeys";
import { cn } from "@/lib/utils";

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
    const ref = useRef<HTMLDivElement>(null);
    useRowHotkeys(ref, () => onSelectAll(true));

    const heading = currentPage > 1 ? `Page ${currentPage}` : title;

    return (
        <div ref={ref} className="overflow-hidden max-md:-mx-3 md:rounded-4xl md:border md:border-hairline">
            <div className="relative flex items-center gap-2.5 px-3 md:px-4 py-1 border-b max-md:border-t bg-muted/20 text-sm text-muted-foreground">
                <div className="shrink-0 mobile-touch:hidden">
                    <Checkbox
                        aria-label={`Select all ${title.toLowerCase()} on this page`}
                        checked={isAllSelected === true}
                        indeterminate={isAllSelected === "indeterminate"}
                        variant="brand"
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
