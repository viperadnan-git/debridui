"use client";

import { Plus, Settings2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ServiceIcon } from "@/features/accounts/components/service-icon";
import { useAuth } from "@/features/auth/components/auth-provider";
import type { AccountType } from "@/lib/schemas";
import { cn, formatAccountType, getInitials } from "@/lib/utils";
import { isTabActive, TABS } from "./bottom-tab-bar";

const RAIL_ITEM =
    "flex size-12 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-card hover:text-foreground focus-ring aria-expanded:bg-card aria-[current=page]:bg-secondary aria-[current=page]:text-brand-text";

/** Icon rail from tablet up; phones use `BottomTabBar` */
export function AppSidebar() {
    const pathname = usePathname();
    const { session } = useAuth();

    return (
        <nav
            aria-label="Main"
            className="fixed inset-y-0 left-0 z-40 hidden w-18 flex-col items-center gap-1.5 border-r border-border/50 bg-background py-4 md:flex">
            <RailTooltip label="DebridUI">
                <Link href="/dashboard" aria-label="DebridUI" className={cn(RAIL_ITEM, "mb-3.5")}>
                    <Image src="/icon.svg" alt="" width={30} height={30} priority />
                </Link>
            </RailTooltip>
            {TABS.map((tab) => (
                <RailTooltip key={tab.href} label={tab.label}>
                    <Link
                        href={tab.href}
                        aria-label={tab.label}
                        aria-current={isTabActive(tab, pathname) ? "page" : undefined}
                        className={cn(RAIL_ITEM, !tab.icon && "order-last")}>
                        {tab.icon ? (
                            <tab.icon className="size-5.5" aria-hidden />
                        ) : (
                            <Avatar>
                                <AvatarImage src={session?.user?.image || ""} alt="" />
                                <AvatarFallback className="text-xs text-foreground">
                                    {getInitials(session?.user?.name || session?.user?.email || "User")}
                                </AvatarFallback>
                            </Avatar>
                        )}
                    </Link>
                </RailTooltip>
            ))}
            <AccountMenu />
        </nav>
    );
}

function RailTooltip({ label, children }: { label: string; children: ReactElement }) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
            <TooltipContent side="right" sideOffset={8}>
                {label}
            </TooltipContent>
        </Tooltip>
    );
}

/** Switches debrid account from any page */
function AccountMenu() {
    const { userAccounts, currentAccount, switchAccount } = useAuth();
    if (!currentAccount) return null;

    const label = `${formatAccountType(currentAccount.type)}, switch account`;

    return (
        <DropdownMenu>
            <RailTooltip label={label}>
                <DropdownMenuTrigger aria-label={label} className={cn(RAIL_ITEM, "mt-auto")}>
                    <ServiceIcon type={currentAccount.type as AccountType} className="size-7 object-contain" />
                </DropdownMenuTrigger>
            </RailTooltip>
            <DropdownMenuContent side="right" align="end" sideOffset={8} className="min-w-56">
                <DropdownMenuLabel>Debrid accounts</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={currentAccount.id} onValueChange={switchAccount}>
                    {userAccounts.map((account) => (
                        <DropdownMenuRadioItem key={account.id} value={account.id} className="gap-3">
                            <ServiceIcon type={account.type as AccountType} className="size-5 object-contain" />
                            <span className="grid min-w-0">
                                <span className="truncate">{formatAccountType(account.type)}</span>
                                <span className="truncate text-xs text-muted-foreground">{account.name}</span>
                            </span>
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href="/accounts/add">
                        <Plus />
                        Add account
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="/accounts">
                        <Settings2 />
                        Manage accounts
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
