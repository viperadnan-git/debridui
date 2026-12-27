"use client";

import { EyeIcon, PlayCircleIcon } from "@phosphor-icons/react";
import { memo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { usePreviewStore } from "@/features/preview/stores/preview";
import type { DebridFileNode } from "@/lib/debrid/types";
import { getFileType } from "@/lib/utils";
import { FileType } from "@/types";

interface PreviewButtonProps {
    node: DebridFileNode;
    allNodes: DebridFileNode[];
    fileId: string;
}

export const PreviewButton = memo(function PreviewButton({ node, allNodes, fileId }: PreviewButtonProps) {
    const openPreview = usePreviewStore((state) => state.openPreview);

    const handleClick = useCallback(
        (e: React.MouseEvent) => {
            e.stopPropagation();
            openPreview(node, allNodes, fileId);
        },
        [node, allNodes, fileId, openPreview]
    );

    const isVideo = getFileType(node.name) === FileType.VIDEO;
    const label = isVideo ? "Play" : "Preview";
    const Icon = isVideo ? PlayCircleIcon : EyeIcon;

    return (
        <Button
            variant="ghost"
            size="icon"
            data-row-open
            className="h-9 w-7 text-muted-foreground md:size-7"
            onClick={handleClick}
            title={label}
            aria-label={`${label} ${node.name}`}>
            <Icon className="size-4" />
        </Button>
    );
});
