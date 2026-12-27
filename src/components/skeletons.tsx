import { Fragment, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface SkeletonTextProps {
    lines?: number;
    /** The width, and the type classes of the text it stands for: they set the height */
    className?: string;
}

/** Lines of text as tall as the real ones. The last of several is shorter */
export function SkeletonText({ lines = 1, className }: SkeletonTextProps) {
    return (
        <div className={className}>
            {Array.from({ length: lines }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: placeholders never move
                <div key={i} className="flex h-[1lh] items-center">
                    <Skeleton className={cn("h-[1em]", i > 0 && i === lines - 1 ? "w-2/3" : "w-full")} />
                </div>
            ))}
        </div>
    );
}

interface SkeletonTileProps {
    /** The shape of the artwork, as an `aspect-*` class */
    aspect: string;
    className?: string;
    /** What stands under the artwork */
    children?: ReactNode;
}

/** Artwork with text under it, as in rows and grids */
export function SkeletonTile({ aspect, className, children }: SkeletonTileProps) {
    return (
        <div className={cn("space-y-2", className)}>
            <Skeleton className={cn("rounded-lg", aspect)} />
            {children}
        </div>
    );
}

/** The same placeholder `count` times */
export function SkeletonRepeat({ count, children }: { count: number; children: ReactNode }) {
    // biome-ignore lint/suspicious/noArrayIndexKey: placeholders never move
    return Array.from({ length: count }, (_, i) => <Fragment key={i}>{children}</Fragment>);
}
