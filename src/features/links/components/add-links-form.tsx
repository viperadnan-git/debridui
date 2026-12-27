"use client";

import { FloppyDiskIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { LinkBox } from "@/components/link-box";
import { InputGroupButton } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { getTextFromClipboard } from "@/lib/utils";
import { toastFailures } from "@/lib/utils/error-handling";
import { useLinks } from "./links-provider";

function parseLinks(text: string): string[] {
    return text
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && (l.startsWith("http://") || l.startsWith("https://")));
}

export function AddLinksForm() {
    const { addDownloads, isAdding, saveLinks, isSaving } = useLinks();
    const [linksText, setLinksText] = useState("");

    const isBusy = isAdding || isSaving;
    const linkCount = parseLinks(linksText).length;

    const handleUnlock = async () => {
        const links = parseLinks(linksText);
        if (links.length === 0) {
            toast.error("Please enter at least one valid URL");
            return;
        }

        try {
            const results = await addDownloads(links);
            const failed = results.filter((r) => !r.success);
            const successCount = results.length - failed.length;
            toastFailures(
                "Couldn’t unlock",
                "link",
                failed.map((r) => r.error || "Unknown error")
            );
            if (successCount > 0) {
                toast.success(`Unlocked ${successCount} link${successCount > 1 ? "s" : ""}`);
                setLinksText(failed.map((r) => r.link).join("\n"));
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to unlock links");
        }
    };

    const handleSave = async () => {
        if (!saveLinks) return;
        const links = parseLinks(linksText);
        if (links.length === 0) {
            toast.error("Please enter at least one valid URL");
            return;
        }
        try {
            await saveLinks(links);
            toast.success(`Saved ${links.length} link${links.length > 1 ? "s" : ""}`);
            setLinksText("");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to save links");
        }
    };

    const handlePaste = async () => {
        const text = await getTextFromClipboard();
        if (!text) return;
        setLinksText((prev) => (prev ? `${prev.trimEnd()}\n${text}` : text));
    };

    return (
        <section aria-label="Add links">
            <LinkBox
                aria-label="Links to unlock"
                placeholder="Paste hoster links, one per line"
                value={linksText}
                onChange={setLinksText}
                onPasteClick={handlePaste}
                onSubmit={handleUnlock}
                submitLabel={isAdding ? "Unlocking…" : linkCount > 1 ? `Unlock ${linkCount}` : "Unlock"}
                canSubmit={linkCount > 0}
                isSubmitting={isAdding}
                disabled={isBusy}>
                {saveLinks && (
                    <InputGroupButton size="sm" onClick={handleSave} disabled={isBusy || linkCount === 0}>
                        {isSaving ? <Spinner /> : <FloppyDiskIcon />}
                        {isSaving ? "Saving…" : "Save for later"}
                    </InputGroupButton>
                )}
            </LinkBox>
        </section>
    );
}
