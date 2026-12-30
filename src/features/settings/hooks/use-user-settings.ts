import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUserSettings, saveUserSettings } from "@/features/settings/actions/settings";
import type { ServerSettings } from "@/types";

export const USER_SETTINGS_KEY = ["user-settings"];

export const userSettingsQueryOptions = {
    queryKey: USER_SETTINGS_KEY,
    queryFn: () => getUserSettings(),
    staleTime: 1 * 60 * 60 * 1000,
};

export function useUserSettings() {
    return useQuery({ ...userSettingsQueryOptions, refetchOnWindowFocus: false });
}

export function useSaveUserSettings() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (settings: Partial<ServerSettings>) => saveUserSettings(settings),
        // One after the other, so the last choice is the one that stays
        scope: { id: "user-settings" },
        // Not returned: the save is done, whether or not the refetch works
        onSuccess: (_result, saved) => {
            queryClient.setQueryData<ServerSettings>(USER_SETTINGS_KEY, (settings) => ({ ...settings, ...saved }));
            queryClient.invalidateQueries({ queryKey: USER_SETTINGS_KEY });
        },
    });
}
