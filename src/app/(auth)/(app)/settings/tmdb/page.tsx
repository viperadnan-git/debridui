"use client";

import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { RetryAlert } from "@/components/retry-alert";
import { buttonVariants } from "@/components/ui/button-variants";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { SiteLogo } from "@/features/media/components/site-logo";
import { useSaveUserSettings, useUserSettings } from "@/features/settings/hooks/use-user-settings";
import { SettingsPage, SettingsSection } from "../_components/settings-list";

export default function TmdbPage() {
    const { data: userSettings, isLoadingError, refetch } = useUserSettings();
    // Undefined until something is typed
    const [draft, setDraft] = useState<string>();
    const { mutate: saveSettings, status } = useSaveUserSettings();
    const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

    const handleChange = (value: string) => {
        setDraft(value);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => saveSettings({ tmdb_api_key: value }), 500);
    };

    return (
        <SettingsPage title="TMDB" info="Use The Movie Database for extra series details.">
            <div className="space-y-3">
                {isLoadingError && <RetryAlert title="Couldn’t load your key" onRetry={refetch} />}
                <SettingsSection
                    title="API key"
                    description="Adds episode groups and richer series details, which helps most with anime. The key is free.">
                    <div className="space-y-3 p-4">
                        <Label htmlFor="tmdb-api-key" className="sr-only">
                            TMDB API key
                        </Label>
                        <PasswordInput
                            id="tmdb-api-key"
                            placeholder="Paste your TMDB API key"
                            autoComplete="off"
                            value={draft ?? userSettings?.tmdb_api_key ?? ""}
                            onChange={(e) => handleChange(e.target.value)}
                        />
                        <div className="flex items-center justify-between gap-4">
                            <a
                                href="https://www.themoviedb.org/settings/api"
                                target="_blank"
                                rel="noopener noreferrer"
                                className={buttonVariants({ variant: "outline", size: "sm" })}>
                                Get a key
                                <ArrowSquareOutIcon weight="bold" />
                            </a>
                            <p aria-live="polite" className="text-right text-xs text-muted-foreground">
                                {status === "pending" && "Saving…"}
                                {status === "success" && "Saved"}
                                {status === "error" && (
                                    <span className="text-destructive">
                                        Not saved. Check your connection and try again.
                                    </span>
                                )}
                            </p>
                        </div>
                    </div>
                </SettingsSection>
                <p className="text-xs leading-relaxed text-pretty text-muted-foreground">
                    <SiteLogo name="tmdb" className="mr-2 inline size-4" />
                    This product uses the TMDB API but is not endorsed or certified by TMDB.
                </p>
            </div>
        </SettingsPage>
    );
}
