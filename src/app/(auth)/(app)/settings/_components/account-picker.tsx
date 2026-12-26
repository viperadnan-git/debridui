"use client";

import { PlusIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PremiumMark } from "@/features/accounts/components/premium-mark";
import { ServiceIcon } from "@/features/accounts/components/service-icon";
import { useAuth } from "@/features/auth/components/auth-provider";
import { haptic } from "@/lib/haptics";
import type { AccountType } from "@/lib/schemas";
import { formatAccountType } from "@/lib/utils";

/** Switches debrid account on phones; the sidebar does it on wider screens */
export function AccountPicker() {
    const { userAccounts, currentAccount, switchAccount } = useAuth();
    const row = useRef<HTMLDivElement>(null);

    // The account in use may sit past the edge
    useEffect(() => {
        const tile = row.current?.querySelector("[data-checked]")?.closest("label");
        if (!row.current || !tile) return;
        row.current.scrollLeft = tile.offsetLeft - (row.current.clientWidth - tile.offsetWidth) / 2;
    }, []);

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
            <div
                ref={row}
                className="relative -mx-4 -my-1 flex gap-2.5 overflow-x-auto overscroll-x-contain px-4 py-1 scrollbar-none">
                <RadioGroup
                    aria-labelledby="debrid-account"
                    value={currentAccount?.id}
                    onValueChange={(id) => {
                        haptic("tick");
                        switchAccount(id);
                    }}
                    className="flex w-auto flex-1 gap-2.5">
                    {userAccounts.map((account) => (
                        <label
                            key={account.id}
                            htmlFor={`account-${account.id}`}
                            className="group/tile relative flex min-w-36 flex-1 cursor-pointer flex-col gap-3 rounded-3xl bg-card p-4 shadow-md ring-1 ring-foreground/5 transition-[background-color,scale] active:scale-[0.98] has-data-checked:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
                            <span className="flex items-start justify-between">
                                <ServiceIcon type={account.type as AccountType} className="size-9 overflow-visible" />
                                <Badge aria-hidden className="hidden group-has-data-checked/tile:inline-flex">
                                    In use
                                </Badge>
                                {/* The tile shows its state */}
                                <RadioGroupItem
                                    id={`account-${account.id}`}
                                    value={account.id}
                                    className="absolute opacity-0"
                                />
                            </span>
                            {/* No width of its own, so a long email is cut instead of widening the tile */}
                            <span className="grid">
                                <span className="flex items-center gap-1.5 font-medium">
                                    {formatAccountType(account.type)}
                                    <PremiumMark account={account} />
                                </span>
                                <span className="w-0 min-w-full truncate text-xs text-muted-foreground">
                                    {account.name}
                                </span>
                            </span>
                        </label>
                    ))}
                </RadioGroup>
                <Link
                    href="/settings/debrid/add"
                    aria-label="Add a debrid"
                    className="focus-ring flex w-20 shrink-0 flex-col items-center justify-center gap-1.5 rounded-3xl border border-dashed border-foreground/20 text-xs font-medium text-muted-foreground active:bg-foreground/5">
                    <PlusIcon weight="bold" className="size-5" />
                    Add
                </Link>
            </div>
        </section>
    );
}
