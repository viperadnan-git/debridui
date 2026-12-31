import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { RetryAlert } from "@/components/retry-alert";
import { buttonVariants } from "@/components/ui/button-variants";
import { PasswordInput } from "@/components/ui/password-input";
import { SiteLogo } from "@/features/media/components/site-logo";
import { useSaveUserSettings, useUserSettings } from "@/features/settings/hooks/use-user-settings";
import { ServiceCard } from "./service-card";

export function TmdbCard() {
    const { data: userSettings, isLoadingError, refetch } = useUserSettings();
    const [draft, setDraft] = useState<string>();
    const { mutate: saveSettings } = useSaveUserSettings();
    const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

    const handleChange = (value: string) => {
        setDraft(value);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => saveSettings({ tmdb_api_key: value }), 500);
    };

    const hasKey = !!userSettings?.tmdb_api_key;
    const getStatus = () => {
        if (userSettings) return hasKey ? "Added" : "No key yet";
        return isLoadingError ? "Unavailable" : "Checking…";
    };

    return (
        <ServiceCard
            logo={<SiteLogo name="tmdb" className="size-6" />}
            name="TMDB"
            status={getStatus()}
            isConnected={hasKey}
            action={
                <a
                    href="https://www.themoviedb.org/settings/api"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: "secondary", size: "sm" })}>
                    Get a key
                    <ArrowSquareOutIcon weight="bold" />
                </a>
            }
            description="Episode groups and richer series details, mostly for anime. The key is free."
            // The exact words of https://www.themoviedb.org/api-terms-of-use
            notice="This product uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.">
            <div className="space-y-2 px-4 pb-4 sm:px-5 sm:pb-5">
                {isLoadingError && <RetryAlert title="Couldn’t load your key" onRetry={refetch} />}
                <PasswordInput
                    aria-label="TMDB API key"
                    name="tmdb-api-key"
                    placeholder="Paste your API key…"
                    spellCheck={false}
                    autoComplete="off"
                    value={draft ?? userSettings?.tmdb_api_key ?? ""}
                    onChange={(e) => handleChange(e.target.value)}
                />
            </div>
        </ServiceCard>
    );
}
