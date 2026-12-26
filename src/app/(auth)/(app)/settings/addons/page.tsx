"use client";

import { useQueryClient } from "@tanstack/react-query";
import { USER_ADDONS_KEY } from "@/features/addons/hooks/use-addons";
import { RefreshButton } from "../_components/refresh-button";
import { SettingsPage } from "../_components/settings-list";
import { AddAddonSection } from "./_components/add-addon-section";
import { AddonListSection } from "./_components/addon-list-section";

export default function AddonsPage() {
    const queryClient = useQueryClient();

    const refresh = () =>
        Promise.all([
            queryClient.refetchQueries({ queryKey: USER_ADDONS_KEY }),
            queryClient.refetchQueries({
                type: "active",
                predicate: ({ queryKey }) => queryKey[0] === "addon" && queryKey[2] === "manifest",
            }),
        ]);

    return (
        <SettingsPage
            wide
            title="Addons"
            info="Stremio addons add sources to Play and catalogs to Home."
            actions={<RefreshButton onRefresh={refresh} />}>
            <AddAddonSection />
            <AddonListSection />
        </SettingsPage>
    );
}
