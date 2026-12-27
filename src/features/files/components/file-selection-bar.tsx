"use client";

import { useQueries } from "@tanstack/react-query";
import { SelectionBar } from "@/components/selection-bar";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { useFileLinkActions, useFileMutationActions } from "@/features/files/hooks/use-file-actions";
import { type FileSelection, useSelectionStore } from "@/features/files/stores/selection";
import { collectFileNodes, isFinished, processFileNodes } from "@/features/files/utils/file";
import type { DebridFile } from "@/lib/debrid/types";
import { getTorrentFilesCacheKey } from "@/lib/utils/cache-keys";
import { useSettingsStore } from "@/stores/settings";

interface FileSelectionBarProps {
    files: DebridFile[];
    isAllSelected: boolean;
    onToggleAll: () => void;
}

export function FileSelectionBar({ files, isAllSelected, onToggleAll }: FileSelectionBarProps) {
    const { client, currentAccount } = useAuthGuaranteed();
    const selected = useSelectionStore((state) => state.selected);
    const clearAll = useSelectionStore((state) => state.clearAll);
    const hideTrash = useSettingsStore((state) => state.settings.hideTrash);

    // Scoped to the visible page; the store spans pages
    const wholeFiles = files.filter(({ id }) => selected.get(id) === true);
    const linkTargets = files.flatMap((file): [DebridFile, FileSelection][] => {
        const selection = selected.get(file.id);
        return selection && isFinished(file) ? [[file, selection]] : [];
    });

    // Never asks the service: items are counted once known, and loaded when an action needs them
    const loadedNodes = useQueries({
        queries: linkTargets.map(([file]) => ({
            queryKey: getTorrentFilesCacheKey(currentAccount.id, file.id),
            queryFn: () => client.getTorrentFiles(file.id),
            enabled: false,
        })),
    });
    const linkCount = linkTargets.reduce((count, [file, selection], i) => {
        if (selection !== true) return count + selection.size;
        const fileNodes = file.files ?? loadedNodes[i].data ?? [];
        return count + collectFileNodes(processFileNodes({ fileNodes, hideTrash, smartOrder: false })).length;
    }, 0);

    const { deleteMutation, retryMutation, airlockMutation, supportsAirlock } = useFileMutationActions();
    const { copyMutation, downloadMutation, playlistMutation } = useFileLinkActions(linkTargets);
    const hasLinks = linkTargets.length > 0;

    const canRetry = wholeFiles.length > 0 && wholeFiles.every(({ status }) => status === "failed");
    // Toggle direction follows the selection: unlock only when every eligible file is already airlocked
    const airlockTargets = supportsAirlock ? wholeFiles.filter(isFinished) : [];
    const isUnairlocking = airlockTargets.length > 0 && airlockTargets.every((file) => file.airlocked);

    return (
        <SelectionBar
            summary={[
                { count: linkCount, unit: "link" },
                { count: wholeFiles.length, unit: "file" },
            ]}
            onClear={clearAll}
            isAllSelected={isAllSelected}
            onToggleAll={onToggleAll}
            actions={{
                copy: hasLinks
                    ? { isPending: copyMutation.isPending, onClick: () => copyMutation.mutate() }
                    : undefined,
                download: hasLinks
                    ? { isPending: downloadMutation.isPending, onClick: () => downloadMutation.mutate() }
                    : undefined,
                playlist: hasLinks
                    ? { isPending: playlistMutation.isPending, onClick: () => playlistMutation.mutate() }
                    : undefined,
                retry: canRetry
                    ? {
                          isPending: retryMutation.isPending,
                          onClick: () => retryMutation.mutate(wholeFiles.map((f) => f.id)),
                      }
                    : undefined,
                airlock:
                    airlockTargets.length > 0
                        ? {
                              unlock: isUnairlocking,
                              isPending: airlockMutation.isPending,
                              onClick: () =>
                                  airlockMutation.mutate({
                                      fileIds: airlockTargets.map((f) => f.id),
                                      airlocked: !isUnairlocking,
                                  }),
                          }
                        : undefined,
                delete:
                    wholeFiles.length > 0
                        ? {
                              isPending: deleteMutation.isPending,
                              onClick: () => deleteMutation.mutate(wholeFiles.map((f) => f.id)),
                          }
                        : undefined,
            }}
        />
    );
}
