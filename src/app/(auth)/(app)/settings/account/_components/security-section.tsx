"use client";

import { SettingsRow, SettingsSection } from "../../_components/settings-list";
import { PasswordDialog } from "./password-dialog";
import { useHasPassword } from "./use-has-password";

export function SecuritySection() {
    const { hasPassword, error } = useHasPassword();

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
