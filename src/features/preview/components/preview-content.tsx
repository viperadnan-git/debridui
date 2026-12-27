"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { EmptyState } from "@/components/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { TextPreview } from "@/features/preview/components/renderers/text-preview";
import type { DebridFileNode } from "@/lib/debrid/types";
import { FileType } from "@/types";

// Its zoom library is of no use to the rest of the app
const ImagePreview = dynamic(() => import("./renderers/image-preview").then((m) => m.ImagePreview), {
    loading: () => (
        <div className="flex h-full items-center justify-center">
            <Spinner className="size-8" />
        </div>
    ),
});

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
