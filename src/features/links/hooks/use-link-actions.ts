"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useLinks } from "@/features/links/components/links-provider";
import { usePreviewStore } from "@/features/preview/stores/preview";
import { canPreviewFile } from "@/features/preview/utils/previewable";
import type { WebDownload } from "@/lib/debrid/types";
import { openInPlayer } from "@/lib/media/player";
import { MediaPlayer } from "@/lib/schemas";
import { copyLinksToClipboard, copyToClipboard, downloadLinks, getFileType, plural } from "@/lib/utils";
import { askToConfirm } from "@/stores/confirm";
import { useSettingsStore } from "@/stores/settings";
import { FileType } from "@/types";

export type LinkAction = "preview" | "copy" | "copyOriginal" | "download" | "airlock" | "retry" | "delete";

export const confirmRemove = (downloads: WebDownload[]) =>
    askToConfirm({
        title: `Remove ${plural(downloads.length, "download")}?`,
        description: downloads.length === 1 ? `“${downloads[0].name}” can’t be restored.` : "This can’t be undone.",
        confirmText: "Remove",
        variant: "destructive",
    });

/** Shared by row buttons and the list context menu. Actions toast their own errors and never throw. */
export function useLinkActions() {
    const { getDownloadLink, deleteDownload, retryDownload, setAirlocked, refreshList } = useLinks();
    const openSinglePreview = usePreviewStore((s) => s.openSinglePreview);
    const mediaPlayer = useSettingsStore((s) => s.settings.mediaPlayer);

    const guard = async (fn: () => Promise<unknown>, fallback: string) => {
        try {
            await fn();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : fallback);
        }
    };

    const usesExternalPlayer = (d: WebDownload) =>
        getFileType(d.name) === FileType.VIDEO && mediaPlayer !== MediaPlayer.BROWSER;

    const actions: Record<LinkAction, (d: WebDownload) => Promise<void>> = {
        preview: (d) =>
            guard(async () => {
                const url = await getDownloadLink(d);
                if (usesExternalPlayer(d)) openInPlayer({ url, fileName: d.name, player: mediaPlayer });
                else openSinglePreview({ url, title: d.name, fileType: getFileType(d.name) });
            }, "Failed to get link"),
        copy: (d) =>
            guard(async () => copyLinksToClipboard([{ link: await getDownloadLink(d) }]), "Failed to get link"),
        copyOriginal: (d) => copyToClipboard(d.originalLink, { success: "Original link copied" }),
        download: (d) =>
            guard(async () => downloadLinks([{ link: await getDownloadLink(d), name: d.name }]), "Failed to get link"),
        airlock: (d) =>
            guard(async () => {
                await setAirlocked?.({ id: d.id, airlocked: !d.airlocked });
                await refreshList();
                toast.success(d.airlocked ? "Removed from Airlock" : "Added to Airlock");
            }, "Failed to update Airlock"),
        retry: (d) =>
            guard(async () => {
                await retryDownload(d).finally(refreshList);
                toast.success("Retrying");
            }, "Failed to retry"),
        delete: (d) =>
            guard(async () => {
                if (!(await confirmRemove([d]))) return;
                await deleteDownload(d.id);
                await refreshList();
                toast.success("Removed");
            }, "Failed to remove"),
    };

    return {
        actions,
        supportsAirlock: setAirlocked !== null,
        canPreview: (d: WebDownload) => canPreviewFile(getFileType(d.name)),
        usesExternalPlayer,
    };
}

/** Runs the actions of one download and says which is in progress */
export function useRunLinkAction(download: WebDownload) {
    const { actions } = useLinkActions();
    const [busy, setBusy] = useState<LinkAction | null>(null);

    const run = (action: LinkAction) => async () => {
        setBusy(action);
        await actions[action](download);
        setBusy(null);
    };

    return { busy, run };
}
