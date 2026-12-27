"use client";

import { skipToken, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { titleKey } from "@/features/search/lib/search-pick";
import type { DebridFile } from "@/lib/debrid/types";
import { parseMediaLink } from "@/lib/media/external-links";
import { debridRetry } from "@/lib/query-client";
import { type TraktSearchResult, traktClient } from "@/lib/trakt";
import { getFindTorrentsCacheKey } from "@/lib/utils/cache-keys";

// Searching is user-initiated: returning to the tab must not silently re-run it. Matters most for
// the file search, whose staleTime of 0 made every focus search the library again.
const NO_REFETCH_ON_FOCUS = { refetchOnWindowFocus: false } as const;

export const MIN_QUERY_LENGTH = 3;

/** Search page only */
export function usePeopleSearch(query: string) {
    return useQuery({
        queryKey: ["trakt", "search-people", query],
        queryFn: () => traktClient.searchPeople(query),
        enabled: query.length >= MIN_QUERY_LENGTH && !parseMediaLink(query),
        ...NO_REFETCH_ON_FOCUS,
        // Titles wait for this answer to know what comes first
        retry: false,
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
    });
}

export interface SearchState {
    linkedResult?: TraktSearchResult;
    linkedSource?: string;
    fileResults?: DebridFile[];
    /** Without the linked title */
    titles: TraktSearchResult[];
    isFileSearching: boolean;
    isTraktSearching: boolean;
    isLinkResolving: boolean;
    isFileError: boolean;
    isTraktError: boolean;
    /** Asks again where the last answer was an error */
    retry: () => void;
    /** Waiting for a connection. The search goes on by itself once there is one */
    isOffline: boolean;
    /** Every source that will answer has answered — gates the empty state and the footer */
    isSettled: boolean;
    hasAnyResults: boolean;
}

export function useSearchLogic(query: string): SearchState {
    const { client, currentAccount } = useAuthGuaranteed();
    const trimmedQuery = query.trim();
    const shouldSearch = trimmedQuery.length >= MIN_QUERY_LENGTH;

    // A pasted media-database URL resolves on its own track, so it never gates the searches below
    const link = useMemo(() => parseMediaLink(trimmedQuery), [trimmedQuery]);

    const {
        data: linkMatches,
        isLoading: isLinkResolving,
        isPaused: isLinkPaused,
    } = useQuery({
        queryKey: ["trakt", "idLookup", link?.idType, link?.id, link?.type],
        queryFn: link ? () => traktClient.idLookup(link.idType, link.id, link.type) : skipToken,
        ...NO_REFETCH_ON_FOCUS,
        staleTime: 60 * 60 * 1000,
        gcTime: 6 * 60 * 60 * 1000,
    });

    const {
        data: traktResults,
        isLoading: isTraktSearching,
        isError: isTraktError,
        isPaused: isTraktPaused,
        refetch: refetchTrakt,
    } = useQuery({
        queryKey: ["trakt", "search", query],
        queryFn: () => traktClient.search(query, ["movie", "show"]),
        enabled: shouldSearch,
        ...NO_REFETCH_ON_FOCUS,
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
    });

    const {
        data: fileResults,
        isLoading: isFileSearching,
        isError: isFileError,
        isPaused: isFilePaused,
        refetch: refetchFiles,
    } = useQuery<DebridFile[]>({
        queryKey: getFindTorrentsCacheKey(currentAccount.id, query),
        queryFn: () => client.findTorrents(query),
        retry: debridRetry(),
        enabled: shouldSearch,
        ...NO_REFETCH_ON_FOCUS,
        staleTime: 0,
        gcTime: 60_000,
    });

    const linkedResult = linkMatches?.[0];
    const titles = (traktResults ?? []).filter(
        (result) => !linkedResult || titleKey(result) !== titleKey(linkedResult)
    );

    return {
        linkedResult,
        linkedSource: link?.source,
        fileResults,
        titles,
        isFileSearching,
        isTraktSearching,
        isLinkResolving,
        isFileError,
        isTraktError,
        retry: () => {
            if (isTraktError) refetchTrakt();
            if (isFileError) refetchFiles();
        },
        isOffline: isLinkPaused || isTraktPaused || isFilePaused,
        // Waiting on the link too, so the empty state cannot flash before it resolves
        isSettled: !isFileSearching && !isTraktSearching && !(link && isLinkResolving),
        hasAnyResults: !!linkedResult || !!fileResults?.length || titles.length > 0,
    };
}
