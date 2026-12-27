"use client";

import {
    ArrowClockwiseIcon,
    CopyIcon,
    DownloadSimpleIcon,
    LockIcon,
    LockOpenIcon,
    PlaylistIcon,
    TrashIcon,
} from "@phosphor-icons/react";
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuSeparator,
    ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { useFileLinkActions, useFileMutationActions } from "@/features/files/hooks/use-file-actions";
import { isFinished } from "@/features/files/utils/file";
import { useListContextMenu } from "@/hooks/use-list-context-menu";
import type { DebridFile } from "@/lib/debrid/types";

/** One menu for the whole list instead of a menu root + six mutations per row. Rows need `data-file-id`. */
export function FileContextMenu({ files, children }: { files: DebridFile[]; children: React.ReactElement }) {
    const { targetId, onOpenChange, triggerProps } = useListContextMenu("data-file-id");
    const file = files.find((f) => f.id === targetId);
    const { copyMutation, downloadMutation, playlistMutation } = useFileLinkActions(file ? [[file, true]] : [], {
        fileName: file?.name,
    });
    const { deleteMutation, retryMutation, airlockMutation, supportsAirlock } = useFileMutationActions();

    return (
        <ContextMenu onOpenChange={onOpenChange}>
            <ContextMenuTrigger {...triggerProps} render={children} />
            {file && (
                <ContextMenuContent className="w-60">
                    {isFinished(file) && (
                        <>
                            <ContextMenuItem onClick={() => downloadMutation.mutate()}>
                                <DownloadSimpleIcon weight="bold" />
                                Download
                            </ContextMenuItem>
                            <ContextMenuItem onClick={() => copyMutation.mutate()}>
                                <CopyIcon />
                                Copy links
                            </ContextMenuItem>
                            <ContextMenuItem onClick={() => playlistMutation.mutate()}>
                                <PlaylistIcon />
                                Download playlist
                            </ContextMenuItem>
                            <ContextMenuSeparator />
                        </>
                    )}
                    {file.status === "failed" && (
                        <ContextMenuItem onClick={() => retryMutation.mutate([file.id])}>
                            <ArrowClockwiseIcon weight="bold" />
                            Retry
                        </ContextMenuItem>
                    )}
                    {supportsAirlock && isFinished(file) && (
                        <ContextMenuItem
                            onClick={() => airlockMutation.mutate({ fileIds: [file.id], airlocked: !file.airlocked })}>
                            {file.airlocked ? <LockOpenIcon /> : <LockIcon />}
                            {file.airlocked ? "Remove from Airlock" : "Add to Airlock"}
                        </ContextMenuItem>
                    )}
                    {(file.status === "failed" || (supportsAirlock && isFinished(file))) && <ContextMenuSeparator />}
                    <ContextMenuItem variant="destructive" onClick={() => deleteMutation.mutate([file.id])}>
                        <TrashIcon />
                        Delete
                    </ContextMenuItem>
                </ContextMenuContent>
            )}
        </ContextMenu>
    );
}
