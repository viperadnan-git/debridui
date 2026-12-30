import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface SearchFiltersProps<T extends string> {
    /** In order. One without a label has no chip */
    labels: Partial<Record<T, string>>;
    /** Undefined where the search still runs, or where a number says nothing */
    counts: Partial<Record<T, number>>;
    filter: T;
    setFilter: (filter: T) => void;
}

/** Chooses which results show, in both searches */
export function SearchFilters<T extends string>({ labels, counts, filter, setFilter }: SearchFiltersProps<T>) {
    return (
        <ToggleGroup
            variant="pill"
            aria-label="Show"
            value={[filter]}
            // Pressing the chosen one again would leave none
            onValueChange={([next]) => next && setFilter(next as T)}
            className="w-max">
            {(Object.keys(labels) as T[])
                .filter((id) => labels[id])
                .map((id) => (
                    <ToggleGroupItem key={id} value={id} disabled={counts[id] === 0}>
                        {labels[id]}
                        {counts[id] !== undefined && (
                            <span className="text-xs font-normal tabular-nums opacity-70">{counts[id]}</span>
                        )}
                    </ToggleGroupItem>
                ))}
        </ToggleGroup>
    );
}
