"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, type ReactNode, useContext, useState } from "react";
import { v7 as uuidv7 } from "uuid";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { useLeaveEmptyPage } from "@/hooks/use-leave-empty-page";
import { usePageParam } from "@/hooks/use-page-param";
import { IDLE_REFETCH_INTERVAL, WEB_DOWNLOADS_PAGE_SIZE } from "@/lib/constants";
import type { WebDownload, WebDownloadAddResult } from "@/lib/debrid/types";
import { debridRetry } from "@/lib/query-client";

interface LinksContextValue {
    downloads: WebDownload[];
    isLoading: boolean;
    isError: boolean;
    isRefetching: boolean;
    currentPage: number;
    totalPages?: number;
    hasMore: boolean;
    setPage: (page: number) => void;
    addDownloads: (links: string[]) => Promise<WebDownloadAddResult[]>;
    isAdding: boolean;
    saveLinks: ((links: string[]) => Promise<void>) | null;
    isSaving: boolean;
    deleteDownload: (id: string) => Promise<unknown>;
    retryDownload: (download: WebDownload) => Promise<void>;
    setAirlocked: ((params: { id: string; airlocked: boolean }) => Promise<unknown>) | null;
    getDownloadLink: (download: WebDownload) => Promise<string>;
    refetch: () => void;
    /** Call once after deleting, retrying or changing Airlock, however many downloads that was */
    refreshList: () => Promise<void>;
}

const LinksContext = createContext<LinksContextValue | null>(null);

export function LinksProvider({ children }: { children: ReactNode }) {
    const { client, currentAccount } = useAuthGuaranteed();
    const queryClient = useQueryClient();
    const { currentPage, setPage } = usePageParam();

    // Ephemeral state for clients that support it (unlocked links not saved to API)
    const [ephemeralLinks, setEphemeralLinks] = useState<WebDownload[]>([]);

    const offset = (currentPage - 1) * WEB_DOWNLOADS_PAGE_SIZE;
    const listKey = [currentAccount.id, "webDownloads", "list"] as const;
    const refreshList = () => queryClient.invalidateQueries({ queryKey: listKey });

    const listQuery = useQuery({
        queryKey: [...listKey, currentPage],
        queryFn: () => client.getWebDownloadList({ offset, limit: WEB_DOWNLOADS_PAGE_SIZE }),
        retry: debridRetry(),
        // Keeps the number of pages while the next one loads; its rows are not shown
        placeholderData: (previous, previousQuery) =>
            previousQuery?.queryKey[0] === currentAccount.id ? previous : undefined,
        refetchInterval: ({ state }) => {
            const isActive = state.data?.downloads.some((d) => d.status === "pending" || d.status === "processing");
            return client.refreshInterval && (isActive ? client.refreshInterval : IDLE_REFETCH_INTERVAL);
        },
    });
    const { data, isFetching, isPlaceholderData } = listQuery;

    // Merge API list with ephemeral links (if client supports them)
    let downloads = (isPlaceholderData ? undefined : data?.downloads) ?? [];
    // Only show ephemeral links on first page
    if (client.supportsEphemeralLinks && currentPage === 1) {
        const apiIds = new Set(downloads.map((d) => d.id));
        downloads = [...ephemeralLinks.filter((d) => !apiIds.has(d.id)), ...downloads];
    }

    const totalPages = data?.totalPages;
    const hasMore = !isPlaceholderData && !!data?.hasMore;
    useLeaveEmptyPage({
        isPastEnd: currentPage > 1 && !isFetching && data?.downloads.length === 0 && !data.hasMore,
        page: currentPage,
        totalPages,
        previousKey: [...listKey, currentPage - 1],
        setPage,
    });

    // Add/Unlock links
    const addMutation = useMutation({
        mutationFn: (links: string[]) => client.addWebDownloads(links),
        onSuccess: (results) => {
            if (client.supportsEphemeralLinks) {
                // Store unlocked links in ephemeral state
                const newLinks: WebDownload[] = [];
                for (const r of results) {
                    if (r.success) {
                        newLinks.push({
                            id: uuidv7(), // crypto.randomUUID is missing on plain-HTTP origins
                            name: r.name || r.link.split("/").pop() || r.link,
                            originalLink: r.link,
                            downloadLink: r.downloadLink,
                            size: r.size,
                            status: "completed" as const,
                            createdAt: new Date(),
                        });
                    }
                }
                if (newLinks.length > 0) {
                    setEphemeralLinks((prev) => [...newLinks, ...prev]);
                }
            }
            refreshList();
        },
    });

    // Save links (optional, client-dependent)
    const saveMutation = useMutation({
        mutationFn: async (links: string[]) => {
            await client.saveWebDownloadLinks?.(links);
        },
        onSuccess: refreshList,
    });

    // Delete
    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            if (client.supportsEphemeralLinks) {
                const isEphemeral = ephemeralLinks.some((d) => d.id === id);
                if (isEphemeral) {
                    setEphemeralLinks((prev) => prev.filter((d) => d.id !== id));
                    return;
                }
            }
            await client.deleteWebDownload(id);
        },
    });

    // No provider exposes a retry op (TorBox webdl only accepts "delete"), so re-add the original link
    const retryMutation = useMutation({
        mutationFn: async (download: WebDownload) => {
            const [result] = await client.addWebDownloads([download.originalLink]);
            if (!result?.success) throw new Error(result?.error || "Failed to retry");
        },
    });

    // Airlock (TorBox only) - keeps a cached download from being removed for inactivity
    const airlockMutation = useMutation({
        mutationFn: ({ id, airlocked }: { id: string; airlocked: boolean }) =>
            client.setAirlocked?.({ id, target: "webdl", airlocked }) ?? Promise.resolve(),
    });

    const value: LinksContextValue = {
        downloads,
        isLoading: listQuery.isLoading || isPlaceholderData,
        isError: listQuery.isError,
        isRefetching: listQuery.isRefetching,
        currentPage,
        totalPages,
        hasMore,
        setPage,
        addDownloads: addMutation.mutateAsync,
        isAdding: addMutation.isPending,
        saveLinks: client.saveWebDownloadLinks ? saveMutation.mutateAsync : null,
        isSaving: saveMutation.isPending,
        deleteDownload: deleteMutation.mutateAsync,
        retryDownload: retryMutation.mutateAsync,
        setAirlocked: client.setAirlocked ? airlockMutation.mutateAsync : null,
        getDownloadLink: async (download: WebDownload): Promise<string> => {
            // Use cached downloadLink if available
            if (download.downloadLink) {
                return download.downloadLink;
            }
            // For clients with ephemeral links, saved links need unlocking
            if (client.supportsEphemeralLinks) {
                const results = await client.addWebDownloads([download.originalLink]);
                const result = results[0];
                if (!result?.success || !result.downloadLink) {
                    throw new Error(result?.error || "Failed to unlock link");
                }
                return result.downloadLink;
            }
            throw new Error("Couldn’t get the link. Refresh the list and try again.");
        },
        refetch: listQuery.refetch,
        refreshList,
    };

    return <LinksContext.Provider value={value}>{children}</LinksContext.Provider>;
}

export function useLinks() {
    const context = useContext(LinksContext);
    if (!context) throw new Error("useLinks must be used within LinksProvider");
    return context;
}
