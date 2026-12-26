"use client";

import { useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";
import { SettingsRow, SettingsSection } from "../../_components/settings-list";
import { DeleteAccountDialog } from "./delete-account-dialog";
import { AUTH_ACCOUNTS_KEY, PasswordDialog } from "./password-dialog";

export function SecuritySection() {
    const { data: accounts, error } = useQuery({
        queryKey: AUTH_ACCOUNTS_KEY,
        queryFn: async () => {
            const response = await authClient.listAccounts();
            if (response.error) throw new Error(response.error.message || "Failed to fetch accounts");
            return response.data || [];
        },
        staleTime: 5 * 60 * 1000,
    });

    // Undefined until known: the buttons wait, since they lead to different forms
    const hasPassword = accounts?.some((account) => account.providerId === "credential");

    return (
        <SettingsSection title="Security">
            <SettingsRow
                label="Password"
                description={
                    error
                        ? "Could not load your sign-in details. Reload the page to try again."
                        : hasPassword === false
                          ? "You sign in without one"
                          : "Changing it signs out your other devices"
                }>
                <PasswordDialog hasPassword={hasPassword} />
            </SettingsRow>
            <SettingsRow
                label="Delete account"
                description={
                    hasPassword === false
                        ? "Set a password first; you need it to confirm"
                        : "Removes your account and everything in it for good"
                }>
                <DeleteAccountDialog disabled={!hasPassword} />
            </SettingsRow>
        </SettingsSection>
    );
}
