"use client";

import { FileArrowUpIcon } from "@phosphor-icons/react";
import { type ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";
import { type FileRejection, useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { ExplorerPage } from "@/components/explorer-list";
import { LinkBox } from "@/components/link-box";
import { InputGroupButton } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { invalidateTorrentQueries } from "@/features/files/hooks/use-file-actions";
import type { OperationResult } from "@/lib/debrid/types";
import { getTextFromClipboard } from "@/lib/utils";
import { toastFailures } from "@/lib/utils/error-handling";

type AddResult = Record<string, OperationResult>;

const TORRENT_ACCEPT = { "application/x-bittorrent": [".torrent"] };

/** The add box, inside a page that takes dropped .torrent files and pasted links anywhere */
export function AddContent({ header, children }: { header: ReactNode; children: ReactNode }) {
    const inputRef = useRef<HTMLTextAreaElement>(null);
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
        const failed = Object.entries(results).filter(([, status]) => !status.success);
        const successCount = Object.keys(results).length - failed.length;
        const action = itemType === "link" ? "add" : "upload";

        if (successCount > 0) {
            toast.success(`Successfully ${action}ed ${successCount} ${itemType}${successCount === 1 ? "" : "s"}`, {
                id: toastId,
            });
        }
        toastFailures(
            `Couldn’t ${action}`,
            itemType,
            failed.map(([name, { message }]) => (itemType === "file" ? `${name}: ${message}` : message)),
            successCount > 0 ? undefined : toastId
        );

        if (successCount > 0) {
            invalidateTorrentQueries(currentAccount.id);
        }

        return { successCount, failed: failed.map(([name]) => name) };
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
            const { successCount, failed } = handleOperationResults(results, "link", toastId);
            if (successCount > 0) setLinks(failed.join("\n"));
        } catch (error) {
            toast.error("Failed to add links", { id: toastId });
            console.error(error);
        } finally {
            setIsAddingLinks(false);
        }
    };

    const appendLinks = (text: string) => setLinks((prev) => (prev ? `${prev.trimEnd()}\n${text}` : text));

    const handlePaste = async () => {
        const text = await getTextFromClipboard();
        if (text) appendLinks(text);
    };

    const handlePagePaste = useEffectEvent((e: ClipboardEvent) => {
        if (isBusy || (e.target as Element).closest?.("input, textarea, [contenteditable], [role=dialog]")) return;
        const files = Array.from(e.clipboardData?.files ?? []).filter((file) => file.name.endsWith(".torrent"));
        const text = e.clipboardData?.getData("text").trim() ?? "";
        if (files.length) uploadFiles(files);
        else if (/^(magnet:|https?:\/\/)/i.test(text)) {
            // Or the browser pastes it a second time, into the field that now has focus
            e.preventDefault();
            appendLinks(text);
            inputRef.current?.focus();
        }
    });
    useEffect(() => {
        const listener = (e: ClipboardEvent) => handlePagePaste(e);
        document.addEventListener("paste", listener);
        return () => document.removeEventListener("paste", listener);
    }, []);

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
        <div {...getRootProps()} className="flex-1">
            <ExplorerPage>
                {header}
                <section aria-label="Add content">
                    <input {...getInputProps()} />
                    <LinkBox
                        ref={inputRef}
                        aria-label="Links to add"
                        placeholder="Paste magnet or .torrent links, one per line"
                        value={links}
                        onChange={setLinks}
                        onPasteClick={handlePaste}
                        onSubmit={handleAddLinks}
                        submitLabel={isAddingLinks ? "Adding…" : linkCount > 1 ? `Add ${linkCount}` : "Add"}
                        canSubmit={linkCount > 0}
                        isSubmitting={isAddingLinks}
                        disabled={isAddingLinks}>
                        <InputGroupButton
                            size="sm"
                            variant="outline"
                            onClick={openFilePicker}
                            disabled={isBusy}
                            aria-label="Upload torrent files">
                            {isUploadingFiles ? <Spinner /> : <FileArrowUpIcon />}
                            Torrent
                        </InputGroupButton>
                    </LinkBox>
                </section>
                {children}
            </ExplorerPage>
            {isDragActive && (
                <div className="pointer-events-none fixed inset-3 z-50 flex items-center justify-center gap-2 rounded-4xl border-2 border-dashed border-brand bg-background/90 text-sm font-medium md:left-21">
                    <FileArrowUpIcon className="size-5 text-brand-text" />
                    Drop .torrent files to upload
                </div>
            )}
        </div>
    );
}
