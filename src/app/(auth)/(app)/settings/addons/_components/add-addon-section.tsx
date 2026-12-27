"use client";

import { ClipboardIcon, PlusIcon, XIcon } from "@phosphor-icons/react";
import { type SubmitEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { useAddAddon, useUserAddons } from "@/features/addons/hooks/use-addons";
import { AddonClient } from "@/lib/addons/client";

const SUGGESTIONS = [
    {
        name: "Torrentio",
        adds: "Sources",
        url: "https://torrentio.strem.fun/providers=yts,eztv,rarbg,1337x,kickasstorrents,torrentgalaxy,magnetdl,horriblesubs,nyaasi,tokyotosho,anidex|qualityfilter=480p,other,scr,cam|limit=4/manifest.json",
    },
    {
        name: "Streaming Catalogs",
        adds: "Catalogs",
        url: "https://7a82163c306e-stremio-netflix-catalog-addon.baby-beamup.club/bmZ4LGRucCxhbXAsYXRwLGhibSxwbXAsamhzLHplZSxjcnUscGNwLHNvbnlsaXY6OjoxNzcwMjQ2NjcwMTU5OjA6MDo%3D/manifest.json",
    },
] as const;

export function AddAddonSection() {
    const { data: addons, isSuccess } = useUserAddons();
    const { mutateAsync: addAddon } = useAddAddon();
    const [url, setUrl] = useState("");
    const [addingUrl, setAddingUrl] = useState<string | null>(null);

    const isInstalled = (addonUrl: string) => !!addons?.some((addon) => addon.url === addonUrl);
    const suggestions = isSuccess ? SUGGESTIONS.filter((suggestion) => !isInstalled(suggestion.url)) : [];

    const add = async (addonUrl: string) => {
        if (isInstalled(addonUrl)) {
            toast.error("You already have this addon");
            return false;
        }

        setAddingUrl(addonUrl);
        let isAdded = false;
        try {
            const { name } = await new AddonClient({ url: addonUrl }).fetchManifest();
            // Reports its own failure
            const added = await addAddon({ name, url: addonUrl, enabled: true }).catch(() => null);
            isAdded = !!added;
            if (isAdded) toast.success(`Added ${name}`);
        } catch (error) {
            toast.error("Could not read an addon at that link", {
                description: error instanceof Error ? error.message : undefined,
            });
        }
        setAddingUrl(null);
        return isAdded;
    };

    const handleSubmit = async (event: SubmitEvent) => {
        event.preventDefault();
        if (await add(url.trim())) setUrl("");
    };

    const paste = async () => {
        try {
            setUrl((await navigator.clipboard.readText()).trim());
        } catch {
            toast.error("Could not read the clipboard");
        }
    };

    return (
        <section aria-label="Add an addon" className="space-y-3">
            <form onSubmit={handleSubmit} className="flex gap-2">
                <InputGroup className="flex-1 h-11">
                    <InputGroupInput
                        type="url"
                        required
                        aria-label="Addon link"
                        placeholder="Paste a manifest.json link"
                        autoComplete="off"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        disabled={!!addingUrl}
                    />
                    <InputGroupAddon align="inline-end">
                        <InputGroupButton
                            size="icon-xs"
                            className="relative after:absolute after:-inset-2.5"
                            onClick={url ? () => setUrl("") : paste}
                            disabled={!!addingUrl}
                            aria-label={url ? "Clear" : "Paste"}>
                            {url ? <XIcon weight="bold" /> : <ClipboardIcon />}
                        </InputGroupButton>
                    </InputGroupAddon>
                </InputGroup>
                <Button type="submit" className="h-11 px-5" disabled={!!addingUrl || !url.trim()}>
                    {!!addingUrl && addingUrl === url.trim() && <Spinner />}
                    Add
                </Button>
            </form>
            {suggestions.length > 0 && (
                <div className="-mx-4 -my-1 flex items-center gap-2 overflow-x-auto overscroll-x-contain px-4 py-1 scrollbar-none md:mx-0 md:flex-wrap md:px-0">
                    <span className="shrink-0 text-sm text-muted-foreground">Suggested</span>
                    {suggestions.map((suggestion) => (
                        <Button
                            key={suggestion.url}
                            variant="outline"
                            className="max-md:h-11"
                            onClick={() => add(suggestion.url)}
                            disabled={!!addingUrl}>
                            {addingUrl === suggestion.url ? <Spinner /> : <PlusIcon weight="bold" />}
                            {suggestion.name}
                            <span className="font-normal text-muted-foreground">{suggestion.adds}</span>
                        </Button>
                    ))}
                </div>
            )}
        </section>
    );
}
