"use client";

import { CaretLeftIcon, CaretRightIcon, DownloadSimpleIcon, WarningCircleIcon, XIcon } from "@phosphor-icons/react";
import { skipToken, useQuery } from "@tanstack/react-query";
import { type ReactNode, useCallback, useEffect, useMemo, useRef } from "react";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { usePreviewStore } from "@/features/preview/stores/preview";
import type { DebridFileNode } from "@/lib/debrid/types";
import { debridRetry } from "@/lib/query-client";
import { cn, downloadLinks, formatSize, getFileType } from "@/lib/utils";
import { getDownloadLinkCacheKey } from "@/lib/utils/cache-keys";
import { useSettingsStore } from "@/stores/settings";
import { FileType } from "@/types";
import { PreviewContent } from "./preview-content";
import { VideoPreview } from "./renderers/video-preview";

/** The open file and its link, which a gallery has to ask for */
function usePreviewFile() {
    const { client, currentAccount } = useAuthGuaranteed();
    const downloadLinkMaxAge = useSettingsStore((s) => s.settings.downloadLinkMaxAge);
    const { isOpen, mode, currentFile, directUrl, directTitle, fileType } = usePreviewStore();
    const isSingleMode = mode === "single";

    // Single mode has only a link, so wrap it as a file
    const singleFileNode = useMemo<DebridFileNode | null>(() => {
        if (!isSingleMode || !directUrl || !directTitle) return null;
        return { id: directUrl, name: directTitle, size: undefined, type: "file", children: [] };
    }, [isSingleMode, directUrl, directTitle]);

    // Fetch download link for current file (gallery mode only)
    const { data: linkInfo, isLoading } = useQuery({
        queryKey: getDownloadLinkCacheKey(currentAccount.id, currentFile?.id || "", true),
        queryFn: currentFile ? () => client.getDownloadLink({ fileNode: currentFile, resolve: true }) : skipToken,
        retry: debridRetry(),
        enabled: isOpen && !isSingleMode && !!currentFile?.id,
        gcTime: downloadLinkMaxAge,
    });

    if (isSingleMode) {
        return {
            file: singleFileNode,
            url: directUrl,
            fileType: fileType || getFileType(singleFileNode?.name ?? ""),
            isLoading: false,
        };
    }
    return {
        file: currentFile,
        url: linkInfo?.link,
        fileType: getFileType(currentFile?.name ?? ""),
        isLoading,
        linkInfo,
    };
}

interface PreviewHeaderProps {
    file: DebridFileNode;
    isVideo: boolean;
    /** Size, place among the files, and the arrows of a video; a single link has none */
    details?: ReactNode;
    /** Left out for a single link */
    download?: { onClick: () => void; disabled: boolean };
    onClose: () => void;
}

function PreviewHeader({ file, isVideo, details, download, onClose }: PreviewHeaderProps) {
    return (
        <div
            className={cn(
                "flex shrink-0 items-start justify-between gap-3 p-3 sm:px-4",
                isVideo
                    ? "w-0 min-w-full short:col-start-2 short:flex-col-reverse short:pb-0"
                    : "border-b bg-background"
            )}>
            <div className="min-w-0 flex-1 py-1.5 short:w-full short:py-0">
                <DialogTitle className="line-clamp-2 text-base leading-snug font-semibold wrap-anywhere sm:text-lg sm:leading-snug md:line-clamp-1 short:line-clamp-2 short:text-sm">
                    {file.name}
                </DialogTitle>
                {details && (
                    <div className="mt-1 flex items-center gap-2 text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                        {details}
                    </div>
                )}
            </div>

            <div className="flex items-center gap-2 short:self-end">
                {download && (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="pointer-coarse:size-11"
                        onClick={download.onClick}
                        disabled={download.disabled}
                        title="Download"
                        aria-label="Download file">
                        <DownloadSimpleIcon weight="bold" />
                    </Button>
                )}
                <Button
                    variant="ghost"
                    size="icon"
                    className="pointer-coarse:size-11"
                    onClick={onClose}
                    title="Close (Esc)"
                    aria-label="Close preview (Esc)">
                    <XIcon weight="bold" />
                </Button>
            </div>
        </div>
    );
}

interface PreviewFileProps {
    file: DebridFileNode;
    url?: string | null;
    fileType: FileType;
    isLoading: boolean;
}

function PreviewFile({ file, url, fileType, isLoading }: PreviewFileProps) {
    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <Spinner className="size-8" />
            </div>
        );
    }
    if (url) return <PreviewContent file={file} downloadUrl={url} fileType={fileType} />;
    return (
        <EmptyState
            icon={<WarningCircleIcon />}
            title="Couldn’t load this preview"
            description="Close it, then try again."
            className="h-full px-16"
        />
    );
}

