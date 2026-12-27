"use client";

import { useState } from "react";
import { toast } from "sonner";
import { SelectionBar } from "@/components/selection-bar";
import { confirmRemove } from "@/features/links/hooks/use-link-actions";
import { canRetry, isReady } from "@/features/links/utils/link";
import type { WebDownload } from "@/lib/debrid/types";
import { copyLinksToClipboard, downloadLinks, plural } from "@/lib/utils";
import { getErrorMessage, toastFailures } from "@/lib/utils/error-handling";
import { useLinks } from "./links-provider";

interface LinkSelectionBarProps {
    selectedDownloads: WebDownload[];
    onClearSelection: () => void;
    onDeselect: (ids: string[]) => void;
    isAllSelected: boolean;
    onToggleAll: () => void;
}

export function LinkSelectionBar({
    selectedDownloads,
    onClearSelection,
    onDeselect,
    isAllSelected,
    onToggleAll,
}: LinkSelectionBarProps) {
    const { deleteDownload, getDownloadLink, retryDownload, setAirlocked, refreshList } = useLinks();
    const [loading, setLoading] = useState<"copy" | "download" | "retry" | "airlock" | "delete" | null>(null);

    const readyDownloads = selectedDownloads.filter(isReady);
    const retryDownloads = selectedDownloads.filter(canRetry);
    // Airlock needs a cached item; direction follows the selection, unlocking only when all are airlocked
    const airlockTargets = setAirlocked ? readyDownloads : [];
    const isUnairlocking = airlockTargets.length > 0 && airlockTargets.every((d) => d.airlocked);

    // Failed lookups are skipped so one bad item doesn't block the rest
    const resolveLinks = async () => {
        const links: { link: string; name: string; size: number }[] = [];
        for (const d of readyDownloads) {
            try {
                links.push({ link: await getDownloadLink(d), name: d.name, size: d.size ?? 0 });
            } catch {}
        }
        if (links.length === 0) toast.error("Failed to get any links");
        return links;
    };

    const withLoading = (action: NonNullable<typeof loading>, fn: () => Promise<void>) => async () => {
        setLoading(action);
        try {
            await fn();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Action failed");
        }
        setLoading(null);
    };

    const handleCopy = withLoading("copy", async () => {
        const links = await resolveLinks();
        if (links.length === 0) return;
        await copyLinksToClipboard(links);
    });

    const handleDownload = withLoading("download", async () => {
        const links = await resolveLinks();
        if (links.length === 0) return;
        downloadLinks(links);
        toast.success(`Started ${plural(links.length, "download")}`);
    });

    // Sequential: each retry re-adds the link, which providers may rate-limit
    const handleRetry = withLoading("retry", async () => {
        const retried: string[] = [];
        const failures: string[] = [];
        for (const d of retryDownloads) {
            try {
                await retryDownload(d);
                retried.push(d.id);
            } catch (error) {
                failures.push(getErrorMessage(error));
            }
        }
        await refreshList();
        toastFailures("Couldn’t retry", "download", failures);
        onDeselect(retried);
        if (retried.length > 0) toast.success(`Retrying ${plural(retried.length, "download")}`);
    });

    const handleAirlock = withLoading("airlock", async () => {
        const failures: string[] = [];
        for (const d of airlockTargets) {
            try {
                await setAirlocked?.({ id: d.id, airlocked: !isUnairlocking });
            } catch (error) {
                failures.push(getErrorMessage(error));
            }
        }
        await refreshList();
        toastFailures("Couldn’t update Airlock for", "download", failures);
        const updated = airlockTargets.length - failures.length;
        if (updated === 0) return;
        toast.success(
            `${isUnairlocking ? "Removed" : "Added"} ${plural(updated, "download")} ${isUnairlocking ? "from" : "to"} Airlock`
        );
    });

    const handleDelete = withLoading("delete", async () => {
        const deleted: string[] = [];
        const failures: string[] = [];
        for (const d of selectedDownloads) {
            try {
                await deleteDownload(d.id);
                deleted.push(d.id);
            } catch (error) {
                failures.push(getErrorMessage(error));
            }
        }
        await refreshList();
        toastFailures("Couldn’t remove", "download", failures);
        onDeselect(deleted);
        if (deleted.length > 0) toast.success(`Removed ${plural(deleted.length, "download")}`);
    });

    // One action at a time
    const action = (name: NonNullable<typeof loading>, onClick: () => void) => ({
        onClick,
        isPending: loading === name,
        disabled: loading !== null,
    });

    return (
        <SelectionBar
            summary={[{ count: selectedDownloads.length, unit: "download" }]}
            onClear={onClearSelection}
            isAllSelected={isAllSelected}
            onToggleAll={onToggleAll}
            actions={{
                copy: readyDownloads.length > 0 ? action("copy", handleCopy) : undefined,
                download: readyDownloads.length > 0 ? action("download", handleDownload) : undefined,
                retry: retryDownloads.length > 0 ? action("retry", handleRetry) : undefined,
                airlock:
                    airlockTargets.length > 0
                        ? { ...action("airlock", handleAirlock), unlock: isUnairlocking }
                        : undefined,
                delete: {
                    ...action("delete", async () => (await confirmRemove(selectedDownloads)) && handleDelete()),
                    text: "Remove",
                },
            }}
        />
    );
}
