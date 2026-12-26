"use client";

import { formatDistanceToNow } from "date-fns";
import {
    ChevronRight,
    CircleHelp,
    Contrast,
    Database,
    LogOut,
    type LucideIcon,
    MonitorPlay,
    Puzzle,
    Tags,
    UsersRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { type ReactNode, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ServiceIcon } from "@/features/accounts/components/service-icon";
import { useUserAddons } from "@/features/addons/hooks/use-addons";
import { useAuth } from "@/features/auth/components/auth-provider";
import type { AccountType } from "@/lib/schemas";
import { cn, formatAccountType, getInitials } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings";

// Injected at build time via next.config.ts; falls back to now in dev
const BUILD_DATE = new Date(process.env.NEXT_PUBLIC_BUILD_TIME || Date.now());

// Grouped cards on phones, a plain list beside the page on wider screens
const GROUP = "max-md:overflow-hidden max-md:rounded-xl max-md:bg-card";
const ROW =
    "min-h-13 flex-nowrap gap-3 py-2 max-md:rounded-none max-md:border-0 max-md:border-t max-md:border-border/40 max-md:first:border-t-0 md:min-h-10 md:px-3 [a]:hover:bg-foreground/5 active:bg-foreground/10 aria-[current=page]:bg-card";

export function SettingsMenu() {
    const pathname = usePathname();
    const { theme } = useTheme();
    const { session, userAccounts, currentAccount, switchAccount, logout, isLoggingOut } = useAuth();
    const { data: addons } = useUserAddons();
    const mediaPlayer = useSettingsStore((s) => s.settings.mediaPlayer);
    const players = useSettingsStore((s) => s.getPresets)("mediaPlayer");
    const hasTmdbKey = useSettingsStore((s) => !!s.settings.tmdbApiKey);
    const [confirmLogout, setConfirmLogout] = useState(false);

    const name = session?.user?.name || session?.user?.email || "User";

    return (
        <nav aria-label="Settings" className="space-y-5 md:space-y-4">
            <h1 className="text-2xl font-bold md:px-3 md:text-lg">Settings</h1>

            {/* The sidebar switches accounts on wider screens */}
            <section className="space-y-2 md:hidden">
                <h2 id="debrid-accounts" className="text-sm text-muted-foreground">
                    Debrid account
                </h2>
                <div className={GROUP}>
                    <RadioGroup
                        aria-labelledby="debrid-accounts"
                        value={currentAccount?.id}
                        onValueChange={switchAccount}
                        className="gap-0">
                        {userAccounts.map((account) => (
                            <Item key={account.id} asChild className={cn(ROW, "cursor-pointer")}>
                                <label htmlFor={`account-${account.id}`}>
                                    <ItemMedia className="translate-y-0! self-center! size-5">
                                        <ServiceIcon
                                            type={account.type as AccountType}
                                            className="size-5 object-contain"
                                        />
                                    </ItemMedia>
                                    <ItemContent className="min-w-0 gap-0">
                                        <ItemTitle>{account.name}</ItemTitle>
                                        <ItemDescription>{formatAccountType(account.type)}</ItemDescription>
                                    </ItemContent>
                                    <RadioGroupItem id={`account-${account.id}`} value={account.id} />
                                </label>
                            </Item>
                        ))}
                    </RadioGroup>
                    <MenuLink href="/accounts" icon={UsersRound} label="Manage debrid accounts" />
                </div>
            </section>

            <div className={GROUP}>
                <Item asChild className={cn(ROW, "min-h-16")}>
                    <Link href="/settings/account" aria-current={pathname === "/settings/account" ? "page" : undefined}>
                        <Avatar className="size-9">
                            <AvatarImage src={session?.user?.image || ""} alt="" />
                            <AvatarFallback className="text-xs">{getInitials(name)}</AvatarFallback>
                        </Avatar>
                        <ItemContent className="min-w-0 gap-0">
                            <ItemTitle>{name}</ItemTitle>
                            <ItemDescription>Profile and security</ItemDescription>
                        </ItemContent>
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground md:hidden" />
                    </Link>
                </Item>
            </div>

            <div className={cn(GROUP, "md:space-y-0.5")}>
                <MenuLink
                    href="/settings/playback"
                    icon={MonitorPlay}
                    label="Playback"
                    value={players?.find((player) => player.value === mediaPlayer)?.label}
                    // Playback is what wider screens open first
                    active={pathname === "/settings" || undefined}
                />
                <MenuLink
                    href="/settings/appearance"
                    icon={Contrast}
                    label="Appearance"
                    value={<span className="capitalize">{theme}</span>}
                />
                <MenuLink href="/accounts" icon={UsersRound} label="Debrid accounts" className="max-md:hidden" />
                <MenuLink
                    href="/addons"
                    icon={Puzzle}
                    label="Addons"
                    value={addons?.filter((addon) => addon.enabled).length}
                />
                <MenuLink
                    href="/settings/tmdb"
                    icon={Tags}
                    label="TMDB"
                    value={hasTmdbKey ? "Key added" : "Not set up"}
                />
                <MenuLink href="/settings/data" icon={Database} label="Data and backup" />
            </div>

            <div className={GROUP}>
                <MenuLink href="/help" icon={CircleHelp} label="Help" />
                <Item asChild className={cn(ROW, "cursor-pointer text-destructive hover:bg-destructive/10")}>
                    <button type="button" disabled={isLoggingOut} onClick={() => setConfirmLogout(true)}>
                        <LogOut className="size-5 md:size-4" strokeWidth={1.75} />
                        <span className="font-medium">{isLoggingOut ? "Logging out..." : "Log out"}</span>
                    </button>
                </Item>
            </div>

            <p className="text-xs text-muted-foreground md:px-3" title={BUILD_DATE.toLocaleString()}>
                App updated {formatDistanceToNow(BUILD_DATE, { addSuffix: true })}
            </p>

            <ConfirmDialog
                open={confirmLogout}
                onOpenChange={setConfirmLogout}
                title="Log out"
                description="You will need to sign in again to use DebridUI on this device."
                confirmText="Log out"
                onConfirm={logout}
                variant="destructive"
            />
        </nav>
    );
}

function MenuLink({
    href,
    icon: Icon,
    label,
    value,
    active,
    className,
}: {
    href: string;
    icon: LucideIcon;
    label: string;
    value?: ReactNode;
    active?: boolean;
    className?: string;
}) {
    const isCurrent = usePathname() === href || active;

    return (
        <Item asChild className={cn(ROW, className)}>
            <Link href={href} aria-current={isCurrent ? "page" : undefined}>
                <Icon className="size-5 shrink-0 text-muted-foreground md:size-4" strokeWidth={1.75} />
                <span className="flex-1 font-medium">{label}</span>
                <span className="truncate text-muted-foreground md:hidden">{value}</span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground md:hidden" />
            </Link>
        </Item>
    );
}
