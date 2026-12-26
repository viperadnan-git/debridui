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
    const { actions, supportsAirlock, canPreview, usesExternalPlayer } = useLinkActions();
    const target = downloads.find((d) => d.id === targetId);

    const isReady = target?.status === "completed" || target?.status === "cached";
    const external = target ? usesExternalPlayer(target) : false;

    return (
        <ContextMenu onOpenChange={onOpenChange}>
            <ContextMenuTrigger {...triggerProps} render={children} />
            {target && (
                <ContextMenuContent className="w-60">
                    {isReady && (
                        <>
                            {canPreview(target) && (
                                <ContextMenuItem onClick={() => actions.preview(target)}>
                                    {external ? <PlayCircleIcon /> : <EyeIcon />}
                                    {external ? "Play" : "Preview"}
                                </ContextMenuItem>
                            )}
                            <ContextMenuItem onClick={() => actions.download(target)}>
                                <DownloadSimpleIcon weight="bold" />
                                Download
                            </ContextMenuItem>
                            <ContextMenuSeparator />
                            <ContextMenuItem onClick={() => actions.copy(target)}>
                                <CopyIcon />
                                Copy link
                            </ContextMenuItem>
                        </>
                    )}
                    {target.originalLink && (
                        <ContextMenuItem onClick={() => actions.copyOriginal(target)}>
                            <LinkIcon weight="bold" />
                            Copy original link
                        </ContextMenuItem>
                    )}
                    {((isReady && supportsAirlock) || (target.status === "failed" && target.originalLink)) && (
                        <ContextMenuSeparator />
                    )}
                    {isReady && supportsAirlock && (
                        <ContextMenuItem onClick={() => actions.airlock(target)}>
                            {target.airlocked ? <LockOpenIcon /> : <LockIcon />}
                            {target.airlocked ? "Remove from Airlock" : "Add to Airlock"}
                        </ContextMenuItem>
                    )}
                    {target.status === "failed" && target.originalLink && (
                        <ContextMenuItem onClick={() => actions.retry(target)}>
                            <ArrowClockwiseIcon weight="bold" />
                            Retry
                        </ContextMenuItem>
                    )}
                    <ContextMenuSeparator />
                    <ContextMenuItem variant="destructive" onClick={() => actions.delete(target)}>
                        <TrashIcon />
                        Remove
                    </ContextMenuItem>
                </ContextMenuContent>
            )}
        </ContextMenu>
    );
}
