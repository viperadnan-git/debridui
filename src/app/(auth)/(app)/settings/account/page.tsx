"use client";

import { useAuth } from "@/features/auth/components/auth-provider";
import { SettingsPage } from "../_components/settings-list";
import { DangerSection } from "./_components/danger-section";
import { ProfileSection } from "./_components/profile-section";
import { SecuritySection } from "./_components/security-section";
import { SessionsSection } from "./_components/sessions-section";

export default function AccountPage() {
    const { session } = useAuth();

    return (
        <SettingsPage title="Profile & security" info="Manage your profile, sign-in and active sessions.">
            <ProfileSection session={session} />
            <SecuritySection />
            <SessionsSection currentToken={session?.session.token} />
            <DangerSection />
        </SettingsPage>
    );
}
