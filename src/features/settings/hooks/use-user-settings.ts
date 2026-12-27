import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUserSettings, saveUserSettings } from "@/features/settings/actions/settings";
import type { ServerSettings } from "@/types";

export const USER_SETTINGS_KEY = ["user-settings"];

export const userSettingsQueryOptions = {
    queryKey: USER_SETTINGS_KEY,
    queryFn: () => getUserSettings(),
    staleTime: 1 * 60 * 60 * 1000, // 1 hour
};

export function useUserSettings() {
    return useQuery({ ...userSettingsQueryOptions, refetchOnWindowFocus: false });
}

export function useSaveUserSettings() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (settings: Partial<ServerSettings>) => saveUserSettings(settings),
        // Not returned: the save is done, whether or not the refetch works
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: USER_SETTINGS_KEY });
        },
    });
}
