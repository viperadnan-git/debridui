"use client";

import {
    ArrowClockwiseIcon,
    CopyIcon,
    DownloadSimpleIcon,
    EyeIcon,
    LinkIcon,
    LockIcon,
    LockOpenIcon,
    PlayCircleIcon,
    TrashIcon,
} from "@phosphor-icons/react";
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuSeparator,
    ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { useLinkActions } from "@/features/links/hooks/use-link-actions";
import { useListContextMenu } from "@/hooks/use-list-context-menu";
import type { WebDownload } from "@/lib/debrid/types";

/** One menu for the whole list instead of a menu root per row. Rows need `data-download-id`. */
export function LinkContextMenu({ downloads, children }: { downloads: WebDownload[]; children: React.ReactElement }) {
    const { targetId, onOpenChange, triggerProps } = useListContextMenu("data-download-id");
    const target = downloads.find((d) => d.id === targetId);

    return (
        <ContextMenu onOpenChange={onOpenChange}>
            <ContextMenuTrigger {...triggerProps} render={children} />
            {target && (
                <ContextMenuContent className="w-60">
                    <LinkMenuItems download={target} />
                </ContextMenuContent>
            )}
        </ContextMenu>
    );
}

function LinkMenuItems({ download }: { download: WebDownload }) {
    const { actions, supportsAirlock, canPreview, usesExternalPlayer } = useLinkActions();

    const isReady = download.status === "completed" || download.status === "cached";
    const canAirlock = isReady && supportsAirlock;
    const canRetry = download.status === "failed" && !!download.originalLink;
    const external = usesExternalPlayer(download);

    return (
        <>
            {isReady && (
                <>
                    {canPreview(download) && (
                        <ContextMenuItem onClick={() => actions.preview(download)}>
                            {external ? <PlayCircleIcon /> : <EyeIcon />}
                            {external ? "Play" : "Preview"}
                        </ContextMenuItem>
                    )}
                    <ContextMenuItem onClick={() => actions.download(download)}>
                        <DownloadSimpleIcon weight="bold" />
                        Download
                    </ContextMenuItem>
                    <ContextMenuSeparator />
                    <ContextMenuItem onClick={() => actions.copy(download)}>
                        <CopyIcon />
                        Copy link
                    </ContextMenuItem>
                </>
            )}
            {download.originalLink && (
                <ContextMenuItem onClick={() => actions.copyOriginal(download)}>
                    <LinkIcon weight="bold" />
                    Copy original link
                </ContextMenuItem>
            )}
            {(canAirlock || canRetry) && <ContextMenuSeparator />}
            {canAirlock && (
                <ContextMenuItem onClick={() => actions.airlock(download)}>
                    {download.airlocked ? <LockOpenIcon /> : <LockIcon />}
                    {download.airlocked ? "Remove from Airlock" : "Add to Airlock"}
                </ContextMenuItem>
            )}
            {canRetry && (
                <ContextMenuItem onClick={() => actions.retry(download)}>
                    <ArrowClockwiseIcon weight="bold" />
                    Retry
                </ContextMenuItem>
            )}
            <ContextMenuSeparator />
            <ContextMenuItem variant="destructive" onClick={() => actions.delete(download)}>
                <TrashIcon />
                Remove
            </ContextMenuItem>
        </>
    );
}
