import { type QueryKey, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

interface LeaveEmptyPageOptions {
    isPastEnd: boolean;
    page: number;
    totalPages?: number;
    /** Query key of the page before this one */
    previousKey: QueryKey;
    setPage: (page: number, history: "replace") => void;
}

/** Deleting everything on the last page leaves it empty, so go back to one that exists */
export function useLeaveEmptyPage({ isPastEnd, page, totalPages, previousKey, setPage }: LeaveEmptyPageOptions) {
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!isPastEnd) return;
        const previousPage = page - 1;
        const isPreviousKnown = queryClient.getQueryData(previousKey);
        setPage(Math.min(totalPages || (isPreviousKnown ? previousPage : 1), previousPage), "replace");
    }, [isPastEnd, page, totalPages, previousKey, setPage, queryClient]);
}
