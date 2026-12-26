"use client";

import {
    ArrowCounterClockwiseIcon,
    CopyIcon,
    DownloadSimpleIcon,
    LockIcon,
    LockOpenIcon,
    PlaylistIcon,
    TrashIcon,
} from "@phosphor-icons/react";
import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";
import { SelectionBar, SelectionBarAction } from "@/components/selection-bar";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { canAirlock, useFileLinkActions, useFileMutationActions } from "@/features/files/hooks/use-file-actions";
import { useSelectionStore } from "@/features/files/stores/selection";
import { loadSelectedFileNodes } from "@/features/files/utils/file";
import type { DebridFile } from "@/lib/debrid/types";

interface FileSelectionBarProps {
    files: DebridFile[];
    isAllSelected: boolean;
    onToggleAll: () => void;
}

export function FileSelectionBar({ files, isAllSelected, onToggleAll }: FileSelectionBarProps) {
    const { client, currentAccount } = useAuthGuaranteed();
    const { selectedFileIds, selectedNodesByFile, registeredNodesByFile, clearAll } = useSelectionStore(
        useShallow((state) => ({
            selectedFileIds: state.selectedFileIds,
            selectedNodesByFile: state.selectedNodesByFile,
            registeredNodesByFile: state.registeredNodesByFile,
            clearAll: state.clearAll,
        }))
    );

    // Scoped to the visible page; the store spans pages
    const selectedNodeIdsArray = useMemo(
        () => files.flatMap((file) => Array.from(selectedNodesByFile.get(file.id) ?? [])),
        [files, selectedNodesByFile]
    );

    const fullySelectedFileIds = useMemo(() => {
        return Array.from(selectedFileIds).filter((fileId) => {
            const selectedNodes = selectedNodesByFile.get(fileId);
            const totalNodes = registeredNodesByFile.get(fileId)?.length || 0;
            return totalNodes === 0 || (selectedNodes && selectedNodes.size === totalNodes);
        });
    }, [selectedFileIds, selectedNodesByFile, registeredNodesByFile]);

    // Unfinished files have no links to load
    const readyFiles = files.filter(
        (f) => selectedFileIds.has(f.id) && (f.status === "completed" || f.status === "seeding")
    );
    const hasLinks = selectedNodeIdsArray.length > 0 || readyFiles.length > 0;

    // Select all only marks files, so their links are loaded when an action needs them
    const resolveNodeIds = async () => {
        await loadSelectedFileNodes(readyFiles, client, currentAccount.id);
        const { selectedNodesByFile } = useSelectionStore.getState();
        return files.flatMap((file) => Array.from(selectedNodesByFile.get(file.id) ?? []));
    };

    const { fullySelectedFiles, canRetry } = useMemo(() => {
        const fullySelectedFiles = files.filter((file) => fullySelectedFileIds.includes(file.id));
        const allSelectedAreFailed =
            fullySelectedFiles.length > 0 && fullySelectedFiles.every((file) => file.status === "failed");

        return {
            fullySelectedFiles,
            canRetry: allSelectedAreFailed ? fullySelectedFiles : [],
        };
    }, [files, fullySelectedFileIds]);

    const { deleteMutation, retryMutation, airlockMutation, supportsAirlock } = useFileMutationActions();
    const { copyMutation, downloadMutation, playlistMutation } = useFileLinkActions(resolveNodeIds);

    // Toggle direction follows the selection: unlock only when every eligible file is already airlocked
    const airlockTargets = useMemo(
        () => (supportsAirlock ? fullySelectedFiles.filter(canAirlock) : []),
        [supportsAirlock, fullySelectedFiles]
    );
    const isUnairlocking = airlockTargets.length > 0 && airlockTargets.every((file) => file.airlocked);

    return (
        <SelectionBar
            summary={[
                { count: selectedNodeIdsArray.length, unit: "link" },
                { count: fullySelectedFiles.length, unit: "file" },
            ]}
            onClear={clearAll}
            isAllSelected={isAllSelected}
            onToggleAll={onToggleAll}
            end={
                (canRetry.length > 0 || airlockTargets.length > 0 || fullySelectedFiles.length > 0) && (
                    <>
                        {canRetry.length > 0 && (
                            <SelectionBarAction
                                text="Retry"
                                label="Retry failed"
                                icon={<ArrowCounterClockwiseIcon weight="bold" />}
                                isPending={retryMutation.isPending}
                                onClick={() => retryMutation.mutate(canRetry.map((f) => f.id))}
                            />
                        )}
                        {airlockTargets.length > 0 && (
                            <SelectionBarAction
                                text={isUnairlocking ? "Unlock" : "Airlock"}
                                label={isUnairlocking ? "Remove from Airlock" : "Add to Airlock"}
                                icon={isUnairlocking ? <LockOpenIcon /> : <LockIcon />}
                                isPending={airlockMutation.isPending}
                                onClick={() =>
                                    airlockMutation.mutate({
                                        fileIds: airlockTargets.map((f) => f.id),
                                        airlocked: !isUnairlocking,
                                    })
                                }
                            />
                        )}
                        {fullySelectedFiles.length > 0 && (
                            <SelectionBarAction
                                label="Delete"
                                text="Delete"
                                icon={<TrashIcon />}
                                destructive
                                isPending={deleteMutation.isPending}
                                onClick={() => deleteMutation.mutate(fullySelectedFiles.map((f) => f.id))}
                            />
                        )}
                    </>
                )
            }>
            {hasLinks && (
                <>
                    <SelectionBarAction
                        text="Copy"
                        label="Copy links"
                        icon={<CopyIcon />}
                        isPending={copyMutation.isPending}
                        onClick={() => copyMutation.mutate()}
                    />
                    <SelectionBarAction
                        label="Download"
                        text="Download"
                        icon={<DownloadSimpleIcon weight="bold" />}
                        isPending={downloadMutation.isPending}
                        onClick={() => downloadMutation.mutate()}
                    />
                    <SelectionBarAction
                        text="Playlist"
                        label="Download M3U playlist"
                        icon={<PlaylistIcon />}
                        isPending={playlistMutation.isPending}
                        onClick={() => playlistMutation.mutate()}
                    />
                </>
            )}
        </SelectionBar>
    );
}
