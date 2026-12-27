"use client";

import { format } from "date-fns";
import { SkeletonText } from "@/components/skeletons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ServiceIcon } from "@/features/accounts/components/service-icon";
import { useDebridUserInfo } from "@/features/accounts/hooks/use-user-accounts";
import { useAuth } from "@/features/auth/components/auth-provider";
import type { UserAccount } from "@/lib/db/schema";
import type { AccountType } from "@/lib/schemas";
import { cn, formatAccountType, formatTimeRemaining } from "@/lib/utils";
import { RemoveAccount } from "./remove-account";

/** Stacked when narrow, one band when wide */
export function AccountCard({ account, isCurrent }: { account: UserAccount; isCurrent?: boolean }) {
    const { switchAccount } = useAuth();
    const { data: user, isError } = useDebridUserInfo(account);
    const expiresAt = user?.premiumExpiresAt;
    const timeLeft = expiresAt && formatTimeRemaining(expiresAt);
    const service = formatAccountType(account.type);

    return (
        <Card className="@container block py-0">
            <div className="flex flex-col gap-4 p-4 @2xl:flex-row @2xl:items-center @2xl:gap-8 @2xl:p-6">
                <div className="flex min-w-0 flex-1 items-center gap-4 @2xl:gap-6">
                    <ServiceIcon
                        type={account.type as AccountType}
                        className="size-12 shrink-0 overflow-visible @2xl:size-20"
                    />
                    <div className="min-w-0 flex-1">
                        <h2 className="text-lg leading-snug font-semibold wrap-anywhere @2xl:text-xl">
                            {account.name}
                        </h2>
                        <p className="text-muted-foreground">{service}</p>
                        {user && user.email !== account.name && (
                            <p className="wrap-anywhere text-muted-foreground">{user.email}</p>
                        )}
                    </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-hairline pt-3 @2xl:gap-8 @2xl:border-t-0 @2xl:pt-0">
                    <div className="tabular-nums @2xl:text-right">
                        {user ? (
                            <>
                                <p
                                    className={cn(
                                        "font-heading text-xl leading-7 font-semibold @2xl:text-3xl @2xl:leading-9",
                                        timeLeft && "text-brand-text"
                                    )}>
                                    {timeLeft ? (user.planName ?? "Premium") : expiresAt ? "Expired" : "Free plan"}
                                </p>
                                <p className="min-h-5 text-muted-foreground">
                                    {expiresAt &&
                                        (timeLeft
                                            ? `${format(expiresAt, "PP")} (${timeLeft} left)`
                                            : `Ended ${format(expiresAt, "PP")}`)}
                                </p>
                            </>
                        ) : isError ? (
                            <p className="text-destructive">Could not load the plan</p>
                        ) : (
                            <>
                                <SkeletonText className="w-32 text-xl leading-7 @2xl:ml-auto @2xl:w-44 @2xl:text-3xl @2xl:leading-9" />
                                <SkeletonText className="w-28 @2xl:ml-auto" />
                            </>
                        )}
                    </div>
                    <div className="-mr-2 flex shrink-0 items-center gap-2">
                        {isCurrent ? (
                            <Badge variant="secondary">In use</Badge>
                        ) : (
                            <Button
                                variant="secondary"
                                className="max-md:h-11 max-md:px-4"
                                aria-label={`Switch to ${account.name} (${service})`}
                                onClick={() => switchAccount(account.id)}>
                                Switch
                            </Button>
                        )}
                        <RemoveAccount account={account} />
                    </div>
                </div>
            </div>
        </Card>
    );
}
