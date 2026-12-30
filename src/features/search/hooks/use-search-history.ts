import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { z } from "zod";
import {
    clearSearchHistory,
    getSearchHistory,
    recordSearchPick,
    removeFromSearchHistory,
} from "@/features/search/actions/search-history";
import type { SearchHistory } from "@/lib/db/schema";
import type { recordSearchPickSchema, removeSearchPickSchema } from "@/lib/schemas";
import type { ConfirmOptions } from "@/stores/confirm";

const SEARCH_HISTORY_KEY = ["search-history"];

export const CLEAR_SEARCH_HISTORY: ConfirmOptions = {
    title: "Clear search history?",
    description: "This removes all your recent searches. It can’t be undone.",
    confirmText: "Clear",
    variant: "destructive",
};

export function useSearchHistory() {
    return useQuery({
        queryKey: SEARCH_HISTORY_KEY,
        queryFn: () => getSearchHistory(),
        staleTime: 1000 * 60,
        refetchOnWindowFocus: true,
    });
}

export function useRecordSearchPick() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (input: z.infer<typeof recordSearchPickSchema>) => recordSearchPick(input),
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: SEARCH_HISTORY_KEY });
        },
    });
}

export function useRemoveFromSearchHistory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (input: z.infer<typeof removeSearchPickSchema>) => removeFromSearchHistory(input),
        onMutate: async (variables) => {
            await queryClient.cancelQueries({ queryKey: SEARCH_HISTORY_KEY });
            const previousHistory = queryClient.getQueryData(SEARCH_HISTORY_KEY);

            queryClient.setQueryData(SEARCH_HISTORY_KEY, (old: SearchHistory[] | undefined) => {
                if (!old) return old;
                return old.filter(
                    (entry) => !(entry.provider === variables.provider && entry.providerId === variables.providerId)
                );
            });

            return { previousHistory };
        },
        onError: (_error, _variables, context) => {
            if (context?.previousHistory) {
                queryClient.setQueryData(SEARCH_HISTORY_KEY, context.previousHistory);
            }
            toast.error("Failed to remove entry");
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: SEARCH_HISTORY_KEY });
        },
    });
}

export function useClearSearchHistory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => clearSearchHistory(),
        onMutate: async () => {
            await queryClient.cancelQueries({ queryKey: SEARCH_HISTORY_KEY });
            const previousHistory = queryClient.getQueryData(SEARCH_HISTORY_KEY);
            queryClient.setQueryData(SEARCH_HISTORY_KEY, []);
            return { previousHistory };
        },
        onError: (error, _variables, context) => {
            if (context?.previousHistory) {
                queryClient.setQueryData(SEARCH_HISTORY_KEY, context.previousHistory);
            }
            toast.error("Failed to clear history");
            console.error(error);
        },
        onSuccess: () => {
            toast.success("Search history cleared");
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: SEARCH_HISTORY_KEY });
        },
    });
}
