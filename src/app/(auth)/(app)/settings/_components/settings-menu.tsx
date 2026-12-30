"use client";

import {
    CaretRightIcon,
    CircleHalfIcon,
    DatabaseIcon,
    DownloadSimpleIcon,
    HardDrivesIcon,
    KeyboardIcon,
    type Icon as PhosphorIcon,
    PlayIcon,
    PuzzlePieceIcon,
    QuestionIcon,
    SignOutIcon,
    TagIcon,
    TelevisionSimpleIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { type ReactNode, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Item, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { UserAvatar } from "@/components/user-avatar";
import { useUserAddons } from "@/features/addons/hooks/use-addons";
import { useAuth } from "@/features/auth/components/auth-provider";
import { useTraktAccount } from "@/features/media/hooks/use-trakt-user";
import { useUserSettings } from "@/features/settings/hooks/use-user-settings";
import { useIsMobile, useMediaQuery } from "@/hooks/use-mobile";
import { detectPlatform } from "@/lib/media/player";
import { cn, formatAccountType, formatRelativeTime } from "@/lib/utils";
import { installApp, useInstallStore } from "@/stores/install";
import { settingsConfig, useSettingsStore } from "@/stores/settings";
import { useShortcutsDialog } from "@/stores/shortcuts-dialog";
import { Platform } from "@/types";
import { AccountPicker } from "./account-picker";
import { InstallGuide } from "./install-guide";

// Injected at build time via next.config.ts; falls back to now in dev
const BUILD_DATE = new Date(process.env.NEXT_PUBLIC_BUILD_TIME || Date.now());

// Grouped cards on phones, a plain list beside the page on wider screens
const MENU_GROUP =
    "md:space-y-1 max-md:overflow-hidden max-md:rounded-4xl max-md:bg-card max-md:shadow-md max-md:ring-1 max-md:ring-foreground/5";
const MENU_ROW =
    "min-h-13 gap-3 py-2 md:min-h-10 md:rounded-2xl md:border-0 md:px-3 active:bg-fill-strong aria-[current=page]:bg-muted";

export function SettingsMenu() {
    const pathname = usePathname();
    const isMobile = useIsMobile();
    const { theme } = useTheme();
    const { session, currentAccount, logout, isLoggingOut } = useAuth();
    const { data: addons } = useUserAddons();
    const mediaPlayer = useSettingsStore((s) => s.settings.mediaPlayer);
    const players = settingsConfig.mediaPlayer.presets;
    const { data: userSettings } = useUserSettings();
    const trakt = useTraktAccount();
    const showShortcuts = useShortcutsDialog((s) => s.setOpen);
    const canInstall = useCanInstall();
    const [guideOpen, setGuideOpen] = useState(false);
    const [confirmLogout, setConfirmLogout] = useState(false);

    const name = session?.user?.name || session?.user?.email || "User";

    return (
        <nav aria-label="Settings" className="space-y-5 md:space-y-4">
            <h1 className="py-1 text-2xl font-semibold tracking-tight max-md:mb-3 md:px-3 md:py-1.5 md:text-lg">
                Settings
            </h1>

            <div className={MENU_GROUP}>
                <Item
                    variant="row"
                    className={cn(MENU_ROW, "min-h-16")}
                    render={
                        <Link
                            href="/settings/account"
                            aria-current={pathname === "/settings/account" ? "page" : undefined}>
                            <UserAvatar user={session?.user} className="size-9" />
                            <ItemContent className="min-w-0 gap-0">
                                <ItemTitle>{name}</ItemTitle>
                                <ItemDescription>Profile & security</ItemDescription>
                            </ItemContent>
                            <CaretRightIcon weight="bold" className="size-4 shrink-0 text-muted-foreground md:hidden" />
                        </Link>
                    }
                />
            </div>

            <AccountPicker />

            <div className={MENU_GROUP}>
                <MenuLink
                    href="/settings/playback"
                    icon={PlayIcon}
                    label="Playback"
                    value={players?.find((player) => player.value === mediaPlayer)?.label}
                    // Wider screens open Playback here; phones show only this menu
                    active={!isMobile && pathname === "/settings"}
                />
                <MenuLink
                    href="/settings/appearance"
                    icon={CircleHalfIcon}
                    label="Appearance"
                    value={<span className="capitalize">{theme}</span>}
                />
                <MenuLink
                    href="/settings/debrid"
                    icon={HardDrivesIcon}
                    label="Debrid"
                    value={currentAccount && formatAccountType(currentAccount.type)}
                />
                <MenuLink
                    href="/settings/addons"
                    icon={PuzzlePieceIcon}
                    label="Addons"
                    value={addons?.filter((addon) => addon.enabled).length}
                />
                <MenuLink
                    href="/settings/trakt"
                    icon={TelevisionSimpleIcon}
                    label="Trakt"
                    value={
                        trakt.isConnected
                            ? trakt.username
                            : trakt.status && (trakt.status === "expired" ? "Reconnect" : "Not connected")
                    }
                />
                <MenuLink
                    href="/settings/tmdb"
                    icon={TagIcon}
                    label="TMDB"
                    value={userSettings && (userSettings.tmdb_api_key ? "Key added" : "Not set up")}
                />
                <MenuLink href="/settings/data" icon={DatabaseIcon} label="Data & backup" />
            </div>

            <div className={MENU_GROUP}>
                <MenuLink href="/help" icon={QuestionIcon} label="Help" />
                {canInstall && (
                    <Item
                        variant="row"
                        className={cn(MENU_ROW, "hover:bg-muted")}
                        render={
                            <button type="button" onClick={() => setGuideOpen(!installApp())}>
                                <DownloadSimpleIcon className="size-5 text-muted-foreground md:size-4" />
                                <span className="font-medium">Install app</span>
                            </button>
                        }
                    />
                )}
                {/* Tablets may have a keyboard; phones hardly ever do */}
                <Item
                    variant="row"
                    className={cn(MENU_ROW, "hover:bg-muted mobile-touch:hidden")}
                    render={
                        <button type="button" onClick={() => showShortcuts(true)}>
                            <KeyboardIcon className="size-5 text-muted-foreground md:size-4" />
                            <span className="font-medium">Keyboard shortcuts</span>
                        </button>
                    }
                />
                <Item
                    variant="row"
                    className={cn(MENU_ROW, "text-destructive hover:bg-destructive/10")}
                    render={
                        <button type="button" disabled={isLoggingOut} onClick={() => setConfirmLogout(true)}>
                            <SignOutIcon className="size-5 md:size-4" />
                            <span className="font-medium">{isLoggingOut ? "Logging out…" : "Log out"}</span>
                        </button>
                    }
                />
            </div>

            <p className="text-xs text-muted-foreground max-md:text-center md:px-3" title={BUILD_DATE.toLocaleString()}>
                App updated {formatRelativeTime(BUILD_DATE)}
            </p>

            <InstallGuide open={guideOpen} onOpenChange={setGuideOpen} />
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

/** False in the installed app, and in browsers that cannot install it */
function useCanInstall() {
    const inBrowser = useMediaQuery("(display-mode: browser)");
    const hasPrompt = useInstallStore((s) => !!s.prompt);
    // A full-screen window is not `browser`, so the display mode only decides where there is no prompt
    return hasPrompt || (inBrowser && detectPlatform() === Platform.IOS);
}

function MenuLink({
    href,
    icon: Icon,
    label,
    value,
    active,
}: {
    href: string;
    icon: PhosphorIcon;
    label: string;
    value?: ReactNode;
    active?: boolean;
}) {
    const pathname = usePathname();
    const isCurrent = pathname === href || pathname.startsWith(`${href}/`) || active;

    return (
        <Item
            variant="row"
            className={MENU_ROW}
            render={
                <Link href={href} aria-current={isCurrent ? "page" : undefined}>
                    <Icon className="size-5 shrink-0 text-muted-foreground md:size-4" />
                    <span className="flex-1 font-medium">{label}</span>
                    <span className="truncate text-muted-foreground md:hidden">{value}</span>
                    <CaretRightIcon weight="bold" className="size-4 shrink-0 text-muted-foreground md:hidden" />
                </Link>
            }
        />
    );
}
