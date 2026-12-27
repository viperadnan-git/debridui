"use client";

import { CaretLeftIcon, CaretRightIcon, DownloadSimpleIcon, XIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { usePreviewStore } from "@/features/preview/stores/preview";
import type { DebridFileNode } from "@/lib/debrid/types";
import { debridRetry } from "@/lib/query-client";
import { downloadLinks, formatSize, getFileType } from "@/lib/utils";
import { getDownloadLinkCacheKey } from "@/lib/utils/cache-keys";
import { useSettingsStore } from "@/stores/settings";
import { PreviewContent } from "./preview-content";

export function PreviewDialog() {
    const { client, currentAccount } = useAuthGuaranteed();
    const downloadLinkMaxAge = useSettingsStore((s) => s.settings.downloadLinkMaxAge);

    const previousButtonRef = useRef<HTMLButtonElement>(null);
    const nextButtonRef = useRef<HTMLButtonElement>(null);

    const {
        isOpen,
        mode,
        currentFile,
        currentIndex,
        previewableFiles,
        directUrl,
        directTitle,
        fileType,
        closePreview,
        navigateNext,
        navigatePrevious,
    } = usePreviewStore();

    const isSingleMode = mode === "single";

    // Create mock file node for single mode
    const singleFileNode = useMemo<DebridFileNode | null>(() => {
        if (!isSingleMode || !directUrl || !directTitle) return null;
        return { id: directUrl, name: directTitle, size: undefined, type: "file", children: [] };
    }, [isSingleMode, directUrl, directTitle]);

    // Fetch download link for current file (gallery mode only)
    const { data: linkInfo, isLoading } = useQuery({
        queryKey: getDownloadLinkCacheKey(currentAccount.id, currentFile?.id || "", true),
        queryFn: () => client.getDownloadLink({ fileNode: currentFile!, resolve: true }),
        retry: debridRetry(),
        enabled: isOpen && !isSingleMode && !!currentFile?.id,
        gcTime: downloadLinkMaxAge,
    });

    // Keyboard navigation
    useEffect(() => {
        if (!isOpen || isSingleMode) return;

        const handleKeyDown = (e: KeyboardEvent) => {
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

    const activeFile = isSingleMode ? singleFileNode : currentFile;
    const activeUrl = isSingleMode ? directUrl : linkInfo?.link;
    const activeTitle = isSingleMode ? directTitle : currentFile?.name;
    const activeFileType = isSingleMode ? (fileType ?? getFileType(directTitle || "")) : undefined;

    const hasMultipleFiles = !isSingleMode && previewableFiles.length > 1;
    const position = `${currentIndex + 1} / ${previewableFiles.length}`;

    return (
        // Always mounted: one that mounts already open skips its opening animation
        <Dialog open={isOpen} onOpenChange={closePreview}>
            {activeFile && (
                <DialogContent
                    className="sm:max-w-[95vw] h-[95dvh] p-0 gap-0 flex flex-col overflow-hidden outline-none!"
                    drawerOnMobile={false}
                    showCloseButton={false}>
                    <DialogTitle className="sr-only">{activeTitle}</DialogTitle>
                    <DialogDescription className="sr-only">Preview of {activeTitle}</DialogDescription>
                    {/* Header */}
                    <div className="flex items-center justify-between p-3 sm:p-4 border-b shrink-0 bg-background">
                        <div className="flex-1 min-w-0 mr-4">
                            <h2 className="text-lg font-semibold truncate">{activeTitle}</h2>
                            {!isSingleMode && activeFile.size && (
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-sm text-muted-foreground">{formatSize(activeFile.size)}</span>
                                    {hasMultipleFiles && (
                                        <>
                                            <Separator orientation="vertical" className="h-4" />
                                            <Badge variant="outline" className="text-xs">
                                                {position}
                                            </Badge>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            {!isSingleMode && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="pointer-coarse:size-11"
                                    onClick={handleDownload}
                                    disabled={!linkInfo}
                                    title="Download"
                                    aria-label="Download file">
                                    <DownloadSimpleIcon weight="bold" className="h-4 w-4" />
                                </Button>
                            )}
                            <Button
                                variant="ghost"
                                size="icon"
                                className="pointer-coarse:size-11"
                                onClick={closePreview}
                                title="Close (Esc)"
                                aria-label="Close preview (Esc)">
                                <XIcon weight="bold" className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    <div className="relative min-h-0 flex-1 overflow-hidden">
                        <div className="h-full" key={isSingleMode ? directUrl : currentFile?.id}>
                            {!isSingleMode && isLoading ? (
                                <div className="flex items-center justify-center h-full">
                                    <Spinner className="h-8 w-8" />
                                </div>
                            ) : activeUrl ? (
                                <PreviewContent file={activeFile} downloadUrl={activeUrl} fileType={activeFileType} />
                            ) : (
                                <EmptyState title="Unable to load preview" className="h-full" />
                            )}
                        </div>

                        {/* Outside the keyed part, so they stay in place and keep focus from file to file */}
                        {hasMultipleFiles && (
                            <div className="dark pointer-events-none absolute inset-0 z-30 flex items-center justify-between px-4">
                                <Button
                                    ref={previousButtonRef}
                                    variant="secondary"
                                    size="icon-lg"
                                    className="pointer-events-auto pointer-coarse:size-11"
                                    onClick={navigatePrevious}
                                    title="Previous (←)"
                                    aria-label="Previous file (Left arrow)">
                                    <CaretLeftIcon weight="bold" className="size-5" />
                                </Button>
                                <Button
                                    ref={nextButtonRef}
                                    variant="secondary"
                                    size="icon-lg"
                                    className="pointer-events-auto pointer-coarse:size-11"
                                    onClick={navigateNext}
                                    title="Next (→)"
                                    aria-label="Next file (Right arrow)">
                                    <CaretRightIcon weight="bold" className="size-5" />
                                </Button>
                            </div>
                        )}
                    </div>
                </DialogContent>
            )}
        </Dialog>
    );
}
