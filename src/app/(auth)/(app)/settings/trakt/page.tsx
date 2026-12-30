"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { toast } from "sonner";
import { RetryAlert } from "@/components/retry-alert";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { disconnectTrakt } from "@/features/media/actions/trakt-account";
import { SiteLogo } from "@/features/media/components/site-logo";
import { forgetTraktUser, TRAKT_CONNECTION_KEY, useTraktAccount } from "@/features/media/hooks/use-trakt-user";
import { useSaveUserSettings, useUserSettings } from "@/features/settings/hooks/use-user-settings";
import { authClient } from "@/lib/auth-client";
import { TRAKT_PROVIDER } from "@/lib/constants";
import { haptic } from "@/lib/haptics";
import { persistOptions } from "@/lib/query-client";
import { getErrorMessage } from "@/lib/utils/error-handling";
import { askToConfirm } from "@/stores/confirm";
import type { ServerSettings } from "@/types";
import { SettingsPage, SettingsRow, SettingsSection } from "../_components/settings-list";

const PAGE = "/settings/trakt";

/** By the code Better Auth or Trakt puts in the address */
const CONNECT_ERRORS: Record<string, string> = {
    access_denied: "You did not allow access on Trakt. Connect again whenever you like.",
    account_already_linked_to_different_user:
        "This Trakt account is connected to another DebridUI user. Disconnect it there first.",
};

function ConnectButton({ label }: { label: string }) {
    const queryClient = useQueryClient();
    const { mutate, isPending, isSuccess } = useMutation({
        mutationFn: async () => {
            // They may come back as another Trakt user, before the next save of the cache
            forgetTraktUser(queryClient);
            await persistOptions.persister.removeClient();
            const { error } = await authClient.linkSocial({
                provider: TRAKT_PROVIDER,
                callbackURL: PAGE,
                errorCallbackURL: PAGE,
            });
            if (error) throw new Error(error.message);
        },
        onError: (error) => toast.error("Could not open Trakt", { description: getErrorMessage(error) }),
    });
    // After success it stays disabled while the browser moves to Trakt
    const isBusy = isPending || isSuccess;

    return (
        <Button size="sm" className="max-md:h-11" disabled={isBusy} onClick={() => mutate()}>
            {isBusy ? "Opening Trakt…" : label}
        </Button>
    );
}

function DisconnectButton() {
    const queryClient = useQueryClient();
    const { mutate, isPending } = useMutation({
        mutationFn: disconnectTrakt,
        onSuccess: (result) => {
            if (result.status === "only-sign-in") {
                toast.error("Trakt is your only way to sign in", {
                    description: "Set a password under Profile & security first, then disconnect it.",
                });
                return;
            }
            queryClient.setQueryData(TRAKT_CONNECTION_KEY, { status: "disconnected" });
            forgetTraktUser(queryClient);
            toast.success("Trakt disconnected", {
                description: result.revoked
                    ? undefined
                    : "Trakt may still list DebridUI under Connected apps. Remove it there.",
            });
        },
        onError: (error) => toast.error("Could not disconnect Trakt", { description: getErrorMessage(error) }),
    });

    const handleClick = async () => {
        const confirmed = await askToConfirm({
            title: "Disconnect Trakt?",
            description: "Your watchlist, history and ratings stay on Trakt. DebridUI stops showing them.",
            confirmText: "Disconnect",
            variant: "destructive",
        });
        if (confirmed) mutate();
    };

    return (
        <Button size="sm" variant="secondary" className="max-md:h-11" disabled={isPending} onClick={handleClick}>
            {isPending ? "Disconnecting…" : "Disconnect"}
        </Button>
    );
}

const WATCHED_TITLES = { show: "Show", dim: "Dim", hide: "Hide" };

function WatchedTitlesSection() {
    const { data, isLoadingError, refetch } = useUserSettings();
    const { mutate, isPending, variables } = useSaveUserSettings();
    const value = (isPending ? variables : data)?.watched_titles ?? "dim";

    if (isLoadingError) return <RetryAlert title="Couldn’t load your settings" onRetry={refetch} />;

    return (
        <SettingsSection title="Lists">
            <SettingsRow
                htmlFor="watched-titles"
                label="Watched titles"
                description="How lists show what you’ve finished. Charts such as trending and Top 10 never hide it. Syncs across devices.">
                <Select
                    items={WATCHED_TITLES}
                    value={value}
                    disabled={!data}
                    onValueChange={(choice) => {
                        haptic("tick");
                        mutate(
                            { watched_titles: choice as ServerSettings["watched_titles"] },
                            {
                                onError: (error) =>
                                    toast.error("Could not save your choice", { description: getErrorMessage(error) }),
                            }
                        );
                    }}>
                    <SelectTrigger id="watched-titles">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="end" alignItemWithTrigger={false}>
                        {Object.entries(WATCHED_TITLES).map(([choice, label]) => (
                            <SelectItem key={choice} value={choice}>
                                {label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </SettingsRow>
        </SettingsSection>
    );
}

export default function TraktPage() {
    const { status, isConnected, username, isError, refetch } = useTraktAccount();
    const [error] = useQueryState("error");
    const isExpired = status === "expired";
    // Connecting again may also be what fixes a check that fails
    const needsReconnect = isExpired || isError;

    return (
        <SettingsPage title="Trakt" info="Keep your watchlist, watched episodes and ratings on Trakt.">
            <div className="space-y-3">
                {error && !isConnected && (
                    <Alert variant="destructive">
                        <WarningCircleIcon weight="fill" />
                        <AlertTitle>Trakt was not connected</AlertTitle>
                        <AlertDescription>
                            {CONNECT_ERRORS[error] ?? "Something went wrong on the way back from Trakt. Try again."}
                        </AlertDescription>
                    </Alert>
                )}
                {isError && <RetryAlert title="Couldn’t load your Trakt connection" onRetry={refetch} />}
                <SettingsSection
                    title="Your account"
                    description="Adds your watchlist, next episodes and recommendations to Home, and lets you save, rate and mark films and series. Playing something does not mark it as watched.">
                    <SettingsRow
                        label={isConnected ? (username ?? "Trakt") : isExpired ? "Connection expired" : "Trakt"}
                        description={
                            isConnected
                                ? "Connected"
                                : isExpired
                                  ? "Trakt no longer accepts it. Reconnect to see your titles again"
                                  : isError
                                    ? "Reconnect if trying again does not help"
                                    : "Not connected"
                        }>
                        {(isConnected || needsReconnect) && <DisconnectButton />}
                        {(needsReconnect || status === "disconnected") && (
                            <ConnectButton label={needsReconnect ? "Reconnect" : "Connect"} />
                        )}
                        {!status && !isConnected && !isError && <Skeleton className="h-8 w-20 rounded-full" />}
                    </SettingsRow>
                </SettingsSection>
                {(isConnected || needsReconnect) && <WatchedTitlesSection />}
                <p className="text-xs leading-relaxed text-pretty text-muted-foreground">
                    <SiteLogo name="trakt" className="mr-2 inline size-4" />
                    DebridUI uses Trakt but is not endorsed or certified by Trakt.
                </p>
            </div>
        </SettingsPage>
    );
}
