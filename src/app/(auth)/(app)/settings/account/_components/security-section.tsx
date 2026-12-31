"use client";

import { useSignInMethods } from "@/features/auth/hooks/use-sign-in-methods";
import { SettingsRow, SettingsSection } from "../../_components/settings-list";
import { PasswordDialog } from "./password-dialog";

export function SecuritySection() {
    const { hasPassword, error } = useSignInMethods();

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
        </SettingsSection>
    );
}
