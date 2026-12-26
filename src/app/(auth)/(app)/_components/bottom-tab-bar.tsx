"use client";

import { FolderOpen, HomeIcon, Link2, type LucideIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type MouseEvent, useRef, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuLabel,
    ContextMenuRadioGroup,
    ContextMenuRadioItem,
    ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { ServiceIcon } from "@/features/accounts/components/service-icon";
import { useAuth } from "@/features/auth/components/auth-provider";
import { focusSearchInput } from "@/features/search/lib/search-focus";
import { haptic } from "@/lib/haptics";
import type { AccountType } from "@/lib/schemas";
import { cn, formatAccountType, getInitials } from "@/lib/utils";

interface Tab {
    label: string;
    href: string;
    /** Null shows the user's avatar */
    icon: LucideIcon | null;
    owns?: string[];
}

export const TABS: Tab[] = [
    { label: "Home", href: "/dashboard", icon: HomeIcon },
    { label: "Files", href: "/files", icon: FolderOpen },
    { label: "Search", href: "/search", icon: SearchIcon },
    { label: "Links", href: "/links", icon: Link2 },
    { label: "Settings", href: "/settings", icon: null, owns: ["/accounts", "/addons", "/help"] },
];

export const isTabActive = ({ href, owns = [] }: Tab, pathname: string) =>
    [href, ...owns].some((path) => pathname === path || pathname.startsWith(`${path}/`));

const DOUBLE_TAP_MS = 400;

export function BottomTabBar() {
    const pathname = usePathname();
    const lastSearchTap = useRef(Number.NEGATIVE_INFINITY);

    const activeIndex = TABS.findIndex((tab) => isTabActive(tab, pathname));
    // Pages outside the tabs fade the pill out where it was instead of sliding it away
    const [pillIndex, setPillIndex] = useState(0);
    if (activeIndex >= 0 && activeIndex !== pillIndex) setPillIndex(activeIndex);

    const handleSearchTap = (event: MouseEvent) => {
        // The second tap can land before the page has opened
        const isDoubleTap = event.timeStamp - lastSearchTap.current < DOUBLE_TAP_MS;
        lastSearchTap.current = event.timeStamp;
        if (pathname !== "/search" && !isDoubleTap) return;
        // Opening the page again would drop the current query from its URL
        event.preventDefault();
        focusSearchInput();
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <nav
            aria-label="Primary"
            className="md:hidden fixed inset-x-0 bottom-0 z-50 touch-manipulation bg-card/95 px-2 backdrop-blur-xl supports-backdrop-filter:bg-card/85 pb-safe">
            <ul className="relative grid h-14 grid-cols-5 items-center">
                <li
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 left-0 flex w-1/5 items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
                    style={{ transform: `translateX(${pillIndex * 100}%)` }}>
                    <span
                        className={cn(
                            "h-9 w-14 rounded-full bg-primary transition-[opacity,scale] duration-200",
                            activeIndex < 0 && "scale-75 opacity-0"
                        )}
                    />
                </li>
                {TABS.map((tab, index) => {
                    const active = index === activeIndex;
                    const link = (
                        <Button
                            asChild
                            variant="ghost"
                            className={cn(
                                "relative h-full w-full rounded-full hover:bg-transparent active:scale-90",
                                active && "text-primary-foreground hover:text-primary-foreground"
                            )}>
                            <Link
                                href={tab.href}
                                aria-label={tab.label}
                                aria-current={active ? "page" : undefined}
                                onClick={(event) => {
                                    if (!active) haptic("selection");
                                    if (tab.href === "/search") handleSearchTap(event);
                                }}>
                                {tab.icon ? <tab.icon className="size-5" aria-hidden /> : <AccountBadge />}
                            </Link>
                        </Button>
                    );

                    return (
                        <li key={tab.href} className="h-full">
                            {tab.icon ? link : <AccountMenu>{link}</AccountMenu>}
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}

/** The user's avatar, marked with the debrid service in use */
function AccountBadge() {
    const { session, currentAccount } = useAuth();

    return (
        <span className="relative" aria-hidden>
            <Avatar className="size-6">
                <AvatarImage src={session?.user?.image || ""} alt="" />
                <AvatarFallback className="text-[9px] text-foreground">
                    {getInitials(session?.user?.name || session?.user?.email || "User")}
                </AvatarFallback>
            </Avatar>
            {currentAccount && (
                <span className="absolute -right-1.5 -bottom-1 flex size-4 items-center justify-center rounded-full bg-card">
                    <ServiceIcon type={currentAccount.type as AccountType} className="size-3 object-contain" />
                </span>
            )}
        </span>
    );
}

/** Holding the tab switches debrid account from any page */
function AccountMenu({ children }: { children: React.ReactNode }) {
    const { userAccounts, currentAccount, switchAccount } = useAuth();

    return (
        <ContextMenu onOpenChange={(open) => open && haptic("hold")}>
            <ContextMenuTrigger asChild>
                <div className="h-full">{children}</div>
            </ContextMenuTrigger>
            <ContextMenuContent className="min-w-56" collisionPadding={{ bottom: 72, right: 12 }}>
                <ContextMenuLabel>Debrid account</ContextMenuLabel>
                <ContextMenuRadioGroup value={currentAccount?.id} onValueChange={switchAccount}>
                    {userAccounts.map((account) => (
                        <ContextMenuRadioItem key={account.id} value={account.id} className="min-h-11 gap-3">
                            <ServiceIcon
                                type={account.type as AccountType}
                                className="size-5 object-contain"
                                alt={formatAccountType(account.type)}
                            />
                            <span className="truncate">{account.name}</span>
                        </ContextMenuRadioItem>
                    ))}
                </ContextMenuRadioGroup>
            </ContextMenuContent>
        </ContextMenu>
    );
}
