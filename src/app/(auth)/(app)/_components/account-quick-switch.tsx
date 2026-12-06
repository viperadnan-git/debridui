"use client";

import { Check, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { ServiceIcon } from "@/features/accounts/components/service-icon";
import { useAuth } from "@/features/auth/components/auth-provider";
import type { AccountType } from "@/lib/schemas";
import { cn, formatAccountType } from "@/lib/utils";

export function AccountQuickSwitch() {
    const { userAccounts, currentAccount, switchAccount } = useAuth();
    const [open, setOpen] = useState(false);

    if (!currentAccount) return null;

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label={`Account: ${currentAccount.name}. Tap to switch.`}
                className="size-9 rounded-sm cursor-pointer hover:bg-muted/40 active:bg-muted/50 transition-colors flex items-center justify-center">
                <span className="flex size-7 items-center justify-center rounded-sm border border-border/50 bg-muted">
                    <ServiceIcon type={currentAccount.type as AccountType} className="size-4 object-contain" />
                </span>
            </button>

            <Drawer open={open} onOpenChange={setOpen}>
                <DrawerContent>
                    <DrawerHeader className="px-5 pt-2 pb-3 text-left! md:text-left">
                        <DrawerTitle className="text-xs tracking-widest uppercase text-muted-foreground font-light text-left">
                            Debrid accounts
                        </DrawerTitle>
                        <DrawerDescription className="sr-only">Switch debrid account</DrawerDescription>
                    </DrawerHeader>

                    <div className="overflow-y-auto px-2 pb-[max(env(safe-area-inset-bottom),1rem)]">
                        <ul>
                            {userAccounts.map((account) => {
                                const isCurrent = account.id === currentAccount.id;
                                return (
                                    <li key={account.id}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                switchAccount(account.id);
                                                setOpen(false);
                                            }}
                                            className={cn(
                                                "w-full flex items-center gap-3 px-3 py-3 rounded-sm cursor-pointer transition-colors",
                                                "hover:bg-muted/40 active:bg-muted/50",
                                                isCurrent && "bg-muted/30"
                                            )}>
                                            <span className="flex size-9 items-center justify-center bg-muted/40 rounded-sm shrink-0">
                                                <ServiceIcon type={account.type as AccountType} className="size-4" />
                                            </span>
                                            <span className="flex-1 min-w-0 text-left">
                                                <span className="block text-sm font-light truncate">
                                                    {account.name}
                                                </span>
                                                <span className="block text-xs text-muted-foreground truncate">
                                                    {formatAccountType(account.type)}
                                                </span>
                                            </span>
                                            {isCurrent && (
                                                <Check className="size-4 text-primary shrink-0" strokeWidth={1.5} />
                                            )}
                                        </button>
                                    </li>
                                );
                            })}

                            <li>
                                <Link
                                    href="/accounts/add"
                                    onClick={() => setOpen(false)}
                                    className="flex items-center gap-3 px-3 py-3 rounded-sm hover:bg-muted/40 active:bg-muted/50 transition-colors">
                                    <span className="flex size-9 items-center justify-center rounded-sm border border-dashed border-border/60 shrink-0">
                                        <Plus className="size-4" strokeWidth={1.5} />
                                    </span>
                                    <span className="text-sm font-light">Add account</span>
                                </Link>
                            </li>
                        </ul>
                    </div>
                </DrawerContent>
            </Drawer>
        </>
    );
}
