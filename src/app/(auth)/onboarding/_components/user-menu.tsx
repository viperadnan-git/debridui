"use client";

import { SignOutIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/user-avatar";
import { useLogout } from "@/hooks/use-logout";
import { authClient } from "@/lib/auth-client";

/**
 * Logs out of onboarding, which has no sidebar.
 */
export function UserMenu() {
    const { data: session } = authClient.useSession();
    const { logout, isLoggingOut } = useLogout();
    const [confirming, setConfirming] = useState(false);

    if (!session?.user) return null;

    const { name, email } = session.user;
    const label = name || email || "User";

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            variant="ghost"
                            size="icon-lg"
                            aria-label="Account"
                            className="relative rounded-full after:absolute after:-inset-0.5">
                            <UserAvatar user={session.user} className="size-7 rounded-full border border-hairline" />
                        </Button>
                    }
                />
                <DropdownMenuContent align="end" sideOffset={8} className="min-w-56">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel className="p-0">
                            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                <UserAvatar user={session.user} className="size-8 rounded-md border border-hairline" />
                                <div className="grid flex-1 leading-tight">
                                    <span className="truncate">{label}</span>
                                    {email && <span className="truncate text-xs text-muted-foreground">{email}</span>}
                                </div>
                            </div>
                        </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setConfirming(true)} disabled={isLoggingOut} variant="destructive">
                        <SignOutIcon />
                        {isLoggingOut ? "Logging out…" : "Log out"}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <ConfirmDialog
                open={confirming}
                onOpenChange={setConfirming}
                title="Log out"
                description="Are you sure you want to log out? You will need to sign in again to access your account."
                confirmText="Log out"
                onConfirm={logout}
                variant="destructive"
            />
        </>
    );
}
