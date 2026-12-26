"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import type { DebridFile } from "@/lib/debrid/types";
import { parseMediaLink } from "@/lib/media/external-links";
import { debridRetry } from "@/lib/query-client";
import { type TraktSearchResult, traktClient } from "@/lib/trakt";
import { getFindTorrentsCacheKey } from "@/lib/utils/cache-keys";

// Searching is user-initiated: returning to the tab must not silently re-run it. Matters most for
// the file search, whose staleTime of 0 made every focus search the library again.
const NO_REFETCH_ON_FOCUS = { refetchOnWindowFocus: false } as const;

interface UseSearchLogicOptions {
    query: string;
    enabled?: boolean;
}

export interface SearchState {
    linkedResult?: TraktSearchResult;
    linkedSource?: string;
    fileResults?: DebridFile[];
    traktResults?: TraktSearchResult[];
    isFileSearching: boolean;
    isTraktSearching: boolean;
    /** Every source that will answer has answered — gates the empty state and the footer */
    isSettled: boolean;
    hasFileResults: boolean;
    hasTraktResults: boolean;
    hasAnyResults: boolean;
    totalCount: number;
}

export function useSearchLogic({ query, enabled = true }: UseSearchLogicOptions): SearchState {
    const { client, currentAccount } = useAuthGuaranteed();
    const trimmedQuery = query.trim();
    const minQueryLength = 3;
    const shouldSearch = enabled && trimmedQuery.length >= minQueryLength;

    // A pasted media-database URL resolves on its own track, so it never gates the searches below
    const link = useMemo(() => parseMediaLink(trimmedQuery), [trimmedQuery]);

    const { data: linkMatches, isLoading: isLinkResolving } = useQuery({
        queryKey: ["trakt", "idLookup", link?.idType, link?.id, link?.type],
        queryFn: () => traktClient.idLookup(link!.idType, link!.id, link!.type),
        enabled: !!link,
        ...NO_REFETCH_ON_FOCUS,
        staleTime: 60 * 60 * 1000,
        gcTime: 6 * 60 * 60 * 1000,
    });

    const { data: traktResults, isLoading: isTraktSearching } = useQuery({
        queryKey: ["trakt", "search", query],
        queryFn: () => traktClient.search(query, ["movie", "show"]),
        enabled: shouldSearch,
        ...NO_REFETCH_ON_FOCUS,
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
    });

    const { data: fileResults, isLoading: isFileSearching } = useQuery<DebridFile[]>({
        queryKey: getFindTorrentsCacheKey(currentAccount.id, query),
        queryFn: () => client.findTorrents(query),
        retry: debridRetry(),
        enabled: shouldSearch,
        ...NO_REFETCH_ON_FOCUS,
        staleTime: 0,
        gcTime: 60_000,
    });

    const linkedResult = linkMatches?.[0];
    const hasFileResults = !!fileResults?.length;
    const hasTraktResults = !!traktResults?.length;

    return {
        linkedResult,
        linkedSource: link?.source,
        fileResults,
        traktResults,
        isFileSearching,
        isTraktSearching,
        // Waiting on the link too, so the empty state cannot flash before it resolves
        isSettled: !isFileSearching && !isTraktSearching && !(link && isLinkResolving),
        hasFileResults,
        hasTraktResults,
        hasAnyResults: !!linkedResult || hasFileResults || hasTraktResults,
        totalCount: (linkedResult ? 1 : 0) + (fileResults?.length || 0) + (traktResults?.length || 0),
    };
}
