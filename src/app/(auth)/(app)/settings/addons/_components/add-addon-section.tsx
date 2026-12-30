"use client";

import { ClipboardIcon, XIcon } from "@phosphor-icons/react";
import { type SubmitEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { useAddAddon, useUserAddons } from "@/features/addons/hooks/use-addons";
import { AddonClient } from "@/lib/addons/client";
import { getTextFromClipboard } from "@/lib/utils";

export function AddAddonSection() {
    const { data: addons } = useUserAddons();
    const { mutateAsync: addAddon } = useAddAddon();
    const [url, setUrl] = useState("");
    const [isAdding, setIsAdding] = useState(false);

    const handleSubmit = async (event: SubmitEvent) => {
        event.preventDefault();
        // Install links from Stremio are the same address under their own scheme
        const addonUrl = url.trim().replace(/^stremio:\/\//i, "https://");
        if (addons?.some((addon) => addon.url === addonUrl)) {
            toast.error("You already have this addon");
            return;
        }

        setIsAdding(true);
        try {
            const { name } = await new AddonClient({ url: addonUrl }).fetchManifest();
            // Reports its own failure
            const added = await addAddon({ name, url: addonUrl, enabled: true }).catch(() => null);
            if (added) {
                toast.success(`Added ${name}`);
                setUrl("");
            }
        } catch (error) {
            toast.error("Could not read an addon at that link", {
                description: error instanceof Error ? error.message : undefined,
            });
        }
        setIsAdding(false);
    };

    const paste = async () => {
        const text = await getTextFromClipboard();
        if (text) setUrl(text.trim());
    };

    return (
        <form aria-label="Add an addon" onSubmit={handleSubmit} className="flex gap-2">
            <InputGroup className="flex-1 h-11">
                <InputGroupInput
                    type="url"
                    required
                    aria-label="Addon link"
                    placeholder="Paste a manifest.json link"
                    autoComplete="off"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    disabled={isAdding}
                />
                <InputGroupAddon align="inline-end">
                    <InputGroupButton
                        size="icon-xs"
                        className="relative after:absolute after:-inset-2.5"
                        onClick={url ? () => setUrl("") : paste}
                        disabled={isAdding}
                        aria-label={url ? "Clear" : "Paste"}>
                        {url ? <XIcon weight="bold" /> : <ClipboardIcon />}
                    </InputGroupButton>
                </InputGroupAddon>
            </InputGroup>
            <Button type="submit" className="h-11 px-5" disabled={isAdding || !url.trim()}>
                {isAdding && <Spinner />}
                Add
            </Button>
        </form>
    );
}
