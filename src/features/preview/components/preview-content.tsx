"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { EmptyState } from "@/components/empty-state";
import { getPreviewRenderer } from "@/features/preview/utils/registry";
import type { DebridFileNode } from "@/lib/debrid/types";
import { getFileType } from "@/lib/utils";
import type { FileType } from "@/types";

interface PreviewContentProps {
    file: DebridFileNode;
    downloadUrl: string;
    /** Override auto-detected file type */
    fileType?: FileType;
}

export function PreviewContent({ file, downloadUrl, fileType: explicitFileType }: PreviewContentProps) {
    const fileType = explicitFileType ?? getFileType(file.name);
    const renderer = getPreviewRenderer(fileType);

    if (!renderer) {
        return (
            <EmptyState
                icon={<WarningCircleIcon />}
                title="Preview not available for this file type"
                description={file.name}
                className="h-full"
            />
        );
    }

    const RendererComponent = renderer.component;
    return <RendererComponent key={file.id} file={file} downloadUrl={downloadUrl} />;
}
