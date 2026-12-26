"use client";

import { ArrowsClockwiseIcon, PlusIcon } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useCallback, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { AccountCard } from "@/features/accounts/components/account-card";
import { USER_ACCOUNTS_KEY } from "@/features/accounts/hooks/use-user-accounts";
import { useAuth } from "@/features/auth/components/auth-provider";
import { cn } from "@/lib/utils";

export default function AccountsPage() {
    const { userAccounts, currentAccount } = useAuth();
    const queryClient = useQueryClient();
    const [isRefreshing, setIsRefreshing] = useState(false);

    const currentAccountId = currentAccount?.id;

    const handleRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await Promise.all([
            queryClient.refetchQueries({ queryKey: USER_ACCOUNTS_KEY }),
            // active only: skips cached entries of removed accounts
            queryClient.refetchQueries({ type: "active", predicate: ({ queryKey }) => queryKey[1] === "getUser" }),
        ]);
        setIsRefreshing(false);
    }, [queryClient]);

    return (
        <div className="mx-auto w-full max-w-4xl space-y-4 sm:space-y-6 lg:space-y-8 pb-16">
            <PageHeader
                title="Debrid accounts"
                description="The services that store and stream your files"
                actions={
                    <>
                        <Button
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            variant="secondary"
                            size="icon-lg"
                            aria-label="Refresh">
                            <ArrowsClockwiseIcon
                                weight="bold"
                                className={cn("size-5", isRefreshing && "animate-spin")}
                            />
                        </Button>
                        <Link href="/accounts/add" className={buttonVariants({ size: "lg" })}>
                            <PlusIcon weight="bold" />
                            <span className="max-sm:sr-only">Add account</span>
                        </Link>
                    </>
                }
            />

            {userAccounts.length === 0 ? (
                <EmptyState title="No accounts added yet" description="Add your first debrid account to get started" />
            ) : (
                <div className="space-y-3">
                    {userAccounts.map((account) => (
                        <AccountCard
                            key={account.id}
                            account={account}
                            isCurrentAccount={account.id === currentAccountId}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
