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
import { haptic } from "@/lib/haptics";
import type { AccountType } from "@/lib/schemas";
import { cn, formatAccountType, formatTimeRemaining } from "@/lib/utils";
import type { FullAccount } from "@/types";
import { RemoveAccount } from "./remove-account";

/** Who it is on top, the plan and what to do with it in the band below */
export function AccountCard({ account, isCurrent }: { account: UserAccount; isCurrent?: boolean }) {
    const { switchAccount } = useAuth();
    const { data: user, isError } = useDebridUserInfo(account);
    const type = account.type as AccountType;
    const service = formatAccountType(type);

    return (
        // Loading bars in the usual colour would vanish on the band
        <Card className="gap-0 py-0 [--muted:color-mix(in_oklab,currentColor_15%,transparent)]">
            <div className="flex flex-1 items-center gap-4 p-5">
                <ServiceIcon type={type} className="size-11 shrink-0 overflow-visible" />
                <div className="min-w-0 flex-1">
                    <h2 className="text-lg leading-snug font-semibold wrap-anywhere">{account.name}</h2>
                    <p className="text-muted-foreground">{service}</p>
                    {user && user.email !== account.name && (
                        <p className="wrap-anywhere text-muted-foreground">{user.email}</p>
                    )}
                </div>
                <div className="-mt-2 -mr-2 self-start">
                    <RemoveAccount account={account} />
                </div>
            </div>

            {/* One height for one line or two, so a plan without an end date leaves no gap */}
            <div className="flex min-h-17 items-center justify-between gap-4 bg-fill px-5 py-2.5">
                <div className="min-w-0 flex-1 tabular-nums">
                    <PlanStatus user={user} isError={isError} />
                </div>
                {isCurrent ? (
                    <Badge>In use</Badge>
                ) : (
                    <Button
                        variant="outline"
                        className="max-md:h-11 max-md:px-4"
                        aria-label={`Switch to ${account.name} (${service})`}
                        onClick={() => {
                            haptic("tick");
                            switchAccount(account.id);
                        }}>
                        Switch
                    </Button>
                )}
            </div>
        </Card>
    );
}

function PlanStatus({ user, isError }: { user?: FullAccount; isError: boolean }) {
    if (!user) {
        return isError ? (
            <p className="text-destructive">Could not load the plan</p>
        ) : (
            <>
                <SkeletonText className="w-32 text-xl leading-7" />
                <SkeletonText className="w-44 max-w-full" />
            </>
        );
    }

    const expiresAt = user.premiumExpiresAt;
    const timeLeft = expiresAt && formatTimeRemaining(expiresAt);
    return (
        <>
            <p className={cn("font-heading text-xl leading-7 font-semibold", timeLeft && "text-brand-text")}>
                {timeLeft ? (user.planName ?? "Premium") : expiresAt ? "Expired" : "Free plan"}
            </p>
            {expiresAt && (
                <p className="text-muted-foreground">
                    {timeLeft ? `${format(expiresAt, "PP")} (${timeLeft} left)` : `Ended ${format(expiresAt, "PP")}`}
                </p>
            )}
        </>
    );
}
