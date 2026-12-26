"use client";

import { ClipboardIcon, PlusIcon, PuzzlePieceIcon, XIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { SectionDivider } from "@/components/layout/section-divider";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { useAddAddon, useUserAddons } from "@/features/addons/hooks/use-addons";
import { AddonClient } from "@/lib/addons/client";
import type { CreateAddon } from "@/types";

const ADDON_PRESETS = [
    {
        name: "Torrentio",
        url: "https://torrentio.strem.fun/providers=yts,eztv,rarbg,1337x,kickasstorrents,torrentgalaxy,magnetdl,horriblesubs,nyaasi,tokyotosho,anidex|qualityfilter=480p,other,scr,cam|limit=4/manifest.json",
    },
    {
        name: "Streaming Catalogs",
        url: "https://7a82163c306e-stremio-netflix-catalog-addon.baby-beamup.club/bmZ4LGRucCxhbXAsYXRwLGhibSxwbXAsamhzLHplZSxjcnUscGNwLHNvbnlsaXY6OjoxNzcwMjQ2NjcwMTU5OjA6MDo%3D/manifest.json",
    },
] as const;

export function AddAddonSection() {
    const { data: serverAddons = [] } = useUserAddons();
    const addAddonMutation = useAddAddon();
    const [newAddonUrl, setNewAddonUrl] = useState("");
    const [validating, setValidating] = useState(false);

    const handleAddAddon = async (url?: string) => {
        const addonUrl = url || newAddonUrl;

        if (!addonUrl.trim()) {
            toast.error("Please enter an addon URL");
            return;
        }

        setValidating(true);
        try {
            const client = new AddonClient({ url: addonUrl });
            const manifest = await client.fetchManifest();

            // Check if addon URL already exists
            const addonExists = serverAddons.some((addon) => addon.url === addonUrl);
            if (addonExists) {
                toast.error(`${manifest.name} addon is already added`);
                setValidating(false);
                return;
            }

            const newAddon: CreateAddon = {
                name: manifest.name,
                url: addonUrl,
                enabled: true,
            };

            await addAddonMutation.mutateAsync(newAddon);
            toast.success(`Added ${manifest.name} addon`);
            setNewAddonUrl("");
        } catch (error) {
            toast.error(`Failed to add addon: ${error instanceof Error ? error.message : "Invalid addon URL"}`);
        } finally {
            setValidating(false);
        }
    };

    return (
        <section className="space-y-4">
            <SectionDivider label="Add Addon" />

            <div className="space-y-3">
                {/* URL Input — always visible */}
                <div className="flex gap-2">
                    <InputGroup className="flex-1">
                        <InputGroupInput
                            type="url"
                            aria-label="Addon URL"
                            placeholder="https://addon.example.com/manifest.json"
                            value={newAddonUrl}
                            onChange={(e) => setNewAddonUrl(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && newAddonUrl.trim() && handleAddAddon()}
                            disabled={validating}
                        />
                        <InputGroupAddon align="inline-end">
                            <InputGroupButton
                                size="icon-xs"
                                onClick={
                                    newAddonUrl
                                        ? () => setNewAddonUrl("")
                                        : async () => {
                                              try {
                                                  const text = await navigator.clipboard.readText();
                                                  if (text.trim()) setNewAddonUrl(text.trim());
                                              } catch {
                                                  toast.error("Unable to read clipboard");
                                              }
                                          }
                                }
                                disabled={validating}
                                aria-label={newAddonUrl ? "Clear" : "Paste"}>
                                {newAddonUrl ? <XIcon weight="bold" /> : <ClipboardIcon />}
                            </InputGroupButton>
                        </InputGroupAddon>
                    </InputGroup>
                    <Button onClick={() => handleAddAddon()} disabled={validating || !newAddonUrl.trim()}>
                        {validating ? <Spinner /> : <PlusIcon weight="bold" />}
                        <span className="max-sm:sr-only">Add</span>
                    </Button>
                </div>

                {/* Quick add presets */}
                <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">Quick add</p>
                    <div className="flex flex-wrap gap-2">
                        {ADDON_PRESETS.map((preset) => (
                            <Button
                                key={preset.name}
                                variant="outline"
                                size="sm"
                                onClick={() => handleAddAddon(preset.url)}
                                disabled={validating}>
                                {validating && !newAddonUrl.trim() ? (
                                    <Spinner className="size-3" />
                                ) : (
                                    <PuzzlePieceIcon className="size-3" />
                                )}
                                {preset.name}
                            </Button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
