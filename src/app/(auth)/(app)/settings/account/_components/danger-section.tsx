"use client";

import { useSignInMethods } from "@/features/auth/hooks/use-sign-in-methods";
import { SettingsRow, SettingsSection } from "../../_components/settings-list";
import { DeleteAccountDialog } from "./delete-account-dialog";

export function DangerSection() {
    const { hasPassword, error } = useSignInMethods();

    return (
        <SettingsSection title="Danger zone">
            <SettingsRow
                className="bg-destructive/5"
                label="Delete account"
                description={
                    error
                        ? "Could not load your sign-in details. Reload the page to try again."
                        : hasPassword === false
                          ? "Set a password first; you need it to confirm"
                          : "Removes your account and everything in it for good"
                }>
                <DeleteAccountDialog disabled={!hasPassword} />
            </SettingsRow>
        </SettingsSection>
    );
}
