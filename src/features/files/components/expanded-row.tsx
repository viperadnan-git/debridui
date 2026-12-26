"use client";

import { useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { useEffect, useMemo } from "react";
import { Spinner } from "@/components/ui/spinner";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { useSelectionStore } from "@/features/files/stores/selection";
import { collectNodeIds, processFileNodes } from "@/features/files/utils/file";
import type { DebridFile, DebridNode } from "@/lib/debrid/types";
import { debridRetry } from "@/lib/query-client";
import { useSettingsStore } from "@/stores/settings";

// Dynamic import for FileTree to reduce initial bundle size (~403 lines)
const FileTree = dynamic(() => import("./file-tree").then((m) => ({ default: m.FileTree })), {
    loading: () => (
        <div className="flex items-center justify-center py-4 px-3">
            <Spinner className="text-muted-foreground" />
        </div>
    ),
    ssr: false,
});

interface ExpandedRowProps {
    file: DebridFile;
}

export function ExpandedRow({ file }: ExpandedRowProps) {
    const { client, currentAccount } = useAuthGuaranteed();
    const hideTrash = useSettingsStore((s) => s.settings.hideTrash);
    const smartOrder = useSettingsStore((s) => s.settings.smartOrder);
    const registerFileNodes = useSelectionStore((state) => state.registerFileNodes);

    // Use files from DebridFile if available, otherwise fetch them
    const {
        data: fetchedNodes,
        isLoading,
        error,
    } = useQuery<DebridNode[]>({
        queryKey: [currentAccount.id, "getTorrentFiles", file.id],
        queryFn: () => client.getTorrentFiles(file.id),
        retry: debridRetry(),
        // Must match canExpand in FileListRow, or an expandable row can have no way to load files
        enabled: (file.status === "completed" || file.status === "seeding") && !file.files,
    });

    // Use files from DebridFile or fetched nodes
    const nodes = file.files || fetchedNodes;

    const processedNodes = useMemo(() => {
        if (!nodes) return [];
        return processFileNodes({ fileNodes: nodes, hideTrash, smartOrder });
    }, [nodes, hideTrash, smartOrder]);

    const nodeIds = useMemo(() => {
        if (!processedNodes?.length) return [];
        return collectNodeIds(processedNodes);
    }, [processedNodes]);

    useEffect(() => {
        if (nodeIds.length > 0 && processedNodes.length > 0) {
            registerFileNodes(file.id, nodeIds, processedNodes);
        }
    }, [nodeIds, processedNodes, registerFileNodes, file.id]);

    // Show loading only if we're fetching and don't have files already
    const showLoading = isLoading && !file.files;

    return (
        <div>
            {/* File Tree */}
            {showLoading ? (
                <div className="flex items-center justify-center py-4 px-3">
                    <Spinner className="text-muted-foreground" />
                </div>
            ) : error && !file.files ? (
                <div className="text-center py-4 text-xs text-destructive px-3">Error loading files</div>
            ) : processedNodes && processedNodes.length > 0 ? (
                <FileTree nodes={processedNodes} fileId={file.id} />
            ) : (
                <div className="text-center py-4 text-xs text-muted-foreground px-3">
                    {hideTrash && nodes && nodes.length > 0
                        ? "Only small files here. Turn off Hide small files in Quick settings to see them."
                        : "No files found"}
                </div>
            )}
        </div>
    );
}
