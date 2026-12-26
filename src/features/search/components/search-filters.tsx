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
            aria-label="Show"
            value={[filter]}
            // Pressing the chosen one again would leave none
            onValueChange={([next]) => next && setFilter(next as T)}
            spacing={1}
            className="w-max">
            {(Object.keys(labels) as T[])
                .filter((id) => labels[id])
                .map((id) => (
                    <ToggleGroupItem
                        key={id}
                        value={id}
                        disabled={counts[id] === 0}
                        className="gap-1.5 rounded-full bg-card px-4 in-data-[slot=dialog-content]:bg-muted aria-pressed:bg-primary! aria-pressed:text-primary-foreground max-md:h-11">
                        {labels[id]}
                        {counts[id] !== undefined && (
                            <span className="font-normal tabular-nums opacity-65">{counts[id]}</span>
                        )}
                    </ToggleGroupItem>
                ))}
        </ToggleGroup>
    );
}
