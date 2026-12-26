"use client";

import { DesktopIcon, DeviceMobileIcon, DeviceTabletIcon } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { useMemo } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { parseUserAgent } from "@/lib/media/player";
import { SettingsRow, SettingsSection } from "../../_components/settings-list";

const USER_SESSIONS_KEY = ["user-sessions"];

// Sessions Section
export function SessionsSection({ currentToken }: { currentToken?: string }) {
    const queryClient = useQueryClient();

    const {
        data: sessions = [],
        isLoading,
        error: sessionsError,
    } = useQuery({
        queryKey: USER_SESSIONS_KEY,
        queryFn: async () => {
            const response = await authClient.listSessions();
            if (response.error) throw new Error(response.error.message || "Failed to fetch sessions");
            return response.data || [];
        },
        staleTime: 1 * 60 * 1000,
    });

    const sortedSessions = useMemo(
        () =>
            [...sessions].sort(
                (a, b) =>
                    Number(b.token === currentToken) - Number(a.token === currentToken) ||
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            ),
        [sessions, currentToken]
    );

    const revokeMutation = useMutation({
        mutationFn: async (token: string) => {
            const { error } = await authClient.revokeSession({ token });
            if (error) throw new Error(error.message || "Failed to revoke session");
        },
        onSuccess: () => {
            toast.success("Device signed out", {
                description: "It may keep access for up to an hour",
            });
            queryClient.invalidateQueries({ queryKey: USER_SESSIONS_KEY });
        },
        onError: (error: Error) => toast.error(`Failed to sign out device: ${error.message}`),
    });

    const revokeAllMutation = useMutation({
        mutationFn: async () => {
            const { error } = await authClient.revokeOtherSessions();
            if (error) throw new Error(error.message || "Failed to revoke sessions");
        },
        onSuccess: () => {
            toast.success("Other devices signed out");
            queryClient.invalidateQueries({ queryKey: USER_SESSIONS_KEY });
        },
        onError: (error: Error) => toast.error(`Failed to sign out devices: ${error.message}`),
    });

    return (
        <SettingsSection
            title="Signed-in devices"
            action={
                sessions.length > 1 && (
                    <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => revokeAllMutation.mutate()}
                        disabled={revokeAllMutation.isPending}>
                        {revokeAllMutation.isPending ? "Signing out..." : "Sign out others"}
                    </Button>
                )
            }>
            {isLoading &&
                [1, 2].map((i) => (
                    <SettingsRow
                        key={i}
                        media={<Skeleton className="size-5" />}
                        label={
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-36" />
                                <Skeleton className="h-3 w-48" />
                            </div>
                        }
                    />
                ))}
            {sessionsError && <SettingsRow label="Could not load your devices" description={sessionsError.message} />}
            {sortedSessions.map((sessionItem) => {
                const { device, summary } = parseUserAgent(sessionItem.userAgent);
                const DeviceIcon =
                    device === "Phone" ? DeviceMobileIcon : device === "Tablet" ? DeviceTabletIcon : DesktopIcon;
                const isCurrent = sessionItem.token === currentToken;
                const signedIn = new Date(sessionItem.createdAt);

                return (
                    <SettingsRow
                        key={sessionItem.id}
                        media={<DeviceIcon className="size-5 text-muted-foreground" />}
                        label={summary}
                        description={
                            <>
                                <span title={signedIn.toLocaleString()}>
                                    Signed in {formatDistanceToNow(signedIn, { addSuffix: true })}
                                </span>
                                {sessionItem.ipAddress && ` from ${sessionItem.ipAddress}`}
                            </>
                        }>
                        {isCurrent ? (
                            <span className="text-xs font-medium">This device</span>
                        ) : (
                            <Button
                                size="sm"
                                onClick={() => revokeMutation.mutate(sessionItem.token)}
                                disabled={revokeMutation.isPending}>
                                Sign out
                            </Button>
                        )}
                    </SettingsRow>
                );
            })}
        </SettingsSection>
    );
}
