"use client";

import { GearSixIcon, PlusIcon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ShortcutKeys } from "@/components/shortcut-keys";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
} from "@/components/ui/sidebar";
import { PremiumMark } from "@/features/accounts/components/premium-mark";
import { ServiceIcon } from "@/features/accounts/components/service-icon";
import { useAuth } from "@/features/auth/components/auth-provider";
import { haptic } from "@/lib/haptics";
import type { AccountType } from "@/lib/schemas";
import { cn, formatAccountType, getInitials } from "@/lib/utils";
import { isTabActive, TABS } from "./tabs";

const RAIL_ITEM = "size-12 justify-center rounded-full p-0 text-muted-foreground data-active:text-foreground";

/** Icon rail from tablet up; phones use `BottomTabBar` */
export function AppSidebar() {
    const pathname = usePathname();
    const { session } = useAuth();
    const settings = TABS.find((tab) => !tab.icon)!;

    return (
        // Always collapsed, which is what makes the buttons show their names as tooltips
        <SidebarProvider open={false} className="contents">
            <Sidebar
                collapsible="none"
                role="navigation"
                aria-label="Main"
                className="fixed inset-y-0 left-0 z-40 box-content h-auto w-12 border-r border-hairline px-3 py-4 max-md:hidden">
                <SidebarHeader className="p-0 pb-5">
                    <SidebarMenu>
                        <RailLink href="/dashboard" label="DebridUI">
                            <Image src="/icon.svg" alt="" width={30} height={30} priority />
                        </RailLink>
                    </SidebarMenu>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarMenu className="gap-1.5">
                        {TABS.map((tab) => {
                            const active = isTabActive(tab, pathname);
                            return (
                                tab.icon && (
                                    <RailLink
                                        key={tab.href}
                                        href={tab.href}
                                        label={tab.label}
                                        shortcut={tab.key}
                                        active={active}>
                                        <tab.icon weight={active ? tab.solid : "regular"} aria-hidden />
                                    </RailLink>
                                )
                            );
                        })}
                    </SidebarMenu>
                </SidebarContent>
                <SidebarFooter className="p-0">
                    <SidebarMenu className="gap-1.5">
                        <AccountMenu />
                        <RailLink
                            href={settings.href}
                            label={settings.label}
                            shortcut={settings.key}
                            active={isTabActive(settings, pathname)}>
                            <Avatar>
                                <AvatarImage src={session?.user?.image || ""} alt="" />
                                <AvatarFallback className="text-xs text-foreground">
                                    {getInitials(session?.user?.name || session?.user?.email || "User")}
                                </AvatarFallback>
                            </Avatar>
                        </RailLink>
                    </SidebarMenu>
                </SidebarFooter>
            </Sidebar>
        </SidebarProvider>
    );
}

function RailLink({
    href,
    label,
    shortcut,
    active,
    children,
}: {
    href: string;
    label: string;
    /** Key that opens it after G */
    shortcut?: string;
    active?: boolean;
    children: ReactNode;
}) {
    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                tooltip={{
                    children: (
                        <>
                            {label}
                            {shortcut && <ShortcutKeys keys={["G", shortcut]} />}
                        </>
                    ),
                }}
                isActive={active}
                className={cn(RAIL_ITEM, "[&_svg]:size-6")}
                render={
                    <Link href={href} aria-label={label} aria-current={active ? "page" : undefined}>
                        {children}
                    </Link>
                }
            />
        </SidebarMenuItem>
    );
}

/** Switches debrid account from any page */
function AccountMenu() {
    const { userAccounts, currentAccount, switchAccount } = useAuth();
    if (!currentAccount) return null;

    const label = `${formatAccountType(currentAccount.type)}, switch debrid`;

    return (
        <SidebarMenuItem>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <SidebarMenuButton
                            tooltip={label}
                            aria-label={label}
                            className={cn(RAIL_ITEM, "[&_svg]:size-7")}>
                            <ServiceIcon type={currentAccount.type as AccountType} />
                        </SidebarMenuButton>
                    }
                />
                <DropdownMenuContent side="right" align="end" sideOffset={8} className="min-w-56">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Debrid</DropdownMenuLabel>
                        <DropdownMenuRadioGroup
                            value={currentAccount.id}
                            onValueChange={(id) => {
                                if (id !== currentAccount.id) haptic("tick");
                                switchAccount(id);
                            }}>
                            {userAccounts.map((account) => (
                                <DropdownMenuRadioItem
                                    closeOnClick
                                    key={account.id}
                                    value={account.id}
                                    className="gap-3">
                                    <ServiceIcon type={account.type as AccountType} className="size-5" />
                                    <span className="grid min-w-0">
                                        <span className="flex items-center gap-1.5">
                                            <span className="truncate">{formatAccountType(account.type)}</span>
                                            <PremiumMark account={account} />
                                        </span>
                                        <span className="truncate text-xs text-muted-foreground">{account.name}</span>
                                    </span>
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        render={
                            <Link href="/settings/debrid/add">
                                <PlusIcon weight="bold" />
                                Add debrid
                            </Link>
                        }
                    />
                    <DropdownMenuItem
                        render={
                            <Link href="/settings/debrid">
                                <GearSixIcon />
                                Manage debrids
                            </Link>
                        }
                    />
                </DropdownMenuContent>
            </DropdownMenu>
        </SidebarMenuItem>
    );
}
