"use client";

import { CheckCircleIcon, PlusIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PremiumMark } from "@/features/accounts/components/premium-mark";
import { ServiceIcon } from "@/features/accounts/components/service-icon";
import { useAuth } from "@/features/auth/components/auth-provider";
import { haptic } from "@/lib/haptics";
import type { AccountType } from "@/lib/schemas";
import { formatAccountType } from "@/lib/utils";

/** Switches debrid account on phones; the sidebar does it on wider screens. */
export function AccountPicker() {
    const { userAccounts, currentAccount, switchAccount } = useAuth();
    // The debrid in use when the page opens leads, so the row never opens scrolled; a tap moves nothing
    const [firstId] = useState(currentAccount?.id);
    const accounts = userAccounts.toSorted((a, b) => Number(b.id === firstId) - Number(a.id === firstId));

    return (
        <section className="space-y-2 md:hidden">
            <div className="flex items-center justify-between">
                <h2 id="debrid-account" className="text-sm text-muted-foreground">
                    Debrid
                </h2>
                <Link
                    href="/settings/debrid"
                    aria-label="Manage debrids"
                    className="focus-ring relative rounded-md text-sm font-medium after:absolute after:-inset-3">
                    Manage
                </Link>
            </div>
            {/* The padding keeps the tiles' shadows from being cut off */}
            <div className="-mx-4 -my-1 flex gap-2 overflow-x-auto overscroll-x-contain px-4 py-1 scrollbar-none">
                <RadioGroup
                    aria-labelledby="debrid-account"
                    value={currentAccount?.id}
                    onValueChange={(id) => {
                        haptic("tick");
                        switchAccount(id);
                    }}
                    className="flex w-auto shrink-0 grow gap-2">
                    {accounts.map((account) => (
                        <label
                            key={account.id}
                            htmlFor={`account-${account.id}`}
                            className="group/tile relative flex h-14 shrink-0 grow cursor-pointer items-center gap-3 rounded-3xl bg-card px-3.5 shadow-md ring-1 ring-foreground/5 transition-[background-color,scale] active:scale-[0.98] has-data-checked:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
                            <ServiceIcon
                                type={account.type as AccountType}
                                className="size-7 shrink-0 overflow-visible"
                            />
                            {/* As wide as the name, which tells apart debrids of one service */}
                            <span className="grow">
                                <span className="block max-w-44 truncate text-sm leading-snug font-medium">
                                    {account.name}
                                </span>
                                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                    {formatAccountType(account.type)}
                                    <PremiumMark account={account} />
                                </span>
                            </span>
                            <CheckCircleIcon className="invisible size-5 shrink-0 group-has-data-checked/tile:visible" />
                            {/* The tile shows its state */}
                            <RadioGroupItem
                                id={`account-${account.id}`}
                                value={account.id}
                                className="absolute opacity-0"
                            />
                        </label>
                    ))}
                </RadioGroup>
                <Link
                    href="/settings/debrid/add"
                    aria-label="Add a debrid"
                    className="focus-ring flex size-14 shrink-0 items-center justify-center rounded-3xl border border-dashed border-foreground/20 text-muted-foreground active:bg-fill-strong">
                    <PlusIcon weight="bold" className="size-5" />
                </Link>
            </div>
        </section>
    );
}
