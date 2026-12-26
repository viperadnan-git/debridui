"use client";

import type React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { FILE_ROW } from "./file-list-item";

interface FileListProps {
    children: React.ReactNode;
    className?: string;
}

export function FileList({ children, className }: FileListProps) {
    return (
        <div className={cn("md:rounded-lg md:border md:border-border/50 overflow-hidden", className)}>{children}</div>
    );
}

interface FileListBodyProps {
    children: React.ReactNode;
    className?: string;
}

export function FileListBody({ children, className }: FileListBodyProps) {
    return <div className={cn("relative", className)}>{children}</div>;
}

interface FileListEmptyProps {
    message: string;
    children?: React.ReactNode;
}

export function FileListEmpty({ message, children }: FileListEmptyProps) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center text-sm wrap-anywhere text-muted-foreground md:py-16">
            {message}
            {children}
        </div>
    );
}

function FileRowSkeleton() {
    return (
        <div className={cn(FILE_ROW, "border-b border-border/50")}>
            <Skeleton className="size-4 shrink-0 mobile-touch:hidden" />
            <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex h-5 items-center">
                    <Skeleton className="h-4 w-2/3" />
                </div>
                <div className="flex h-4 items-center justify-between">
                    <Skeleton className="h-3 w-14" />
                    <Skeleton className="h-3 w-24" />
                </div>
            </div>
        </div>
    );
}

export function FileListLoading() {
    return (
        <>
            {Array.from({ length: 8 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                <FileRowSkeleton key={i} />
            ))}
        </>
    );
}
