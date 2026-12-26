import { useQuery } from "@tanstack/react-query";
import { parseAsString, useQueryState } from "nuqs";
import { useEffect, useMemo } from "react";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { useFileSort } from "@/features/files/hooks/use-file-sort";
import { sortTorrentFiles } from "@/features/files/utils/file";
import { usePageParam } from "@/hooks/use-page-param";
import { ACTIVE_REFETCH_INTERVAL, IDLE_REFETCH_INTERVAL, PAGE_SIZE } from "@/lib/constants";
import { debridRetry } from "@/lib/query-client";

export function useFileExplorer() {
    const { client, currentAccount } = useAuthGuaranteed();
    const [query] = useQueryState("q", parseAsString.withDefault(""));
    const { currentPage: page, setPage } = usePageParam();
    // During a search the page is that of its results
    const currentPage = query ? 1 : page;

    const { sortBy, sortOrder } = useFileSort();

    const offset = (currentPage - 1) * PAGE_SIZE;
    const limit = PAGE_SIZE;

    const { data, isLoading, isError, refetch, isRefetching, isFetching } = useQuery({
        queryKey: [currentAccount.id, "getTorrentList", currentPage, sortBy, sortOrder],
        queryFn: () => client.getTorrentList({ offset, limit }),
        retry: debridRetry(),
        refetchInterval: (query) => {
            const busy = query.state.data?.files.some((f) => f.status !== "completed" && f.status !== "seeding");
            return busy ? ACTIVE_REFETCH_INTERVAL : IDLE_REFETCH_INTERVAL;
        },
    });

    const totalPages = useMemo(() => {
        if (!data) return currentPage + 1;

        if (data.total !== undefined) {
            return Math.ceil(data.total / PAGE_SIZE);
        }

        if (!data.hasMore) {
            return Math.ceil((offset + data.files.length) / PAGE_SIZE);
        }

        return currentPage + 1;
    }, [data, offset, currentPage]);

    const sortedFiles = useMemo(() => {
        if (!data?.files) return [];
        if (sortBy === "date" && sortOrder === "desc") return data.files;
        return sortTorrentFiles(data.files, sortBy, sortOrder);
    }, [data, sortBy, sortOrder]);

    // Deleting everything on the last page leaves it empty, so go back to one that exists
    const isPastEnd = currentPage > 1 && !isFetching && data?.files.length === 0 && !data.hasMore;
    useEffect(() => {
        if (isPastEnd) setPage(Math.max(1, Math.min(totalPages, currentPage - 1)), "replace");
    }, [isPastEnd, totalPages, currentPage, setPage]);

    return {
        files: sortedFiles,
        isLoading,
        isError,
        isRefetching,
        refetch,
        currentPage,
        totalPages,
        setPage,
        sortBy,
        sortOrder,
    };
}
