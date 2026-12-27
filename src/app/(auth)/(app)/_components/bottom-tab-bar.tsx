"use client";

import { FolderIcon, HouseIcon, LinkIcon, MagnifyingGlassIcon, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type MouseEvent, type TouchEvent, useRef, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuGroup,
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
    icon: PhosphorIcon | null;
    /** Weight when active; line drawings have no solid version worth showing */
    solid?: "fill" | "bold";
    owns?: string[];
}

export const TABS: Tab[] = [
    { label: "Home", href: "/dashboard", icon: HouseIcon, solid: "fill" },
    { label: "Files", href: "/files", icon: FolderIcon, solid: "fill" },
    { label: "Search", href: "/search", icon: MagnifyingGlassIcon, solid: "bold" },
    { label: "Links", href: "/links", icon: LinkIcon, solid: "bold" },
    { label: "Settings", href: "/settings", icon: null, owns: ["/help"] },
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
            className="md:hidden fixed inset-x-0 bottom-0 z-40 touch-manipulation border-t bg-card/95 px-2 backdrop-blur-xl supports-backdrop-filter:bg-card/85 pb-safe">
            <ul className="relative grid h-14 grid-cols-5 items-center">
                <li
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 left-0 flex w-1/5 items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
                    style={{ transform: `translateX(${pillIndex * 100}%)` }}>
                    <span
                        className={cn(
                            "h-9 w-14 rounded-full bg-foreground/15 transition-[opacity,scale] duration-200",
                            activeIndex < 0 && "scale-75 opacity-0"
                        )}
                    />
                </li>
                {TABS.map((tab, index) => {
                    const active = index === activeIndex;
                    const link = (
                        <Link
                            href={tab.href}
                            aria-label={tab.label}
                            aria-current={active ? "page" : undefined}
                            onClick={tab.href === "/search" ? handleSearchTap : undefined}
                            className={cn(
                                buttonVariants({ variant: "ghost" }),
                                "relative h-full w-full rounded-full hover:bg-transparent active:scale-90",
                                active ? "text-foreground" : "text-muted-foreground"
                            )}>
                            {tab.icon ? (
                                <tab.icon weight={active ? tab.solid : "regular"} className="size-6" aria-hidden />
                            ) : (
                                <AccountBadge />
                            )}
                        </Link>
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
            {/* The notch keeps the icon clear of the avatar on any background */}
            <Avatar
                className={cn(
                    "size-6",
                    currentAccount && "mask-[radial-gradient(circle_at_25px_23px,transparent_8.5px,black_9px)]"
                )}>
                <AvatarImage src={session?.user?.image || ""} alt="" />
                <AvatarFallback className="text-[11px] text-foreground">
                    {getInitials(session?.user?.name || session?.user?.email || "User")}
                </AvatarFallback>
            </Avatar>
            {currentAccount && (
                <ServiceIcon
                    type={currentAccount.type as AccountType}
                    className="absolute -right-2 -bottom-1.5 size-3.5"
                />
            )}
        </span>
    );
}

/** Holding the tab switches debrid account from any page: slide to one and let go, or let go and tap */
function AccountMenu({ children }: { children: React.ReactNode }) {
    const { userAccounts, currentAccount, switchAccount } = useAuth();
    const isOpen = useRef(false);
    const tab = useRef<HTMLDivElement>(null);
    const itemUnderFinger = useRef<HTMLElement | null>(null);

    // Touch events stay with the tab they started on, so the menu never sees the finger arrive
    const trackFinger = (event: TouchEvent) => {
        if (!isOpen.current) return;
        const { clientX, clientY } = event.touches[0];
        const item = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>("[role=menuitemradio]") ?? null;
        if (item === itemUnderFinger.current) return;
        // Focus is what highlights an item; the menu itself takes it when the finger leaves
        (item ?? itemUnderFinger.current?.closest<HTMLElement>("[role=menu]"))?.focus({ preventScroll: true });
        itemUnderFinger.current = item;
        if (item) haptic("tick");
    };

    const chooseItem = (event: TouchEvent) => {
        if (!isOpen.current) return;
        // Lifting the finger after a hold would still click: closing the menu and opening the page
        event.preventDefault();
        // `click()` counts as the keyboard, and focus given back to a tab would then draw its ring
        itemUnderFinger.current?.dispatchEvent(
            new PointerEvent("click", { bubbles: true, cancelable: true, detail: 1, pointerType: "touch" })
        );
        itemUnderFinger.current = null;
    };

    return (
        <ContextMenu
            onOpenChange={(open) => {
                // Android opens it twice, from the hold timer and from its own contextmenu event
                if (open && !isOpen.current) haptic("hold");
                isOpen.current = open;
            }}>
            <ContextMenuTrigger
                ref={tab}
                onTouchMove={trackFinger}
                onTouchEnd={chooseItem}
                onTouchCancel={() => {
                    itemUnderFinger.current = null;
                }}
                // Scrolling or dragging the link would take the touch away
                onDragStart={(event) => event.preventDefault()}
                className="touch-none"
                render={<div className="h-full">{children}</div>}
            />
            {/* Tied to the tab, not the finger, and never shifted up: Base UI measures the screen as if the
                browser's address bar were showing, so once it hides the menu would float far above the tab */}
            <ContextMenuContent
                anchor={tab}
                side="top"
                align="end"
                alignOffset={0}
                sideOffset={16}
                collisionPadding={12}
                collisionAvoidance={{ side: "flip" }}
                className="max-w-(--available-width) min-w-56">
                <ContextMenuGroup>
                    <ContextMenuLabel>Debrid</ContextMenuLabel>
                    <ContextMenuRadioGroup
                        value={currentAccount?.id}
                        onValueChange={(id, { event }) => {
                            // Sliding already ticked on the way to the item; its click is made by chooseItem
                            if (event.isTrusted && id !== currentAccount?.id) haptic("tick");
                            switchAccount(id);
                        }}>
                        {userAccounts.map((account) => (
                            <ContextMenuRadioItem closeOnClick key={account.id} value={account.id} className="gap-3">
                                <ServiceIcon
                                    type={account.type as AccountType}
                                    className="size-5"
                                    alt={formatAccountType(account.type)}
                                />
                                <span className="truncate">{account.name}</span>
                            </ContextMenuRadioItem>
                        ))}
                    </ContextMenuRadioGroup>
                </ContextMenuGroup>
            </ContextMenuContent>
        </ContextMenu>
    );
}
