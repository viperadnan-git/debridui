import { useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";

export const AUTH_ACCOUNTS_KEY = ["auth-accounts"];

/** `hasPassword` is undefined until known: buttons wait, since they lead to different forms */
export function useHasPassword() {
    const { data: accounts, error } = useQuery({
        queryKey: AUTH_ACCOUNTS_KEY,
        queryFn: async () => {
            const response = await authClient.listAccounts();
            if (response.error) throw new Error(response.error.message || "Failed to fetch accounts");
            return response.data || [];
        },
        staleTime: 5 * 60 * 1000,
    });

    return { hasPassword: accounts?.some((account) => account.providerId === "credential"), error };
}
