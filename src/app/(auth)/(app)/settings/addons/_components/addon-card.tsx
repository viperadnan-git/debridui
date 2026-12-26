"use client";

import { useSortable } from "@dnd-kit/react/sortable";
import {
    CopyIcon,
    DotsSixVerticalIcon,
    DotsThreeIcon,
    GearSixIcon,
    PuzzlePieceIcon,
    TrashIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useAddon, useRemoveAddon, useToggleAddon } from "@/features/addons/hooks/use-addons";
import { type Addon, type AddonManifest, hasCatalogs, hasStreams } from "@/lib/addons/types";
import { cn } from "@/lib/utils";

interface AddonCardProps {
    addon: Addon;
    index: number;
    canReorder: boolean;
}

const MENU_ITEM = "max-md:min-h-11";

// Narrow: name and controls share a line, the text below takes the full width. Wide: one line of columns
const LAYOUT =
    "grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-x-3 p-4 @3xl:grid-cols-[auto_auto_minmax(0,1fr)_12rem_auto_auto] @3xl:gap-x-5 @3xl:px-5";
// Narrow: the dots line up with the text below, and the touch area reaches past them on both sides
const GRIP =
    "relative -mx-2 h-11 w-6 after:absolute after:inset-y-0 after:-left-2 after:-right-3 @3xl:row-span-2 @3xl:w-8";
const LOGO = "size-11 rounded-xl @3xl:row-span-2 @3xl:size-14";
const USE =
    "col-span-3 row-start-2 mt-2 min-h-5 @3xl:col-span-1 @3xl:col-start-4 @3xl:row-span-2 @3xl:row-start-1 @3xl:mt-0";
const ABOUT = "col-span-full row-start-3 mt-1 @3xl:col-span-1 @3xl:col-start-3 @3xl:row-start-2";
const TOGGLE = "col-start-4 row-start-1 @3xl:col-start-5 @3xl:row-span-2";
// Out of the flow's height when narrow, so its touch size does not push the lines apart
const MORE =
    "col-start-4 row-start-2 -mr-2 -mb-3 -mt-1 justify-self-end @3xl:col-start-6 @3xl:row-span-2 @3xl:row-start-1 @3xl:my-0";

export function AddonCardSkeleton() {
    return (
        <Card className="@container block py-0">
            <div className={LAYOUT}>
                <div className={GRIP} />
                <Skeleton className={LOGO} />
                <Skeleton className="h-5 w-32" />
                <div className={USE}>
                    <Skeleton className="h-5 w-40" />
                </div>
                <Skeleton className={cn(ABOUT, "h-8 w-full max-w-md")} />
                <Skeleton className={cn(TOGGLE, "h-5 w-11 rounded-full")} />
            </div>
        </Card>
    );
}

const describeUse = (manifest: AddonManifest) =>
    [hasStreams(manifest) && "Sources", hasCatalogs(manifest) && "Catalogs"].filter(Boolean).join(" and ");

export function AddonCard({ addon, index, canReorder }: AddonCardProps) {
    const { data: manifest, isError } = useAddon({ addonId: addon.id, url: addon.url });
    const { mutate: toggleAddon } = useToggleAddon();
    const { mutate: removeAddon } = useRemoveAddon();
    const { ref, handleRef, isDragging } = useSortable({ id: addon.id, index, disabled: !canReorder });
    const [confirming, setConfirming] = useState(false);
    const [failedLogo, setFailedLogo] = useState<string>();
    const logo = manifest?.logo !== failedLogo && manifest?.logo;
    const switchId = `addon-${addon.id}`;

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(addon.url);
            toast.success("Addon link copied");
        } catch {
            toast.error("Could not copy the link");
        }
    };

    return (
        <>
            {/* dnd-kit moves and measures the wrapper, so the lift must not resize it */}
            <div ref={ref}>
                <Card
                    className={cn(
                        "@container block py-0 transition-[scale,box-shadow] duration-200 ease-out",
                        isDragging && "scale-[1.02] shadow-2xl ring-foreground/20 dark:ring-foreground/20"
                    )}>
                    <div className={LAYOUT}>
                        <Button
                            ref={handleRef}
                            variant="ghost"
                            size="icon"
                            // Without touch-none the page would scroll instead
                            className={cn(GRIP, "cursor-grab touch-none text-muted-foreground active:cursor-grabbing")}
                            disabled={!canReorder}
                            aria-label={`Reorder ${addon.name}`}>
                            <DotsSixVerticalIcon weight="bold" className="size-5" />
                        </Button>
                        <span
                            className={cn(
                                "flex items-center justify-center overflow-hidden bg-muted transition-opacity",
                                LOGO,
                                // Logos are drawn for Stremio's dark screens
                                logo && "dark",
                                !addon.enabled && "opacity-40"
                            )}>
                            {logo ? (
                                <img
                                    src={logo}
                                    alt=""
                                    onError={() => setFailedLogo(logo)}
                                    className="size-full object-contain p-1"
                                />
                            ) : (
                                <PuzzlePieceIcon className="size-5 text-muted-foreground" />
                            )}
                        </span>
                        <Label
                            htmlFor={switchId}
                            className={cn(
                                "cursor-pointer text-base leading-snug wrap-anywhere",
                                !addon.enabled && "text-muted-foreground"
                            )}>
                            {addon.name}
                        </Label>
                        <p className={cn(USE, "flex flex-wrap gap-x-2 @3xl:flex-col")}>
                            {isError && !manifest && <span className="text-destructive">Could not be reached</span>}
                            {manifest && (
                                <>
                                    <span>{describeUse(manifest)}</span>
                                    <span className="text-muted-foreground tabular-nums">v{manifest.version}</span>
                                </>
                            )}
                        </p>
                        <p
                            className={cn(
                                ABOUT,
                                "line-clamp-2 min-h-[2lh] text-xs wrap-anywhere text-muted-foreground"
                            )}>
                            {manifest?.description}
                        </p>
                        <Switch
                            id={switchId}
                            className={TOGGLE}
                            checked={addon.enabled}
                            onCheckedChange={(enabled) => toggleAddon({ addonId: addon.id, enabled })}
                        />
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className={cn(MORE, "text-muted-foreground max-md:size-11")}
                                        aria-label={`More for ${addon.name}`}>
                                        <DotsThreeIcon weight="bold" className="size-5" />
                                    </Button>
                                }
                            />
                            <DropdownMenuContent align="end" className="min-w-44">
                                {manifest?.behaviorHints?.configurable && (
                                    <DropdownMenuItem
                                        className={MENU_ITEM}
                                        render={
                                            <a
                                                href={`${addon.url.replace(/\/manifest\.json$/, "").replace(/\/$/, "")}/configure`}
                                                target="_blank"
                                                rel="noopener noreferrer">
                                                <GearSixIcon />
                                                Configure
                                            </a>
                                        }
                                    />
                                )}
                                <DropdownMenuItem className={MENU_ITEM} onClick={copyLink}>
                                    <CopyIcon />
                                    Copy link
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    className={MENU_ITEM}
                                    variant="destructive"
                                    onClick={() => setConfirming(true)}>
                                    <TrashIcon />
                                    Remove
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </Card>
            </div>

            <ConfirmDialog
                open={confirming}
                onOpenChange={setConfirming}
                title={`Remove ${addon.name}?`}
                description="You need its link to add it again. Copy it first if you don't have it saved."
                confirmText="Remove"
                variant="destructive"
                onConfirm={() => {
                    setConfirming(false);
                    removeAddon(addon.id);
                }}
            />
        </>
    );
}
