"use client";

import { PlusIcon } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { USER_ACCOUNTS_KEY } from "@/features/accounts/hooks/use-user-accounts";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { cn } from "@/lib/utils";
import { RefreshButton } from "../_components/refresh-button";
import { SettingsHeading, SettingsPage } from "../_components/settings-list";
import { AccountCard } from "./_components/account-card";

export default function AccountsPage() {
    const { userAccounts, currentAccount } = useAuthGuaranteed();
    const queryClient = useQueryClient();
    const otherAccounts = userAccounts.filter((account) => account.id !== currentAccount.id);

    const refresh = () =>
        Promise.all([
            queryClient.refetchQueries({ queryKey: USER_ACCOUNTS_KEY }),
            // active only: skips cached entries of removed accounts
            queryClient.refetchQueries({ type: "active", predicate: ({ queryKey }) => queryKey[1] === "getUser" }),
        ]);

    return (
        <SettingsPage
            wide
            title="Debrid"
            info="The debrid services that store and stream your files."
            actions={
                <>
                    <RefreshButton onRefresh={refresh} />
                    <Link href="/settings/debrid/add" className={cn(buttonVariants({ size: "lg" }), "max-md:min-h-10")}>
                        <PlusIcon weight="bold" />
                        <span className="max-sm:sr-only">Add debrid</span>
                    </Link>
                </>
            }>
            <AccountCard key={currentAccount.id} account={currentAccount} isCurrent />

            {otherAccounts.length > 0 && (
                <section className="space-y-3">
                    <SettingsHeading
                        title="Other debrids"
                        description="Switching changes which files you see and where Play streams from"
                    />
                    <div className="grid gap-3 xl:grid-cols-2">
                        {otherAccounts.map((account) => (
                            <AccountCard key={account.id} account={account} />
                        ))}
                    </div>
                </section>
            )}
        </SettingsPage>
    );
}
