import { useQuery } from "@tanstack/react-query";
import { parseAsString, useQueryState } from "nuqs";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { useFileSort } from "@/features/files/hooks/use-file-sort";
import { sortTorrentFiles } from "@/features/files/utils/file";
import { useLeaveEmptyPage } from "@/hooks/use-leave-empty-page";
import { usePageParam } from "@/hooks/use-page-param";
import { ACTIVE_REFETCH_INTERVAL, IDLE_REFETCH_INTERVAL, PAGE_SIZE } from "@/lib/constants";
import type { DebridFile, DebridFileStatus } from "@/lib/debrid/types";
import { debridRetry } from "@/lib/query-client";
import { getFindTorrentsCacheKey } from "@/lib/utils/cache-keys";

// `unknown` stays out: it may be a transfer in a state we have no name for
const SETTLED = new Set<DebridFileStatus>(["completed", "seeding", "failed", "paused", "inactive"]);

/** Waits while there is a search */
function useTorrentList(query: string) {
    const { client, currentAccount } = useAuthGuaranteed();
    const { currentPage, setPage } = usePageParam();
    const enabled = !query;
    // During a search the page is that of its results
    const page = query ? 1 : currentPage;

    const list = useQuery({
        queryKey: [currentAccount.id, "getTorrentList", page],
        queryFn: () => client.getTorrentList({ offset: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE }),
        enabled,
        staleTime: IDLE_REFETCH_INTERVAL,
        retry: debridRetry(),
        // Keeps the number of pages while the next one loads; its rows are not shown
        placeholderData: (previous, previousQuery) =>
            previousQuery?.queryKey[0] === currentAccount.id ? previous : undefined,
        refetchInterval: ({ state }) =>
            state.data?.files.some(({ status }) => !SETTLED.has(status))
                ? ACTIVE_REFETCH_INTERVAL
                : IDLE_REFETCH_INTERVAL,
    });

    const { data, isFetching } = list;

    useLeaveEmptyPage({
        isPastEnd: enabled && page > 1 && !isFetching && data?.files.length === 0 && !data.hasMore,
        page,
        totalPages: data?.totalPages,
        previousKey: [currentAccount.id, "getTorrentList", page - 1],
        setPage,
    });

    return list;
}

function useTorrentSearch(query: string, torrentId: string | null) {
    const { client, currentAccount } = useAuthGuaranteed();

    return useQuery<DebridFile[]>({
        queryKey:
            torrentId === null
                ? getFindTorrentsCacheKey(currentAccount.id, query)
                : [currentAccount.id, "findTorrentById", query],
        queryFn: async () => {
            if (torrentId === null) return client.findTorrents(query);
            const file = await client.findTorrentById(torrentId);
            return file ? [file] : [];
        },
        enabled: !!query,
        staleTime: 5_000,
        // May hold the whole library; `persistOptions` leaves it out too
        gcTime: 60_000,
        // Some services download the whole library to search it
        refetchOnWindowFocus: torrentId !== null,
        retry: debridRetry(),
        // While a search is typed or shortened, its last results stay until the new ones are in
        placeholderData: (previous, previousQuery) => {
            const [account, kind, last] = (previousQuery?.queryKey ?? []) as string[];
            if (account !== currentAccount.id || kind !== "findTorrents" || torrentId !== null) return;
            return previous?.length && (query.startsWith(last) || last.startsWith(query)) ? previous : undefined;
        },
    });
}

/** One page of Files, or of the results while `?q=` holds a search */
export function useFileExplorer() {
    const [q] = useQueryState("q", parseAsString.withDefault(""));
    const query = q.trim();
    const torrentId = query.startsWith("id:") ? query.slice(3).trim() : null;
    const { currentPage: page, setPage } = usePageParam();
    const { sortBy, sortOrder } = useFileSort();

    const list = useTorrentList(query);
    const search = useTorrentSearch(query, torrentId);
    const { data, isPlaceholderData } = list;

    const active = query ? search : list;
    const found = query ? search.data : isPlaceholderData ? undefined : data?.files;
    // Services list the newest first, and searches the best match
    const isInOrder = sortBy === "date" && sortOrder === "desc";
    const sorted = found && !isInOrder ? sortTorrentFiles(found, sortBy, sortOrder) : (found ?? []);

    const searchPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
    const currentPage = query ? Math.min(page, searchPages) : page;
    const files = query ? sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE) : sorted;

    return {
        files,
        query,
        isIdSearch: torrentId !== null,
        isLoading: active.isLoading || (!query && isPlaceholderData),
        isError: active.isError,
        isRefetching: active.isRefetching || active.isPlaceholderData,
        refetch: active.refetch,
        currentPage,
        totalPages: query ? searchPages : data?.totalPages,
        hasMore: !query && !isPlaceholderData && !!data?.hasMore,
        setPage,
    };
}
