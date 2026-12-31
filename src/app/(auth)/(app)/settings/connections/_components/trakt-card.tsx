import { useQueryClient } from "@tanstack/react-query";
import { RetryAlert } from "@/components/retry-alert";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SiteLogo } from "@/features/media/components/site-logo";
import { forgetTraktUser, useTraktAccount, useTraktProfile } from "@/features/media/hooks/use-trakt-user";
import { useSaveUserSettings, useUserSettings } from "@/features/settings/hooks/use-user-settings";
import { TRAKT_PROVIDER } from "@/lib/constants";
import { haptic } from "@/lib/haptics";
import { persistOptions } from "@/lib/query-client";
import { isTraktSignedOut } from "@/lib/trakt";
import type { ServerSettings } from "@/types";
import { SettingsRow } from "../../_components/settings-list";
import { ConnectButton } from "./connect-button";
import { DisconnectButton } from "./disconnect-button";
import { ServiceCard } from "./service-card";

const WATCHED_TITLES = { show: "Show", dim: "Dim", hide: "Hide" };

function WatchedTitlesRow() {
    const { data, isLoadingError, refetch } = useUserSettings();
    const { mutate, isPending, variables } = useSaveUserSettings();
    const value = (isPending ? variables : data)?.watched_titles ?? "dim";

    if (isLoadingError) {
        return (
            <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                <RetryAlert title="Couldn’t load your watched titles choice" onRetry={refetch} />
            </div>
        );
    }

    return (
        <SettingsRow
            className="sm:px-5"
            htmlFor="watched-titles"
            label="Watched titles"
            description="How lists show what you’ve finished.">
            <Select
                items={WATCHED_TITLES}
                value={value}
                disabled={!data}
                onValueChange={(choice) => {
                    haptic("tick");
                    mutate({ watched_titles: choice as ServerSettings["watched_titles"] });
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
    );
}

export function TraktCard() {
    const queryClient = useQueryClient();
    const { isKnown, isConnected: isLinked, error } = useTraktAccount();
    const { data: profile, error: profileError, refetch: refetchProfile } = useTraktProfile();
    const needsReconnect = isLinked && isTraktSignedOut(profileError);
    const isConnected = isLinked && !needsReconnect;

    // They may come back as another Trakt user, before the next save of the cache
    const forgetUser = async () => {
        forgetTraktUser(queryClient);
        await persistOptions.persister.removeClient().catch(console.error);
    };

    const getStatus = () => {
        if (isConnected) {
            return profile ? (
                <>
                    <span className="sr-only">Connected as </span>
                    {profile.username}
                </>
            ) : (
                "Connected"
            );
        }
        if (needsReconnect) return "Unavailable";
        if (isKnown) return "Not connected";
        return error ? "Unavailable" : "Checking…";
    };

    const disconnect = {
        provider: TRAKT_PROVIDER,
        name: "Trakt",
        description: "Your watchlist, history and ratings stay on Trakt. DebridUI stops showing them.",
    };

    return (
        <ServiceCard
            logo={<SiteLogo name="trakt" className="size-6" />}
            name="Trakt"
            status={getStatus()}
            isConnected={isConnected}
            action={
                isConnected ? (
                    <DisconnectButton {...disconnect} />
                ) : (
                    <ConnectButton
                        provider={TRAKT_PROVIDER}
                        name="Trakt"
                        isReconnect={needsReconnect}
                        onBeforeLeave={forgetUser}
                    />
                )
            }
            description={
                needsReconnect
                    ? "Trakt did not accept the connection. Try again, or reconnect if that does not help."
                    : "Your watchlist, ratings and history. Playing a title does not mark it as watched."
            }
            notice="DebridUI uses Trakt but is not endorsed or certified by Trakt.">
            {needsReconnect && (
                <div className="flex gap-2 px-4 pb-4 sm:px-5 sm:pb-5">
                    <Button size="sm" variant="secondary" className="max-md:h-11" onClick={() => refetchProfile()}>
                        Try again
                    </Button>
                    <DisconnectButton {...disconnect} className="max-md:h-11" />
                </div>
            )}
            {isLinked && <WatchedTitlesRow />}
        </ServiceCard>
    );
}
