"use client";

import { ArrowsClockwiseIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { FILE_CHECKBOX } from "./file-list-item";

interface FileListHeaderProps {
    isAllSelected: boolean | "indeterminate";
    onSelectAll: (checked: boolean | "indeterminate") => void;
    selectedCount?: number;
    currentPage?: number;
    onRefresh?: () => void;
    isRefreshing?: boolean;
    className?: string;
}

export function FileListHeader({
    isAllSelected,
    onSelectAll,
    selectedCount = 0,
    currentPage = 1,
    onRefresh,
    isRefreshing = false,
    className,
}: FileListHeaderProps) {
    const title = currentPage > 1 ? `Page ${currentPage}` : "Files";
    return (
        <div
            className={cn(
                "relative flex items-center gap-2.5 px-3 py-1 border-b border-border/50 bg-muted/20 text-sm text-muted-foreground",
                className
            )}>
            <div className="shrink-0 mobile-touch:hidden">
                <Checkbox
                    aria-label="Select all files on this page"
                    checked={isAllSelected === true}
                    indeterminate={isAllSelected === "indeterminate"}
                    className={FILE_CHECKBOX}
                    onCheckedChange={(checked) => {
                        if (isAllSelected === "indeterminate" || isAllSelected === true) {
                            onSelectAll(false);
                        } else {
                            onSelectAll(checked);
                        }
                    }}
                />
            </div>

            <div className="flex flex-1 items-center min-w-0 justify-between gap-2">
                <span className={cn(selectedCount > 0 && "max-md:hidden text-foreground")}>
                    {selectedCount > 0 ? `${selectedCount} Selected` : title}
                </span>
                {selectedCount > 0 && <span className="md:hidden">{title}</span>}
                {onRefresh && (
                    <Button
                        onClick={onRefresh}
                        disabled={isRefreshing}
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Refresh"
                        className="-mr-2">
                        <ArrowsClockwiseIcon weight="bold" className={cn(isRefreshing && "animate-spin")} />
                    </Button>
                )}
            </div>
        </div>
    );
}
