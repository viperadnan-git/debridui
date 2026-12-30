"use client";

import { GlobeIcon } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { differenceInDays, format } from "date-fns";
import Image from "next/image";
import { type ReactNode, useMemo, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/empty-state";
import { SkeletonRepeat, SkeletonText } from "@/components/skeletons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Item, ItemMedia } from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { useToastMutation } from "@/hooks/use-toast-mutation";
import { authClient } from "@/lib/auth-client";
import { parseUserAgent } from "@/lib/media/player";
import { cn, formatRelativeTime, formatSessionIp } from "@/lib/utils";
import { SettingsHeading } from "../../_components/settings-list";

const USER_SESSIONS_KEY = ["user-sessions"];

/** Devices shown before "Show all", so the sections below stay in reach */
const SHOWN = 3;

// Single-colour logos on Iconify, by the system from parseUserAgent
const OS_LOGOS: Record<string, string> = {
    macOS: "simple-icons/apple",
    iOS: "simple-icons/ios",
    Android: "simple-icons/android",
    Windows: "mdi/microsoft-windows",
    "Chrome OS": "simple-icons/googlechrome",
    Linux: "simple-icons/linux",
};

// The details span a narrow row, and sit under the name in a wide one
const SESSION_ROW = "@container grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 gap-y-1.5 py-3";
const SESSION_DETAILS = "space-y-1 text-xs leading-5 @max-lg:col-span-full @lg:col-start-2";

/** One colour and no browser logo, so a long list stays calm; the title names both */
function DeviceLogo({ os }: { os: string }) {
    const logo = OS_LOGOS[os];
    return (
        <div className="flex size-10 items-center justify-center rounded-xl bg-fill">
            {logo ? (
                <Image
                    src={`https://api.iconify.design/${logo}.svg`}
                    alt=""
                    width={20}
                    height={20}
                    className="size-5 opacity-70 dark:invert"
                    unoptimized
                />
            ) : (
                <GlobeIcon className="size-5 opacity-70" />
            )}
        </div>
    );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
    return (
        <li className="min-w-0 rounded-lg bg-fill px-2 py-0.5 wrap-anywhere">
            <span className="text-muted-foreground">{label}</span> {children}
        </li>
    );
}

export function SessionsSection({ currentToken }: { currentToken?: string }) {
    const queryClient = useQueryClient();
    const [showAll, setShowAll] = useState(false);

    const {
        data: sessions = [],
        isPending,
        error: sessionsError,
    } = useQuery({
        // Changing the password replaces this session, so the list is fetched again with it
        queryKey: [...USER_SESSIONS_KEY, currentToken],
        enabled: !!currentToken,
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
                    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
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

    const revokeAllMutation = useToastMutation(
        async () => {
            const { error } = await authClient.revokeOtherSessions();
            if (error) throw new Error(error.message || "Failed to revoke sessions");
        },
        { success: "Other devices signed out", error: "Failed to sign out devices" },
        { onSuccess: () => queryClient.invalidateQueries({ queryKey: USER_SESSIONS_KEY }) }
    );

    return (
        <section className="space-y-3">
            <SettingsHeading
                title="Signed-in devices"
                count={sessions.length}
                action={
                    sessions.length > 1 && (
                        <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => revokeAllMutation.mutate()}
                            disabled={revokeAllMutation.isPending}>
                            {revokeAllMutation.isPending ? "Signing out…" : "Sign out others"}
                        </Button>
                    )
                }
            />
            {isPending && (
                <SkeletonRepeat count={2}>
                    <Card className="py-0">
                        <Item variant="row" className={SESSION_ROW}>
                            <Skeleton className="size-10 rounded-xl" />
                            <div>
                                <SkeletonText className="w-36 leading-5" />
                                <SkeletonText className="w-24 text-xs leading-5" />
                            </div>
                            <div className={SESSION_DETAILS}>
                                <SkeletonText />
                                {/* The facts wrap in a narrow row */}
                                <div className="space-y-1.5">
                                    <Skeleton className="h-6 w-2/5 @lg:hidden" />
                                    <Skeleton className="h-6 w-2/3" />
                                </div>
                            </div>
                        </Item>
                    </Card>
                </SkeletonRepeat>
            )}
            {sessionsError && <EmptyState title="Could not load your devices" description={sessionsError.message} />}
            {(showAll ? sortedSessions : sortedSessions.slice(0, SHOWN)).map((sessionItem) => {
                const { os, summary } = parseUserAgent(sessionItem.userAgent);
                const isCurrent = sessionItem.token === currentToken;
                const signedIn = new Date(sessionItem.createdAt);
                const updatedAt = new Date(sessionItem.updatedAt);
                // Moves at most once every 7 days (session.updateAge in lib/auth.ts), so nothing finer is known
                const usedThisWeek = differenceInDays(new Date(), updatedAt) < 7;
                const ip = formatSessionIp(sessionItem.ipAddress);
                const signedInAt = format(signedIn, "PPpp");

                return (
                    <Card
                        key={sessionItem.id}
                        className="py-0 [contain-intrinsic-size:auto_9.25rem] [content-visibility:auto] sm:[contain-intrinsic-size:auto_7.375rem]">
                        <Item variant="row" className={SESSION_ROW}>
                            <ItemMedia>
                                <DeviceLogo os={os} />
                            </ItemMedia>
                            <div className="min-w-0">
                                <div className="leading-5 font-medium">{summary}</div>
                                <p
                                    className={cn(
                                        "text-xs leading-5",
                                        isCurrent ? "text-emerald-800 dark:text-emerald-400" : "text-muted-foreground"
                                    )}>
                                    Active{" "}
                                    {isCurrent ? "now" : usedThisWeek ? "this week" : formatRelativeTime(updatedAt)}
                                </p>
                            </div>
                            {isCurrent ? (
                                <Badge variant="outline" className="@lg:row-span-2">
                                    This device
                                </Badge>
                            ) : (
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    // 32px to look at, 44px to tap
                                    className="relative after:absolute after:inset-x-0 after:-inset-y-1.5 @lg:row-span-2"
                                    aria-label={`Sign out ${summary}, signed in ${signedInAt}`}
                                    onClick={() => revokeMutation.mutate(sessionItem.token)}
                                    disabled={revokeMutation.isPending}>
                                    Sign out
                                </Button>
                            )}
                            <div className={SESSION_DETAILS}>
                                {/* One line until opened, so touch can read all of it too */}
                                <details className="group text-muted-foreground">
                                    <summary className="focus-ring list-none truncate rounded-sm wrap-anywhere group-open:whitespace-normal [&::-webkit-details-marker]:hidden">
                                        {sessionItem.userAgent || "Unknown user agent"}
                                    </summary>
                                </details>
                                <ul className="flex flex-wrap gap-1.5 tabular-nums">
                                    {ip && <Fact label="IP">{ip}</Fact>}
                                    <Fact label="Expires">{format(new Date(sessionItem.expiresAt), "PP")}</Fact>
                                    <Fact label="Signed in">{signedInAt}</Fact>
                                </ul>
                            </div>
                        </Item>
                    </Card>
                );
            })}
            {sortedSessions.length > SHOWN && (
                <Button
                    variant="secondary"
                    size="lg"
                    className="w-full"
                    aria-expanded={showAll}
                    onClick={() => setShowAll(!showAll)}>
                    {showAll ? "Show fewer" : `Show all ${sortedSessions.length}`}
                </Button>
            )}
            {sortedSessions.length > 1 && (
                <p className="text-xs leading-relaxed text-pretty text-muted-foreground">
                    The IP is from when the device signed in. Activity updates about once a week, and each update moves
                    the expiry date. A device you sign out may keep access for up to an hour.
                </p>
            )}
        </section>
    );
}
