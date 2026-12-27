import { MagnifyingGlassIcon, WifiSlashIcon } from "@phosphor-icons/react";
import { EmptyState } from "@/components/empty-state";
import { RetryAlert } from "@/components/retry-alert";

interface SearchFailedProps {
    /** The parts of the search that failed */
    parts: (string | false)[];
    onRetry: () => void;
    className?: string;
}

export function SearchFailed({ parts, onRetry, className }: SearchFailedProps) {
    return (
        <RetryAlert
            title={`${parts.filter(Boolean).join(" and ")} could not be searched`}
            onRetry={onRetry}
            className={className}
        />
    );
}

export function SearchOffline() {
    return (
        <EmptyState
            icon={<WifiSlashIcon />}
            title="You’re offline"
            description="The search continues once you’re connected again."
        />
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
