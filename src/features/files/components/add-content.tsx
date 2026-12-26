"use client";

import { ClipboardPaste, FileUp, Paperclip, X } from "lucide-react";
import { useState } from "react";
import { type FileRejection, useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { invalidateTorrentQueries } from "@/features/files/hooks/use-file-actions";
import type { OperationResult } from "@/lib/debrid/types";
import { getTextFromClipboard } from "@/lib/utils";

type AddResult = Record<string, OperationResult>;

const TORRENT_ACCEPT = { "application/x-bittorrent": [".torrent"] };

export function AddContent() {
    const [links, setLinks] = useState("");
    const [isAddingLinks, setIsAddingLinks] = useState(false);
    const [isUploadingFiles, setIsUploadingFiles] = useState(false);
    const { client, currentAccount } = useAuthGuaranteed();

    const linkCount = links
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean).length;

    const isBusy = isAddingLinks || isUploadingFiles;

    const handleOperationResults = (results: AddResult, itemType: "link" | "file", toastId: string | number) => {
        let successCount = 0;
        let errorCount = 0;

        Object.entries(results).forEach(([name, status]) => {
            if (status.success) successCount++;
            else {
                errorCount++;
                toast.error(`${name}: ${status.message}`);
            }
        });

        const toastfn = successCount > 0 ? toast.success : toast.error;
        let message = `Successfully ${itemType === "link" ? "added" : "uploaded"} ${successCount} ${itemType}${successCount === 1 ? "" : "s"}`;
        if (errorCount > 0) {
            message += `, ${errorCount} ${itemType}${errorCount === 1 ? "" : "s"} failed.`;
        }
        toastfn(message, { id: toastId });

        if (successCount > 0) {
            invalidateTorrentQueries(currentAccount.id);
        }

        return successCount > 0;
    };

    const uploadFiles = async (files: File[]) => {
        if (!files.length) return;
        setIsUploadingFiles(true);
        const toastId = toast.loading(`Uploading ${files.length} file${files.length === 1 ? "" : "s"}`);
        try {
            const results = await client.uploadTorrentFiles(files);
            handleOperationResults(results, "file", toastId);
        } catch (error) {
            toast.error("Failed to upload files", { id: toastId });
            console.error(error);
        } finally {
            setIsUploadingFiles(false);
        }
    };

    const handleAddLinks = async () => {
        const uris = links
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);
        if (!uris.length) {
            toast.error("Please enter at least one link");
            return;
        }

        setIsAddingLinks(true);
        const toastId = toast.loading(`Adding ${uris.length} link${uris.length === 1 ? "" : "s"}`);
        try {
            const results = await client.addTorrent(uris);
            const success = handleOperationResults(results, "link", toastId);
            if (success) setLinks("");
        } catch (error) {
            toast.error("Failed to add links", { id: toastId });
            console.error(error);
        } finally {
            setIsAddingLinks(false);
        }
    };

    const handlePaste = async () => {
        const text = await getTextFromClipboard();
        if (!text) return;
        setLinks((prev) => (prev ? `${prev.trimEnd()}\n${text}` : text));
    };

    const onDrop = (accepted: File[], rejections: FileRejection[]) => {
        if (rejections.length) {
            toast.error(rejections[0]?.errors[0]?.message ?? "File rejected");
            return;
        }
        uploadFiles(accepted);
    };

    const {
        getRootProps,
        getInputProps,
        isDragActive,
        open: openFilePicker,
    } = useDropzone({
        accept: TORRENT_ACCEPT,
        maxFiles: 100,
        disabled: isBusy,
        noClick: true,
        noKeyboard: true,
        onDrop,
    });

    return (
        <section
            aria-label="Add content"
            {...getRootProps({ role: "region" })}
            className="relative rounded-md border border-transparent bg-input transition-[color,box-shadow] focus-within:border-ring">
            <input {...getInputProps()} />

            <Textarea
                aria-label="Links to add"
                placeholder="Paste magnet or .torrent links, one per line"
                value={links}
                onChange={(e) => setLinks(e.target.value)}
                disabled={isAddingLinks}
                rows={2}
                className="max-h-48 min-h-16 resize-none border-0 bg-transparent px-3 pt-2.5 pb-1 wrap-anywhere focus-visible:ring-0"
            />

            <div className="flex items-center gap-1 p-1.5">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={openFilePicker}
                    disabled={isBusy}
                    className="text-muted-foreground">
                    {isUploadingFiles ? <Spinner /> : <Paperclip />}
                    {isUploadingFiles ? "Uploading…" : "Upload .torrent"}
                </Button>
                {links.trim() ? (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setLinks("")}
                        disabled={isAddingLinks}
                        className="text-muted-foreground">
                        <X />
                        Clear
                    </Button>
                ) : (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handlePaste}
                        disabled={isBusy}
                        className="text-muted-foreground">
                        <ClipboardPaste />
                        Paste
                    </Button>
                )}
                <Button
                    size="sm"
                    onClick={handleAddLinks}
                    disabled={isAddingLinks || linkCount === 0}
                    className="ml-auto bg-brand text-brand-foreground hover:bg-brand/85">
                    {isAddingLinks && <Spinner />}
                    {isAddingLinks ? "Adding…" : linkCount > 1 ? `Add ${linkCount}` : "Add"}
                </Button>
            </div>

            {isDragActive && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 rounded-md border-2 border-dashed border-brand bg-popover text-sm font-medium">
                    <FileUp className="size-5 text-brand-text" />
                    Drop to upload
                </div>
            )}
        </section>
    );
}
