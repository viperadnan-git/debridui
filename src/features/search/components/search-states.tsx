import { MagnifyingGlassIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { EmptyState } from "@/components/empty-state";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface SearchFailedProps {
    /** The parts of the search that failed */
    parts: (string | false)[];
    onRetry: () => void;
    className?: string;
}

export function SearchFailed({ parts, onRetry, className }: SearchFailedProps) {
    return (
        <Alert className={className}>
            <WarningCircleIcon weight="fill" />
            <AlertTitle className="flex items-center justify-between gap-4">
                {parts.filter(Boolean).join(" and ")} could not be searched
                <Button variant="secondary" size="sm" onClick={onRetry}>
                    Try again
                </Button>
            </AlertTitle>
        </Alert>
    );
}

export function NothingFound({ query }: { query: string }) {
    return (
        <EmptyState
            icon={<MagnifyingGlassIcon weight="bold" />}
            title={`Nothing found for “${query}”`}
            description="Check the spelling, or paste a link from IMDb or Trakt."
        />
    );
}
