import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getUserSettings, saveUserSettings } from "@/features/settings/actions/settings";
import { getErrorMessage } from "@/lib/utils/error-handling";
import type { ServerSettings } from "@/types";

export const USER_SETTINGS_KEY = ["user-settings"];
export const SAVE_SETTINGS_KEY = ["save-user-settings"];

export const userSettingsQueryOptions = {
    queryKey: USER_SETTINGS_KEY,
    queryFn: () => getUserSettings(),
    staleTime: 1 * 60 * 60 * 1000,
};

export function useUserSettings(enabled = true) {
    return useQuery({ ...userSettingsQueryOptions, enabled, refetchOnWindowFocus: false });
}

/** The page header shows the progress, through `SAVE_SETTINGS_KEY` */
export function useSaveUserSettings() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: SAVE_SETTINGS_KEY,
        mutationFn: (settings: Partial<ServerSettings>) => saveUserSettings(settings),
        // One after the other, so the last choice is the one that stays
        scope: { id: "user-settings" },
        // Not returned: the save is done, whether or not the refetch works
        onSuccess: (_result, saved) => {
            queryClient.setQueryData<ServerSettings>(USER_SETTINGS_KEY, (settings) => ({ ...settings, ...saved }));
            queryClient.invalidateQueries({ queryKey: USER_SETTINGS_KEY });
        },
        // The header may be out of view
        onError: (error) => toast.error("Could not save your change", { description: getErrorMessage(error) }),
    });
}
