"use client";

import { ArrowDown, ArrowUp, Puzzle, Settings, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useAddon } from "@/features/addons/hooks/use-addons";
import type { Addon } from "@/lib/addons/types";
import { cn } from "@/lib/utils";

interface AddonCardProps {
    addon: Addon;
    onToggle: (addon: Addon) => void;
    onRemove: (addon: Addon) => void;
    onMoveUp?: (addon: Addon) => void;
    onMoveDown?: (addon: Addon) => void;
    isFirst?: boolean;
    isLast?: boolean;
}

export function AddonCardSkeleton() {
    return (
        <div className="rounded-lg border border-border/50 p-4 space-y-3">
            {/* Row 1: Icon + Name/Version */}
            <div className="flex gap-3 items-start">
                <Skeleton className="h-10 w-10 rounded-md shrink-0" />
                <div className="flex-1 min-w-0 space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-3 w-16" />
                </div>
            </div>

            {/* Row 2: Description */}
            <div className="space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
            </div>

            {/* Row 3: Actions */}
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-border/50">
                <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-9 rounded-full" />
                    <Skeleton className="h-4 w-16" />
                </div>
                <div className="flex items-center gap-1">
                    <Skeleton className="h-9 w-9 rounded-md" />
                    <Skeleton className="h-9 w-9 rounded-md" />
                    <Skeleton className="h-9 w-9 rounded-md" />
                    <Skeleton className="h-9 w-9 rounded-md" />
                </div>
            </div>
        </div>
    );
}

export function AddonCard({ addon, onToggle, onRemove, onMoveUp, onMoveDown, isFirst, isLast }: AddonCardProps) {
    const { data: manifest, isLoading } = useAddon({ addonId: addon.id, url: addon.url });

    return (
        <div
            className={cn(
                "rounded-lg border border-border/50 p-4 transition-all duration-300 space-y-3",
                addon.enabled ? "bg-card" : "bg-muted/30"
            )}>
            {/* Row 1: Icon + Name/Version */}
            <div className="flex gap-3 items-start">
                {/* Column 1: Icon */}
                <div
                    className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-muted/50 overflow-hidden",
                        !addon.enabled && "opacity-50"
                    )}>
                    {isLoading ? (
                        <Skeleton className="h-full w-full" />
                    ) : manifest?.logo ? (
                        <img src={manifest.logo} alt={addon.name} className="h-full w-full object-contain p-1" />
                    ) : (
                        <Puzzle className="size-5 text-muted-foreground" />
                    )}
                </div>

                {/* Column 2: Name + Version */}
                <div className="flex-1 min-w-0">
                    <h3 className={cn("font-medium text-base truncate", !addon.enabled && "text-muted-foreground")}>
                        {addon.name}
                    </h3>
                    {isLoading ? (
                        <Skeleton className="h-3 w-12 mt-1" />
                    ) : (
                        manifest?.version && (
                            <span className="block text-xs tracking-wide text-muted-foreground">
                                v{manifest.version}
                            </span>
                        )
                    )}
                </div>
            </div>

            {/* Row 2: Description */}
            {isLoading ? (
                <div className="space-y-2">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-4/5" />
                </div>
            ) : (
                manifest?.description && (
                    <p className="min-h-[2lh] text-xs text-muted-foreground line-clamp-2 whitespace-pre-wrap break-all">
                        {manifest.description}
                    </p>
                )
            )}

            {/* Row 3: Actions */}
            <div className="flex items-center justify-between gap-2 pt-3 border-t border-border/50">
                <div className="flex items-center gap-2">
                    <Switch id={`toggle-${addon.id}`} checked={addon.enabled} onCheckedChange={() => onToggle(addon)} />
                    <Label
                        htmlFor={`toggle-${addon.id}`}
                        className="hidden sm:flex text-xs cursor-pointer whitespace-nowrap text-muted-foreground">
                        {addon.enabled ? "Enabled" : "Disabled"}
                    </Label>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                    {onMoveUp && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onMoveUp(addon)}
                            disabled={isFirst}
                            aria-label={`Move ${addon.name} up`}
                            title="Move up">
                            <ArrowUp className="size-4" />
                        </Button>
                    )}
                    {onMoveDown && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onMoveDown(addon)}
                            disabled={isLast}
                            aria-label={`Move ${addon.name} down`}
                            title="Move down">
                            <ArrowDown className="size-4" />
                        </Button>
                    )}
                    {manifest?.behaviorHints?.configurable && (
                        <Button variant="ghost" size="icon" asChild title="Configure addon">
                            <a
                                href={`${addon.url.replace(/\/manifest\.json$/, "").replace(/\/$/, "")}/configure`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Configure ${addon.name}`}>
                                <Settings className="size-4" />
                            </a>
                        </Button>
                    )}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                            navigator.clipboard.writeText(addon.url);
                            toast.success("Addon URL copied to clipboard");
                        }}
                        aria-label={`Copy ${addon.name} URL`}
                        title="Copy addon URL">
                        <Share2 className="size-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onRemove(addon)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        aria-label={`Remove ${addon.name}`}
                        title="Remove addon">
                        <Trash2 className="size-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
