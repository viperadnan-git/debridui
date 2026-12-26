"use client";

import { ArrowsClockwiseIcon, PlusIcon } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AccountCard } from "@/features/accounts/components/account-card";
import { USER_ACCOUNTS_KEY } from "@/features/accounts/hooks/use-user-accounts";
import { useAuth } from "@/features/auth/components/auth-provider";

export default function AccountsPage() {
    const router = useRouter();
    const { userAccounts, currentAccount } = useAuth();
    const queryClient = useQueryClient();
    const [isRefreshing, setIsRefreshing] = useState(false);

    const currentAccountId = currentAccount?.id;

    const handleAddAccount = useCallback(() => {
        router.push("/accounts/add");
    }, [router]);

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
                title="Accounts"
                description="Manage your debrid service accounts"
                divider
                primaryAction={
                    <>
                        <Button
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            variant="ghost"
                            size="icon"
                            aria-label="Refresh"
                            className="size-8 sm:size-9 text-muted-foreground hover:text-foreground">
                            <ArrowsClockwiseIcon
                                weight="bold"
                                className={`size-5! sm:size-[22px]! ${isRefreshing ? "animate-spin" : ""}`}
                            />
                        </Button>
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button
                                        onClick={handleAddAccount}
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Add account"
                                        className="size-8 sm:size-9 -mr-1.5 text-muted-foreground hover:text-foreground">
                                        <PlusIcon weight="bold" className="size-5! sm:size-[22px]!" />
                                    </Button>
                                }
                            />
                            <TooltipContent>Add account</TooltipContent>
                        </Tooltip>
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
