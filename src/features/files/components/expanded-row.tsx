"use client";

import { useQuery } from "@tanstack/react-query";
import { Spinner } from "@/components/ui/spinner";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { isFinished, processFileNodes, torrentFilesQuery } from "@/features/files/utils/file";
import type { DebridFile } from "@/lib/debrid/types";
import { debridRetry } from "@/lib/query-client";
import { useSettingsStore } from "@/stores/settings";
import { FileTree } from "./file-tree";

interface ExpandedRowProps {
    file: DebridFile;
}

export function ExpandedRow({ file }: ExpandedRowProps) {
    const { client, currentAccount } = useAuthGuaranteed();
    const hideTrash = useSettingsStore((s) => s.settings.hideTrash);
    const smartOrder = useSettingsStore((s) => s.settings.smartOrder);

    const {
        data: fetchedNodes,
        isLoading,
        error,
    } = useQuery({
        ...torrentFilesQuery(client, currentAccount.id, file.id),
        retry: debridRetry(),
        enabled: isFinished(file) && !file.files,
    });

    const nodes = file.files || fetchedNodes;

    const processedNodes = nodes ? processFileNodes({ fileNodes: nodes, hideTrash, smartOrder }) : [];

    if (isLoading && !file.files) {
        return (
            <div className="flex items-center justify-center py-4 px-3">
                <Spinner className="text-muted-foreground" />
            </div>
        );
    }
    if (error && !file.files) {
        return <div className="text-center py-4 text-xs text-destructive px-3">Error loading files</div>;
    }
    if (processedNodes.length > 0) return <FileTree nodes={processedNodes} fileId={file.id} />;

    return (
        <div className="text-center py-4 text-xs text-muted-foreground px-3">
            {hideTrash && nodes?.length
                ? "Only small files here. Turn off Hide small files in Quick settings to see them."
                : "No files found"}
        </div>
    );
}
