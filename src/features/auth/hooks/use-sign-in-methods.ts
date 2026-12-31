import { queryOptions, useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";

/** Google, Trakt and the password. Fetched by `AuthProvider` on every load, and on the way back to the tab */
export const authAccountsQuery = queryOptions({
    queryKey: ["auth-accounts"],
    queryFn: async () => {
        const response = await authClient.listAccounts();
        if (response.error) throw new Error(response.error.message || "Failed to fetch accounts");
        return response.data || [];
    },
    staleTime: 5 * 60 * 1000,
    refetchOnMount: false,
});

/** `accounts` and `hasPassword` are undefined until known: buttons wait, since they lead to different forms */
export function useSignInMethods() {
    const { data: accounts, error, refetch } = useQuery(authAccountsQuery);

    return {
        accounts,
        hasPassword: accounts?.some((account) => account.providerId === "credential"),
        error,
        refetch,
    };
}
