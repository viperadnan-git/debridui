import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";

const SORT = {
    sort_by: parseAsString.withDefault("date"),
    sort_order: parseAsStringLiteral(["asc", "desc"]).withDefault("desc"),
    // A new order starts at page 1
    page: parseAsInteger,
};

/** The order of Files in `?sort_by=` and `?sort_order=`, newest first without them */
export function useFileSort() {
    const [{ sort_by: sortBy, sort_order: sortOrder }, setParams] = useQueryStates(SORT, {
        history: "push",
        scroll: true,
    });

    const setSort = (by: string, order: "asc" | "desc") => setParams({ sort_by: by, sort_order: order, page: null });

    return { sortBy, sortOrder, setSort };
}
