import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface HeroTextSkeletonProps {
    /** `lg` for the taller buttons of a title's page */
    size?: "default" | "lg";
    className?: string;
    /** A second line of facts */
    facts?: ReactNode;
    /** The summary */
    children: ReactNode;
}

/** Logo, facts, buttons and summary, on Home and on a title's page */
export function HeroTextSkeleton({ size = "default", className, facts, children }: HeroTextSkeletonProps) {
    const isLarge = size === "lg";
    return (
        <div className={className}>
            <Skeleton className="h-16 w-56 sm:h-24 sm:w-80 lg:h-32" />
            <Skeleton className="h-5 w-64" />
            {facts}
            <div className="flex gap-3">
                <Skeleton className={cn("rounded-4xl max-sm:flex-1", isLarge ? "h-16 sm:w-80" : "h-11 sm:w-44")} />
                <Skeleton className={cn("rounded-4xl sm:w-32", isLarge ? "size-16" : "size-11")} />
            </div>
            {children}
        </div>
    );
}
