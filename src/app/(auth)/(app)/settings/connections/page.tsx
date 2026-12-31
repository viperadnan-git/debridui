"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { GOOGLE_CLIENT_ID, TRAKT_PROVIDER } from "@/lib/constants";
import { SettingsPage } from "../_components/settings-list";
import { GoogleCard } from "./_components/google-card";
import { TmdbCard } from "./_components/tmdb-card";
import { TraktCard } from "./_components/trakt-card";

const NAMES = { google: "Google", [TRAKT_PROVIDER]: "Trakt" };

/** By the code Better Auth or the provider puts in the address */
const CONNECT_ERRORS: Record<string, (name: string) => string> = {
    access_denied: (name) => `You did not allow access on ${name}. Connect again whenever you like.`,
    account_already_linked_to_different_user: (name) =>
        `This ${name} account is connected to another DebridUI user. Disconnect it there first.`,
};

function ConnectError() {
    const [{ error, provider }] = useQueryStates({
        error: parseAsString,
        provider: parseAsStringLiteral(["google", TRAKT_PROVIDER]),
    });
    if (!error || !provider) return null;
    const name = NAMES[provider];

    return (
        <Alert variant="destructive">
            <WarningCircleIcon weight="fill" />
            <AlertTitle>{name} was not connected</AlertTitle>
            <AlertDescription>
                {CONNECT_ERRORS[error]?.(name) ?? `Something went wrong on the way back from ${name}. Try again.`}
            </AlertDescription>
        </Alert>
    );
}

export default function ConnectionsPage() {
    return (
        <SettingsPage title="Connections" info="Connect Google, Trakt and TMDB to DebridUI.">
            <ConnectError />
            <div className="space-y-5">
                {!!GOOGLE_CLIENT_ID && <GoogleCard />}
                <TraktCard />
                <TmdbCard />
            </div>
        </SettingsPage>
    );
}
