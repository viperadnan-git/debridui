import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { z } from "zod";
import {
    clearPlaybackHistory,
    getPlaybackHistory,
    removeFromPlaybackHistory,
} from "@/features/media/actions/playback-history";
import type { PlaybackHistory } from "@/lib/db/schema";
import type { removePlaybackSchema } from "@/lib/schemas";
import { askToConfirm } from "@/stores/confirm";

export const PLAYBACK_HISTORY_KEY = ["playback-history"];

export function usePlaybackHistory() {
    return useQuery({
        queryKey: PLAYBACK_HISTORY_KEY,
        queryFn: () => getPlaybackHistory(),
        staleTime: 1000 * 60,
        refetchOnWindowFocus: true,
    });
}

export function useRemoveFromPlaybackHistory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (input: z.infer<typeof removePlaybackSchema>) => removeFromPlaybackHistory(input),
        onMutate: async (variables) => {
            await queryClient.cancelQueries({ queryKey: PLAYBACK_HISTORY_KEY });

            const previousHistory = queryClient.getQueryData(PLAYBACK_HISTORY_KEY);

            queryClient.setQueryData(PLAYBACK_HISTORY_KEY, (old: PlaybackHistory[]) => {
                if (!old) return old;
                return old.filter((entry) => entry.imdbId !== variables.imdbId);
            });

            return { previousHistory };
        },
        onError: (_error, _variables, context) => {
            if (context?.previousHistory) {
                queryClient.setQueryData(PLAYBACK_HISTORY_KEY, context.previousHistory);
            }
            toast.error("Failed to remove entry");
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: PLAYBACK_HISTORY_KEY });
        },
    });
}

export function useClearPlaybackHistory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: clearPlaybackHistory,
        onMutate: async () => {
            await queryClient.cancelQueries({ queryKey: PLAYBACK_HISTORY_KEY });
            const previousHistory = queryClient.getQueryData(PLAYBACK_HISTORY_KEY);

            queryClient.setQueryData(PLAYBACK_HISTORY_KEY, []);

            return { previousHistory };
        },
        onError: (error, _variables, context) => {
            if (context?.previousHistory) {
                queryClient.setQueryData(PLAYBACK_HISTORY_KEY, context.previousHistory);
            }
            toast.error("Failed to clear history");
            console.error(error);
        },
        onSuccess: () => {
            toast.success("Playback history cleared");
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: PLAYBACK_HISTORY_KEY });
        },
    });
}

export const confirmClearPlaybackHistory = () =>
    askToConfirm({
        title: "Clear watch history?",
        description:
            "This removes everything you played in DebridUI from Continue watching. Series from Trakt stay. It can’t be undone.",
        confirmText: "Clear",
        variant: "destructive",
    });
