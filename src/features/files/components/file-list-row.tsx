"use client";

import React, { useState } from "react";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { useFileSelectionState, useSelectionStore } from "@/features/files/stores/selection";
import { loadSelectedFileNodes } from "@/features/files/utils/file";
import type { DebridFile } from "@/lib/debrid/types";
import { ExpandedRow } from "./expanded-row";
import { FileListItem } from "./file-list-item";

interface FileListRowProps {
    file: DebridFile;
    autoExpand?: boolean;
}

export function FileListRow({ file, autoExpand = false }: FileListRowProps) {
    const { client, currentAccount } = useAuthGuaranteed();
    const isSelected = useFileSelectionState(file.id);
    const [isExpanded, setIsExpanded] = useState(
        autoExpand && (file.status === "completed" || file.status === "seeding")
    );
    const toggleFileSelection = useSelectionStore((state) => state.toggleFileSelection);

    const handleSelectFile = async () => {
        // Deselecting needs no file data — only selecting does
        if (isSelected === true) {
            toggleFileSelection(file.id);
            return;
        }
        toggleFileSelection(file.id, useSelectionStore.getState().registeredNodesByFile.get(file.id));
        await loadSelectedFileNodes([file], client, currentAccount.id);
    };

    return (
        <React.Fragment>
            <FileListItem
                file={file}
                isSelected={isSelected}
                canExpand={file.status === "completed" || file.status === "seeding"}
                isExpanded={isExpanded}
                onToggleSelect={handleSelectFile}
                onToggleExpand={() => setIsExpanded((expanded) => !expanded)}
                className="[content-visibility:auto] [contain-intrinsic-size:auto_38px]"
            />
            {isExpanded && (
                <div
                    id={`files-${file.id}`}
                    className="border-b border-border/50 animate-in bg-card duration-200 fade-in-0">
                    <ExpandedRow file={file} />
                </div>
            )}
        </React.Fragment>
    );
}
