import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo } from "react";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { sortTorrentFiles } from "@/features/files/utils/file";
import { ACTIVE_REFETCH_INTERVAL, IDLE_REFETCH_INTERVAL, PAGE_SIZE } from "@/lib/constants";

export function useFileExplorer() {
    const { client, currentAccount } = useAuthGuaranteed();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const searchParamsString = searchParams.toString();

    const sortBy = searchParams.get("sort_by") || "date";
    const sortOrder = (searchParams.get("sort_order") as "asc" | "desc") || "desc";
    const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);

    const offset = (currentPage - 1) * PAGE_SIZE;
    const limit = PAGE_SIZE;

    const { data, isLoading, isError, refetch, isRefetching, isFetching } = useQuery({
        queryKey: [currentAccount.id, "getTorrentList", currentPage, sortBy, sortOrder],
        queryFn: () => client.getTorrentList({ offset, limit }),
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

    const getPageHref = useCallback(
        (page: number) => {
            const params = new URLSearchParams(searchParamsString);
            if (page === 1) params.delete("page");
            else params.set("page", String(page));
            const query = params.toString();
            return query ? `${pathname}?${query}` : pathname;
        },
        [pathname, searchParamsString]
    );

    const setPage = useCallback(
        (page: number) => {
            if (page < 1 || page === currentPage) return;
            router.push(getPageHref(page));
        },
        [currentPage, getPageHref, router]
    );

    // Deleting everything on the last page leaves it empty, so go back to one that exists
    const isPastEnd = currentPage > 1 && !isFetching && data?.files.length === 0 && !data.hasMore;
    useEffect(() => {
        if (isPastEnd) router.replace(getPageHref(Math.max(1, Math.min(totalPages, currentPage - 1))));
    }, [isPastEnd, totalPages, currentPage, getPageHref, router]);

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
