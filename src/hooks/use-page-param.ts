import { parseAsInteger, useQueryState } from "nuqs";
import { useCallback } from "react";

const PAGE = parseAsInteger.withDefault(1).withOptions({ scroll: true });

/** The list page in `?page=`, so back and refresh keep it. Page 1 has no param. */
export function usePageParam() {
    const [page, setParam] = useQueryState("page", PAGE);
    const currentPage = Math.max(1, page);

    const setPage = useCallback(
        (next: number, history: "push" | "replace" = "push") => {
            if (next < 1 || next === currentPage) return;
            setParam(next, { history });
        },
        [currentPage, setParam]
    );

    return { currentPage, setPage };
}
