"use client";

import { del } from "idb-keyval";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { useClearPlaybackHistory } from "@/features/media/hooks/use-playback-history";
import { useClearSearchHistory } from "@/features/search/hooks/use-search-history";
import { useBackup } from "@/features/settings/hooks/use-backup";
import { haptic } from "@/lib/haptics";
import { queryClient } from "@/lib/query-client";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings";
import { SettingsPage, SettingsRow, SettingsSection } from "../_components/settings-list";

async function clearCache(key?: string[]) {
    const toastId = toast.loading("Clearing cache…");
    try {
        if (key) {
            queryClient.removeQueries({ queryKey: key });
        } else {
            // First, so a save still waiting has nothing left to write
            queryClient.clear();
            await del("DEBRIDUI_CACHE");
        }
        toast.success("Cache cleared", { id: toastId });
    } catch (error) {
        toast.error("Failed to clear cache", { id: toastId });
        console.error("Error clearing cache:", error);
    }
}

export default function DataPage() {
    const { currentAccount } = useAuthGuaranteed();
    const { exportBackup, isExporting, dropzone, dialog } = useBackup();
    const { mutate: clearPlayback } = useClearPlaybackHistory();
    const { mutate: clearSearch } = useClearSearchHistory();
    const [confirming, setConfirming] = useState<"playback" | "search" | null>(null);
    const set = useSettingsStore((s) => s.set);
    const linkMaxAge = useSettingsStore((s) => s.settings.downloadLinkMaxAge);
    const linkMaxAgePresets = useSettingsStore((s) => s.getPresets)("downloadLinkMaxAge") ?? [];

    return (
        <SettingsPage title="Data & backup" info="Back up your setup, or clear what DebridUI has saved.">
            <SettingsSection title="Backup">
                <SettingsRow label="Export a backup" description="Your preferences, addons and debrids in one file">
                    <Button size="sm" variant="secondary" onClick={exportBackup} disabled={isExporting}>
                        {isExporting && <Spinner />}
                        Export
                    </Button>
                </SettingsRow>
                <div {...dropzone.getRootProps()} className={cn(dropzone.isDragActive && "bg-fill-strong")}>
                    <input {...dropzone.getInputProps()} />
                    <SettingsRow
                        label="Restore from a backup"
                        description={
                            dropzone.isDragActive ? (
                                "Drop to load this backup"
                            ) : (
                                <>
                                    Pick a backup file
                                    <span className="pointer-coarse:hidden">, or drop it here</span>
                                </>
                            )
                        }>
                        <Button size="sm" variant="secondary" onClick={dropzone.open}>
                            Choose file
                        </Button>
                    </SettingsRow>
                </div>
            </SettingsSection>

            <SettingsSection title="History">
                <SettingsRow label="Watch history" description="Everything in Continue watching">
                    <Button size="sm" variant="destructive" onClick={() => setConfirming("playback")}>
                        Clear
                    </Button>
                </SettingsRow>
                <SettingsRow label="Search history" description="Your recent searches">
                    <Button size="sm" variant="destructive" onClick={() => setConfirming("search")}>
                        Clear
                    </Button>
                </SettingsRow>
            </SettingsSection>

            <SettingsSection
                title="Cache"
                description="Saved on this device to make pages open faster. Clearing it deletes nothing from your debrids.">
                <SettingsRow
                    htmlFor="download-link-max-age"
                    label="Keep download links for"
                    description="After this, a new link is requested">
                    <Select
                        items={linkMaxAgePresets.map(({ value, label }) => ({ value: String(value), label }))}
                        value={String(linkMaxAge)}
                        onValueChange={(value) => {
                            haptic("tick");
                            set("downloadLinkMaxAge", Number(value));
                        }}>
                        <SelectTrigger id="download-link-max-age">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                {linkMaxAgePresets.map((preset) => (
                                    <SelectItem key={preset.value} value={String(preset.value)}>
                                        {preset.label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </SettingsRow>
                <SettingsRow label="Download links" description="For the debrid in use">
                    <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => clearCache([currentAccount.id, "getDownloadLink"])}>
                        Clear
                    </Button>
                </SettingsRow>
                <SettingsRow label="Everything" description="Pages load fresh the next time you open them">
                    <Button size="sm" variant="secondary" onClick={() => clearCache()}>
                        Clear
                    </Button>
                </SettingsRow>
            </SettingsSection>

            {dialog}

            <ConfirmDialog
                open={confirming === "playback"}
                onOpenChange={() => setConfirming(null)}
                title="Clear watch history?"
                description="This removes every title from Continue watching. It can't be undone."
                confirmText="Clear"
                variant="destructive"
                onConfirm={() => clearPlayback()}
            />
            <ConfirmDialog
                open={confirming === "search"}
                onOpenChange={() => setConfirming(null)}
                title="Clear search history?"
                description="This removes all your recent searches. It can't be undone."
                confirmText="Clear"
                variant="destructive"
                onConfirm={() => clearSearch({})}
            />
        </SettingsPage>
    );
}
