import { useQuery, useQueryClient } from "@tanstack/react-query";
import { addUserAccount, getUserAccounts, removeUserAccount } from "@/features/accounts/actions/user-accounts";
import { useToastMutation } from "@/hooks/use-toast-mutation";
import type { UserAccount } from "@/lib/db/schema";
import { getClient } from "@/lib/debrid/client";
import { debridRetry } from "@/lib/query-client";
import type { AccountType } from "@/lib/schemas";

export const USER_ACCOUNTS_KEY = ["user-accounts"];

// Server layout gates access; the action re-validates session and redirects on miss.
export const userAccountsQueryOptions = {
    queryKey: USER_ACCOUNTS_KEY,
    queryFn: () => getUserAccounts(),
    staleTime: 1 * 60 * 60 * 1000, // 1 hour
};

export function useUserAccounts() {
    return useQuery(userAccountsQueryOptions);
}

// Add a new user account
export function useAddUserAccount() {
    const queryClient = useQueryClient();

    return useToastMutation(
        async (data: { apiKey: string; type: AccountType }) => {
            // Validate with debrid service first
            const user = await getClient({ type: data.type }).getUser(data.apiKey);

            // Save to database using server action
            const account = await addUserAccount({ ...data, name: user.name });

            return { account, user };
        },
        {
            success: ({ user }) => `Added debrid: ${user.name} (${user.type})`,
        },
        {
            onSuccess: async ({ account, user }) => {
                // Save account ID to localStorage for auto-selection
                localStorage.setItem("selected-account-id", account.id);

                // Cache user info to avoid refetching
                queryClient.setQueryData([account.id, "getUser"], user);

                // Wait for the query to refetch before allowing redirect
                await queryClient.refetchQueries({ queryKey: USER_ACCOUNTS_KEY });
            },
        }
    );
}

// Remove a user account
export function useRemoveUserAccount() {
    const queryClient = useQueryClient();

    return useToastMutation(
        (accountId: string) => removeUserAccount(accountId),
        {
            loading: "Removing debrid…",
            success: "Debrid removed",
            error: "Failed to remove debrid",
        },
        {
            onSuccess: async (_, accountId) => {
                // Invalidate all queries related to this account
                await queryClient.invalidateQueries({ queryKey: [accountId] });

                // Refetch accounts list
                await queryClient.refetchQueries({ queryKey: USER_ACCOUNTS_KEY });
            },
        }
    );
}

export function useDebridUserInfo({ id, type, apiKey }: UserAccount) {
    return useQuery({
        queryKey: [id, "getUser"],
        queryFn: () => getClient({ type }).getUser(apiKey),
        staleTime: 24 * 60 * 60 * 1000, // 24 hours
        retry: debridRetry(1),
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}
