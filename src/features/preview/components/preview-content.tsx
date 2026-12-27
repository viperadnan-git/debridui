"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { EmptyState } from "@/components/empty-state";
import { ImagePreview } from "@/features/preview/components/renderers/image-preview";
import { TextPreview } from "@/features/preview/components/renderers/text-preview";
import type { DebridFileNode } from "@/lib/debrid/types";
import { FileType } from "@/types";

interface PreviewContentProps {
    file: DebridFileNode;
    downloadUrl: string;
    fileType: FileType;
}

/** Everything but video, which has a layout of its own in `VideoPreview` */
export function PreviewContent({ file, downloadUrl, fileType }: PreviewContentProps) {
    if (fileType === FileType.IMAGE) return <ImagePreview file={file} downloadUrl={downloadUrl} />;
    if (fileType === FileType.TEXT) return <TextPreview file={file} downloadUrl={downloadUrl} />;

    return (
        <EmptyState
            icon={<WarningCircleIcon />}
            title="Preview not available for this file type"
            description={file.name}
            className="h-full"
        />
    );
}
