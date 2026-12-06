"use client";

import {
    ChevronRight,
    HelpCircle,
    LogOut,
    type LucideIcon,
    Monitor,
    Moon,
    Puzzle,
    SettingsIcon,
    Sun,
    UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAuth } from "@/features/auth/components/auth-provider";
import { cn, getInitials } from "@/lib/utils";

type Item = { label: string; href: string; icon: LucideIcon; description: string };

const ITEMS: Item[] = [
    { label: "Settings", href: "/settings", icon: SettingsIcon, description: "App preferences" },
    { label: "Addons", href: "/addons", icon: Puzzle, description: "Browse & install addons" },
    { label: "Accounts", href: "/accounts", icon: UsersIcon, description: "Manage debrid accounts" },
    { label: "Help", href: "/help", icon: HelpCircle, description: "Guides & FAQ" },
];

const THEMES = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
];

export function MoreSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
    const { theme, resolvedTheme, setTheme } = useTheme();
    const { session, logout, isLoggingOut } = useAuth();
    const [confirmLogout, setConfirmLogout] = useState(false);

    const close = () => onOpenChange(false);
    const name = session?.user?.name || session?.user?.email || "User";
    const email = session?.user?.email;

    return (
        <>
            <Drawer open={open} onOpenChange={onOpenChange}>
                <DrawerContent>
                    <DrawerHeader className="sr-only">
                        <DrawerTitle>Settings</DrawerTitle>
                        <DrawerDescription>Account, navigation and preferences</DrawerDescription>
                    </DrawerHeader>

                    <div className="overflow-y-auto px-2 pt-2 pb-[max(env(safe-area-inset-bottom),1rem)]">
                        {/* Who's signed in — standard first row of an account sheet */}
                        <Link
                            href="/settings/account"
                            onClick={close}
                            className="flex items-center gap-4 px-3 py-3 rounded-sm hover:bg-muted/40 active:bg-muted/50 transition-colors">
                            <Avatar className="size-11 shrink-0 rounded-sm border border-border/50">
                                <AvatarImage src={session?.user?.image || ""} alt={name} />
                                <AvatarFallback className="text-sm">{getInitials(name)}</AvatarFallback>
                            </Avatar>
                            <span className="flex-1 min-w-0">
                                <span className="block text-base font-light truncate">{name}</span>
                                <span className="block text-xs text-muted-foreground truncate">
                                    {email ?? "Manage account"}
                                </span>
                            </span>
                            <ChevronRight className="size-4 text-muted-foreground shrink-0" />
                        </Link>

                        <div className="my-2 mx-3 h-px bg-border/50" />

                        <ul>
                            {ITEMS.map((item) => (
                                <MoreRow key={item.href} item={item} onNavigate={close} />
                            ))}
                        </ul>

                        <div className="my-2 mx-3 h-px bg-border/50" />

                        <ul>
                            <li className="flex items-center gap-4 px-3 py-3">
                                <span className="flex size-9 items-center justify-center bg-muted/40 rounded-sm shrink-0">
                                    {resolvedTheme === "dark" ? (
                                        <Moon className="size-4" strokeWidth={1.5} />
                                    ) : (
                                        <Sun className="size-4" strokeWidth={1.5} />
                                    )}
                                </span>
                                <span className="flex-1 min-w-0">
                                    <span className="block text-sm font-light">Appearance</span>
                                    <span className="block text-xs text-muted-foreground">
                                        {THEMES.find((t) => t.value === theme)?.label ?? "System"} theme
                                    </span>
                                </span>
                                <ToggleGroup
                                    type="single"
                                    variant="outline"
                                    size="sm"
                                    value={theme}
                                    onValueChange={(v) => v && setTheme(v)}
                                    aria-label="Theme">
                                    {THEMES.map(({ value, label, icon: Icon }) => (
                                        <ToggleGroupItem key={value} value={value} aria-label={label} className="px-3">
                                            <Icon className="size-4" strokeWidth={1.5} />
                                        </ToggleGroupItem>
                                    ))}
                                </ToggleGroup>
                            </li>

                            <li>
                                <button
                                    type="button"
                                    disabled={isLoggingOut}
                                    onClick={() => {
                                        close();
                                        setConfirmLogout(true);
                                    }}
                                    className={cn(
                                        "w-full flex items-center gap-4 px-3 py-3 rounded-sm cursor-pointer transition-colors",
                                        "hover:bg-destructive/10 active:bg-destructive/15 text-destructive disabled:cursor-not-allowed disabled:opacity-60"
                                    )}>
                                    <span className="flex size-9 items-center justify-center bg-destructive/10 rounded-sm shrink-0">
                                        <LogOut className="size-4" strokeWidth={1.5} />
                                    </span>
                                    <span className="flex-1 text-left text-sm font-light">
                                        {isLoggingOut ? "Logging out..." : "Log out"}
                                    </span>
                                </button>
                            </li>
                        </ul>
                    </div>
                </DrawerContent>
            </Drawer>

            <ConfirmDialog
                open={confirmLogout}
                onOpenChange={setConfirmLogout}
                title="Log out"
                description="Are you sure you want to log out? You will need to sign in again to access your account."
                confirmText="Log out"
                cancelText="Cancel"
                onConfirm={() => {
                    setConfirmLogout(false);
                    logout();
                }}
                variant="destructive"
            />
        </>
    );
}

function MoreRow({ item, onNavigate }: { item: Item; onNavigate: () => void }) {
    const Icon = item.icon;
    return (
        <li>
            <Link
                href={item.href}
                onClick={onNavigate}
                className="flex items-center gap-4 px-3 py-3 rounded-sm hover:bg-muted/40 active:bg-muted/50 transition-colors">
                <span className="flex size-9 items-center justify-center bg-muted/40 rounded-sm shrink-0">
                    <Icon className="size-4" strokeWidth={1.5} />
                </span>
                <span className="flex-1 min-w-0">
                    <span className="block text-sm font-light truncate">{item.label}</span>
                    <span className="block text-xs text-muted-foreground truncate">{item.description}</span>
                </span>
                <ChevronRight className="size-4 text-muted-foreground shrink-0" />
            </Link>
        </li>
    );
}
