"use client";

import { authClient } from "@/lib/auth-client";
import { SettingsPage } from "../_components/settings-list";
import { ProfileSection } from "./_components/profile-section";
import { SecuritySection } from "./_components/security-section";
import { SessionsSection } from "./_components/sessions-section";

export default function AccountPage() {
    const { data: session } = authClient.useSession();

    return (
        <SettingsPage title="Profile and security" description="Manage your profile, sign-in and active sessions">
            <ProfileSection session={session} />
            <SecuritySection />
            <SessionsSection currentToken={session?.session.token} />
        </SettingsPage>
    );
}