export function PreviewDialog() {
    const previousButtonRef = useRef<HTMLButtonElement>(null);
    const nextButtonRef = useRef<HTMLButtonElement>(null);

    const { isOpen, mode, currentIndex, previewableFiles, closePreview, navigateNext, navigatePrevious } =
        usePreviewStore();
    const { file: activeFile, url: activeUrl, fileType: activeFileType, isLoading, linkInfo } = usePreviewFile();

    const isSingleMode = mode === "single";

    // Keyboard navigation
    useEffect(() => {
        if (!isOpen || isSingleMode) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            // A focused video uses the arrows to seek
            if (e.target instanceof HTMLVideoElement) return;
            switch (e.key) {
                case "ArrowLeft":
                    e.preventDefault();
                    navigatePrevious();
                    previousButtonRef.current?.focus();
                    break;
                case "ArrowRight":
                    e.preventDefault();
                    navigateNext();
                    nextButtonRef.current?.focus();
                    break;
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, isSingleMode, navigateNext, navigatePrevious]);

    const handleDownload = useCallback(() => {
        if (linkInfo) {
            downloadLinks([linkInfo]);
        }
    }, [linkInfo]);

    const isVideo = activeFileType === FileType.VIDEO;

    const hasMultipleFiles = !isSingleMode && previewableFiles.length > 1;
    const position = `${currentIndex + 1} / ${previewableFiles.length}`;

    // Beside the position for a video, so nothing covers the film; over the sides of anything else
    const stepButton = isVideo
        ? ({ variant: "ghost", size: "icon-sm", className: "pointer-coarse:size-11" } as const)
        : ({ variant: "secondary", size: "icon-lg", className: "pointer-events-auto pointer-coarse:size-11" } as const);
    const previousButton = (
        <Button
            ref={previousButtonRef}
            {...stepButton}
            onClick={navigatePrevious}
            title="Previous (←)"
            aria-label="Previous file (Left arrow)">
            <CaretLeftIcon weight="bold" />
        </Button>
    );
    const nextButton = (
        <Button
            ref={nextButtonRef}
            {...stepButton}
            onClick={navigateNext}
            title="Next (→)"
            aria-label="Next file (Right arrow)">
            <CaretRightIcon weight="bold" />
        </Button>
    );

    const positionLabel = isVideo ? (
        <span className="flex items-center">
            {previousButton}
            {position}
            {nextButton}
        </span>
    ) : (
        <Badge variant="outline">{position}</Badge>
    );
    const details = !isSingleMode && (
        <>
            {!!activeFile?.size && formatSize(activeFile.size)}
            {hasMultipleFiles && positionLabel}
        </>
    );

    return (
        // Always mounted: one that mounts already open skips its opening animation
        <Dialog open={isOpen} onOpenChange={closePreview}>
            {activeFile && (
                <DialogContent
                    className={cn(
                        "gap-0 overflow-hidden p-0 outline-none!",
                        isVideo
                            ? "max-h-[calc(100dvh-1rem)] w-fit max-w-none grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-none short:h-dvh short:max-h-none short:w-dvw short:grid-cols-[minmax(0,1fr)_14rem] short:grid-rows-[auto_minmax(0,1fr)] short:rounded-none"
                            : "flex h-[95dvh] flex-col sm:max-w-[95vw]"
                    )}
                    drawerOnMobile={false}
                    showCloseButton={false}>
                    <DialogDescription className="sr-only">Preview of {activeFile.name}</DialogDescription>
                    <PreviewHeader
                        file={activeFile}
                        isVideo={isVideo}
                        details={details}
                        download={isSingleMode ? undefined : { onClick: handleDownload, disabled: !linkInfo }}
                        onClose={closePreview}
                    />

                    {isVideo ? (
                        <VideoPreview
                            key={activeFile.id}
                            name={activeFile.name}
                            url={activeUrl}
                            isLoading={isLoading}
                            onClose={closePreview}
                        />
                    ) : (
                        <div className="relative min-h-0 flex-1 overflow-hidden">
                            <div className="h-full" key={activeFile.id}>
                                <PreviewFile
                                    file={activeFile}
                                    url={activeUrl}
                                    fileType={activeFileType}
                                    isLoading={isLoading}
                                />
                            </div>

                            {/* Outside the keyed part, so they stay in place and keep focus from file to file */}
                            {hasMultipleFiles && (
                                <div className="dark pointer-events-none absolute inset-0 z-30 flex items-center justify-between px-4">
                                    {previousButton}
                                    {nextButton}
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            )}
        </Dialog>
    );
}
