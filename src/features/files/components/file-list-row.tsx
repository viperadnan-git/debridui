"use client";

import { useState } from "react";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { useFileSelectionState } from "@/features/files/stores/selection";
import { isFinished } from "@/features/files/utils/file";
import type { DebridFile } from "@/lib/debrid/types";
import { ExpandedRow } from "./expanded-row";
import { FileListItem } from "./file-list-item";

interface FileListRowProps {
    file: DebridFile;
    autoExpand?: boolean;
    onToggleSelect: (id: string, selected: boolean, range: boolean) => void;
}

export function FileListRow({ file, autoExpand = false, onToggleSelect }: FileListRowProps) {
    const isSelected = useFileSelectionState(file.id);
    const canExpand = isFinished(file);
    const [isExpanded, setIsExpanded] = useState(autoExpand && canExpand);

    return (
        // The row's click toggles it, and the trigger's click reaches the row
        <Collapsible open={isExpanded} className="bg-card">
            <FileListItem
                file={file}
                isSelected={isSelected}
                canExpand={canExpand}
                onToggleSelect={(range) => onToggleSelect(file.id, isSelected !== true, range)}
                onToggleExpand={() => setIsExpanded((expanded) => !expanded)}
                className="[content-visibility:auto] [contain-intrinsic-size:auto_38px]"
            />
            {isExpanded && (
                <CollapsibleContent className="border-b border-border/50 bg-background transition-opacity duration-200 data-starting-style:opacity-0">
                    <ExpandedRow file={file} />
                </CollapsibleContent>
            )}
        </Collapsible>
    );
}
