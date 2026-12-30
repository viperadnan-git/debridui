import { useEffect, useState } from "react";

/** What is typed, and what is searched for once typing pauses */
export function useSearchQuery(initial = "") {
    const [query, setQuery] = useState(initial);
    const [debouncedQuery, setDebouncedQuery] = useState(() => initial.trim());

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
        return () => clearTimeout(timer);
    }, [query]);

    return { query, setQuery, debouncedQuery };
}
