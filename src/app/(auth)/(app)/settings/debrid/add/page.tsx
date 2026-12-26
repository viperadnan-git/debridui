"use client";

import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { AddAccountForm } from "@/features/accounts/components/add-account-form";
import { SettingsPage } from "../../_components/settings-list";

export default function AddAccountPage() {
    const router = useRouter();

    return (
        <SettingsPage title="Add debrid" info="Pick a debrid service, then paste its API key.">
            <Card className="block p-4 sm:p-6">
                <AddAccountForm onAdded={() => router.replace("/settings/debrid")} />
            </Card>
        </SettingsPage>
    );
}
