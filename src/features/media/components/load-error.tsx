import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { TraktError } from "@/lib/trakt";
import { cn } from "@/lib/utils";
import { HERO_FRAME } from "./media-header";

interface LoadErrorProps {
    subject: "title" | "person";
    error: Error;
    onRetry: () => void;
}

/** In place of a whole title or person page */
export function LoadError({ subject, error, onRetry }: LoadErrorProps) {
    const isMissing = error instanceof TraktError && error.status === 404;

    return (
        <div className={cn(HERO_FRAME, "flex min-h-[60svh]")}>
            <EmptyState
                title={
                    <h1>
                        {isMissing
                            ? `${subject === "title" ? "Title" : "Person"} not found`
                            : `This ${subject} could not be loaded`}
                    </h1>
                }
                description={
                    isMissing
                        ? "Trakt has nothing at this address. Search by name instead."
                        : "Check your connection, then try again."
                }>
                {!isMissing && (
                    <Button variant="secondary" onClick={onRetry}>
                        Try again
                    </Button>
                )}
            </EmptyState>
        </div>
    );
}
