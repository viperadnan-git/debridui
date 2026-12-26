"use client";

import {
    CheckIcon,
    FolderIcon,
    HardDrivesIcon,
    LightningIcon,
    ListIcon,
    MagicWandIcon,
    PlayIcon,
    PlusIcon,
    TrashIcon,
    WarningIcon,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { memo, type ReactNode, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { SectionDivider } from "@/components/layout/section-divider";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Item, ItemActions, ItemContent } from "@/components/ui/item";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAddonSources } from "@/features/addons/hooks/use-addons";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { type StreamingRequest, useStreamingStore } from "@/features/media/stores/streaming";
import { selectBestSource } from "@/features/media/utils/source-selector";
import { detectFormats, getSourceQualityIndex } from "@/lib/addons/parser";
import type { AddonSource } from "@/lib/addons/types";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings";

interface SourcesProps {
    request: StreamingRequest;
    /** Section heading; without one the source count stands alone */
    title?: string;
    className?: string;
    panelClassName?: string;
}

const SLOT = "h-8 min-w-24 shrink-0";

export function AddSourceButton({ magnet, url, className }: { magnet?: string; url?: string; className?: string }) {
    const { client } = useAuthGuaranteed();
    const router = useRouter();
    const [status, setStatus] = useState<"added" | "cached" | "loading" | "removing" | null>(null);
    const [torrentId, setTorrentId] = useState<number | string | null>(null);

    const handleAdd = async () => {
        setStatus("loading");
        try {
            if (!magnet) {
                // No hash to add directly — hitting the play url makes the addon resolve it into the account
                const controller = new AbortController();
                await fetch(url as string, { mode: "no-cors", signal: controller.signal });
                controller.abort(); // headers are in, drop the body
                setStatus("cached");
                return;
            }
            const result = await client.addTorrent([magnet]);
            const sourceStatus = result[magnet];
            if (!sourceStatus.success) {
                throw new Error(sourceStatus.message);
            }
            setStatus(sourceStatus.is_cached ? "cached" : "added");
            setTorrentId(sourceStatus.id as number | string);
        } catch (error) {
            toast.error(`Failed to add source: ${error instanceof Error ? error.message : "Unknown error"}`);
            setStatus(null);
        }
    };

    const handleRemove = async () => {
        if (!torrentId) return;
        const previous = status;
        setStatus("removing");
        try {
            await client.removeTorrent(torrentId.toString());
            setStatus(null);
            setTorrentId(null);
        } catch (error) {
            toast.error(`Failed to remove source: ${error instanceof Error ? error.message : "Unknown error"}`);
            setStatus(previous);
        }
    };

    if (status && status !== "loading" && !torrentId) {
        return (
            <span
                className={cn(
                    SLOT,
                    "inline-flex items-center justify-center text-green-800 dark:text-green-500",
                    className
                )}
                title="Added to your files">
                <CheckIcon weight="bold" className="size-4" />
            </span>
        );
    }

    if (status === "cached" || status === "added" || status === "removing") {
        return (
            <ButtonGroup className={cn(SLOT, className)}>
                {status === "added" ? (
                    <ButtonGroupText className="flex-1 justify-center">
                        <HardDrivesIcon className="animate-pulse" />
                        Downloading
                    </ButtonGroupText>
                ) : (
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-full flex-1"
                        onClick={() => router.push(`/files?q=id:${torrentId}`)}>
                        <FolderIcon />
                        View
                    </Button>
                )}
                <Button
                    variant="outline"
                    size="icon-sm"
                    className="h-full text-destructive"
                    aria-label="Remove from files"
                    disabled={status === "removing"}
                    onClick={() => handleRemove()}>
                    {status === "removing" ? <Spinner /> : <TrashIcon />}
                </Button>
            </ButtonGroup>
        );
    }

    return (
        <Button
            variant="outline"
            size="sm"
            className={cn(SLOT, className)}
            title="Add to your files"
            onClick={() => handleAdd()}
            disabled={status === "loading"}>
            {status === "loading" ? (
                <>
                    <Spinner />
                    Adding
                </>
            ) : (
                <>
                    <PlusIcon weight="bold" />
                    Add
                </>
            )}
        </Button>
    );
}

export type Tier = "uhd" | "fhd" | "hd" | "other";

export function resolutionTier(res?: string): Tier {
    const r = (res || "").toLowerCase();
    if (r.includes("2160") || r.includes("4320") || r.includes("4k") || r.includes("8k") || r.includes("uhd"))
        return "uhd";
    if (r.includes("1080")) return "fhd";
    if (r.includes("720")) return "hd";
    return "other";
}

const TIERS: { key: Tier; label: string; note: string }[] = [
    { key: "uhd", label: "4K", note: "Ultra HD" },
    { key: "fhd", label: "1080p", note: "Full HD" },
    { key: "hd", label: "720p", note: "HD" },
    { key: "other", label: "Other", note: "Everything else" },
];

/** Cached first, then the better release, then the bigger file */
function bestFirst(a: AddonSource, b: AddonSource) {
    const cachedDiff = Number(!!b.isCached) - Number(!!a.isCached);
    if (cachedDiff !== 0) return cachedDiff;
    const byQuality = getSourceQualityIndex(a.quality) - getSourceQualityIndex(b.quality);
    if (byQuality !== 0) return byQuality;
    return parseSize(b.size) - parseSize(a.size);
}

const SIZE_UNITS: Record<string, number> = { KB: 1e-6, MB: 1e-3, GB: 1, TB: 1e3 };

function parseSize(size?: string): number {
    const match = size?.match(/([\d.]+)\s*([KMGT]i?B)/i);
    if (!match) return 0;
    return Number(match[1]) * (SIZE_UNITS[match[2].replace("i", "").toUpperCase()] ?? 0);
}

const getFormats = (source: AddonSource) => detectFormats(`${source.title} ${source.description ?? ""}`).join(", ");

const sourceKey = (source: AddonSource) => `${source.addonId}-${source.url}`;

/** Releases that agree on these are the same choice, whichever addon served them */
const variantKey = (source: AddonSource) =>
    source.quality || source.size
        ? `${source.quality ?? ""}-${source.size ?? ""}-${Number(!!source.isCached)}`
        : source.title;

function QuickPlayFrame({ controls, action, detail }: { controls: ReactNode; action: ReactNode; detail: ReactNode }) {
    return (
        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_14rem] sm:gap-x-8 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">{controls}</div>
            <div className="flex flex-col gap-2 sm:row-span-2">{action}</div>
            <div className="min-w-0 space-y-1">{detail}</div>
        </div>
    );
}

export function QuickPlaySkeleton() {
    return (
        <QuickPlayFrame
            controls={
                <>
                    <Skeleton className="h-9 w-44 rounded-full" />
                    <Skeleton className="h-9 w-full rounded-md sm:w-64" />
                </>
            }
            action={
                <>
                    <Skeleton className="h-11 w-full rounded-sm" />
                    <Skeleton className="h-11 w-full rounded-sm" />
                </>
            }
            detail={
                <>
                    <Skeleton className="h-4.5 w-4/5" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-10 w-3/5" />
                </>
            }
        />
    );
}

export function SimpleSources({ sources, request }: { sources: AddonSource[]; request: StreamingRequest }) {
    const [pickedTier, setPickedTier] = useState<Tier | null>(null);
    const [pickedKey, setPickedKey] = useState<string | null>(null);
    const streamingSettings = useSettingsStore((s) => s.settings.streaming);

    const pinned = useRef<AddonSource | null>(null);
    const best = useMemo(() => selectBestSource(sources, streamingSettings).source, [sources, streamingSettings]);
    // Pinned so a late-arriving addon cannot re-point Play at a source the user never read
    if (best && !pinned.current) pinned.current = best;
    const preferred = pinned.current;

    const tiers = useMemo(() => {
        const byTier = new Map<Tier, AddonSource[]>();
        for (const source of sources) {
            if (!source.url && !source.magnet) continue;
            const tier = resolutionTier(source.resolution);
            byTier.set(tier, [...(byTier.get(tier) ?? []), source]);
        }
        return TIERS.filter((t) => byTier.has(t.key)).map((t) => {
            const seen = new Map<string, AddonSource>();
            for (const source of (byTier.get(t.key) as AddonSource[]).sort(bestFirst)) {
                const variant = variantKey(source);
                if (!seen.has(variant)) seen.set(variant, source);
            }
            return { ...t, releases: Array.from(seen.values()) };
        });
    }, [sources]);

    const preferredTier = preferred && resolutionTier(preferred.resolution);
    const tier =
        tiers.find((t) => t.key === pickedTier) ??
        tiers.find((t) => t.key === preferredTier) ??
        tiers.find((t) => t.releases[0].isCached) ??
        tiers[0];

    const preferredRelease =
        preferred && tier?.key === preferredTier
            ? tier.releases.find((r) => variantKey(r) === variantKey(preferred))
            : undefined;
    const active = tier?.releases.find((r) => variantKey(r) === pickedKey) ?? preferredRelease ?? tier?.releases[0];

    if (!tier || !active) return null;

    const formats = getFormats(active);
    const releaseItems = tier.releases.map((release) => ({
        value: variantKey(release),
        label: (
            <span className="flex items-center gap-1.5">
                {release.isCached && <LightningIcon className="size-3 text-green-800 dark:text-green-500" />}
                <span>{release.quality ?? "Standard"}</span>
                {release.size && <span className="tabular-nums text-muted-foreground">{release.size}</span>}
            </span>
        ),
    }));

    return (
        <QuickPlayFrame
            controls={
                <>
                    {/* Runs to the card's edges, with room for the focus ring */}
                    <div className="-mx-4 -my-1 min-w-0 scroll-px-4 overflow-x-auto overscroll-x-contain scrollbar-none">
                        <ToggleGroup
                            spacing={1}
                            className="w-max px-4 py-1"
                            aria-label="Quality"
                            value={[tier.key]}
                            onValueChange={([value]) => {
                                if (!value) return;
                                setPickedTier(value as Tier);
                                setPickedKey(null);
                            }}>
                            {tiers.map(({ key, label, releases }) => (
                                <ToggleGroupItem
                                    key={key}
                                    value={key}
                                    className="rounded-full bg-secondary px-4 aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                                    {releases[0].isCached && (
                                        <LightningIcon className="size-3 text-green-800 in-aria-pressed:text-green-500 dark:text-green-500 dark:in-aria-pressed:text-green-800" />
                                    )}
                                    <span className="tabular-nums">{label}</span>
                                </ToggleGroupItem>
                            ))}
                        </ToggleGroup>
                    </div>

                    <Select items={releaseItems} value={variantKey(active)} onValueChange={setPickedKey}>
                        <SelectTrigger
                            aria-label="Release"
                            className="w-full sm:w-auto sm:min-w-56 *:data-[slot=select-value]:truncate">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent
                            alignItemWithTrigger={false}
                            className="max-h-[min(20rem,var(--available-height))] w-auto min-w-(--anchor-width) max-w-[calc(100vw-1.5rem)]">
                            <SelectGroup>
                                {releaseItems.map(({ value, label }) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </>
            }
            action={
                <>
                    {active.url && (
                        <Button
                            size="lg"
                            className="w-full"
                            onClick={() => useStreamingStore.getState().playSource(active, request)}>
                            <PlayIcon />
                            Play {active.size ? `(${active.size})` : `(${tier.label})`}
                        </Button>
                    )}
                    <AddSourceButton
                        key={sourceKey(active)}
                        magnet={active.magnet}
                        url={active.url}
                        className="h-11 w-full"
                    />
                </>
            }
            detail={
                <>
                    <p className="text-sm font-medium leading-snug wrap-break-word">{active.title}</p>
                    {formats && <p className="text-xs">{formats}</p>}
                    <p className="text-xs text-muted-foreground">{active.addonName}</p>
                    {active.description && (
                        <p className="text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap wrap-break-word">
                            {active.description}
                        </p>
                    )}
                </>
            }
        />
    );
}

export const SourceRow = memo(function SourceRow({
    source,
    request,
}: {
    source: AddonSource;
    request: StreamingRequest;
}) {
    const tier = resolutionTier(source.resolution);
    const formats = getFormats(source);
    const resolutionLabel = source.resolution || TIERS.find((t) => t.key === tier)?.label;

    return (
        <Item className="gap-3 rounded-none border-b-border/40 p-4 last:border-b-transparent max-sm:flex-col max-sm:items-stretch sm:flex-nowrap sm:gap-6 sm:px-5">
            <ItemContent className="gap-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-sm tabular-nums">
                    <span className="font-semibold">{resolutionLabel}</span>
                    {source.quality && <span>{source.quality}</span>}
                    {source.size && <span>{source.size}</span>}
                    {formats && <span className="text-muted-foreground">{formats}</span>}
                    {source.isCached && (
                        <span className="inline-flex items-center gap-1 text-green-800 dark:text-green-500">
                            <LightningIcon className="size-3.5" aria-hidden />
                            Cached
                        </span>
                    )}
                </div>
                <p className="text-sm leading-snug wrap-break-word">{source.title}</p>
                {source.description && (
                    <p className="text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap wrap-break-word">
                        {source.description}
                    </p>
                )}
                <p className="text-xs text-muted-foreground">{source.addonName}</p>
            </ItemContent>
            {(source.url || source.magnet) && (
                <ItemActions className="shrink-0">
                    {source.url && (
                        <Button
                            size="sm"
                            className="max-sm:flex-1"
                            onClick={() => useStreamingStore.getState().playSource(source, request)}>
                            <PlayIcon />
                            Play
                        </Button>
                    )}
                    <AddSourceButton magnet={source.magnet} url={source.url} className="max-sm:flex-1" />
                </ItemActions>
            )}
        </Item>
    );
});

function SourceRowSkeleton() {
    return (
        <div className="flex items-stretch gap-3 sm:gap-4 p-4 sm:px-5 border-b border-border/40 last:border-0">
            <div className="flex-1 space-y-2 py-0.5">
                <Skeleton className="h-2.5 w-1/3" />
                <Skeleton className="h-3.5 w-4/5" />
                <Skeleton className="h-2.5 w-1/4" />
            </div>
            <Skeleton className="hidden sm:block w-24 h-8 self-center" />
        </div>
    );
}

/** For a page still waiting for the title that its sources depend on */
export function SourcesSkeleton() {
    const quickPlay = useSettingsStore((s) => s.settings.quickPlay);

    return (
        <div className="space-y-3">
            <div className="flex h-8 items-center">
                <SectionDivider label="Sources" />
            </div>
            <Card className="gap-0 py-0">
                {quickPlay ? (
                    <QuickPlaySkeleton />
                ) : (
                    <>
                        <SourceRowSkeleton />
                        <SourceRowSkeleton />
                        <SourceRowSkeleton />
                    </>
                )}
            </Card>
        </div>
    );
}

export function Sources({ request, title, className, panelClassName }: SourcesProps) {
    const {
        data: sources,
        isLoading,
        failedAddons,
    } = useAddonSources({
        imdbId: request.imdbId,
        mediaType: request.type,
        tvParams: request.tvParams,
    });

    const quickPlay = useSettingsStore((s) => s.settings.quickPlay);
    const setSetting = useSettingsStore((s) => s.set);

    const [addonFilter, setAddonFilter] = useState("all");

    const addonNames = useMemo(() => {
        if (!sources?.length) return [];
        const seen = new Map<string, string>();
        for (const s of sources) {
            if (!seen.has(s.addonId)) seen.set(s.addonId, s.addonName);
        }
        return Array.from(seen, ([id, name]) => ({ id, name }));
    }, [sources]);
    const addonItems = [
        { value: "all", label: "All addons" },
        ...addonNames.map(({ id, name }) => ({ value: id, label: name })),
    ];

    const filtered = useMemo(
        () => (quickPlay || addonFilter === "all" ? sources : sources?.filter((s) => s.addonId === addonFilter)),
        [sources, addonFilter, quickPlay]
    );

    const view = quickPlay ? "quick" : "all";
    const total = filtered?.length ?? 0;
    const hasPickable = !!filtered?.some((s) => s.url || s.magnet);

    return (
        <Tabs
            value={view}
            onValueChange={(value) => setSetting("quickPlay", value === "quick")}
            className={cn("gap-3", className)}>
            <div className="flex min-h-8 items-center justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-x-3">
                    {title && <SectionDivider label={title} />}
                    {isLoading ? (
                        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Spinner className="size-3.5" />
                            Searching
                        </span>
                    ) : (
                        !quickPlay &&
                        total > 0 && (
                            <span className="text-sm text-muted-foreground tabular-nums">
                                {total === 1 ? "1 source" : `${total} sources`}
                            </span>
                        )
                    )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    {!quickPlay && addonNames.length > 1 && (
                        <Select
                            items={addonItems}
                            value={addonFilter}
                            onValueChange={(value) => value && setAddonFilter(value)}>
                            <SelectTrigger size="sm" className="w-32 sm:w-40" aria-label="Addon">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    {addonItems.map(({ value, label }) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    )}
                    {/* Touch areas reach 44px */}
                    <TabsList
                        aria-label="Source view"
                        className="group-data-horizontal/tabs:h-8 *:before:absolute *:before:inset-x-0 *:before:-inset-y-3">
                        <TabsTrigger value="quick" aria-label="Quick play picker" title="Quick play picker">
                            <MagicWandIcon className="size-3.5" />
                        </TabsTrigger>
                        <TabsTrigger value="all" aria-label="Every source" title="Every source">
                            <ListIcon weight="bold" className="size-3.5" />
                        </TabsTrigger>
                    </TabsList>
                </div>
            </div>

            <TabsContent value={view} render={<Card className={cn("gap-0 py-0", panelClassName)} />}>
                {quickPlay
                    ? hasPickable && <SimpleSources sources={filtered ?? []} request={request} />
                    : filtered?.map((source, index) => (
                          <SourceRow
                              key={`${source.addonId}-${source.url || index}`}
                              source={source}
                              request={request}
                          />
                      ))}

                {isLoading &&
                    (quickPlay ? (
                        !hasPickable && <QuickPlaySkeleton />
                    ) : (
                        <>
                            <SourceRowSkeleton />
                            <SourceRowSkeleton />
                            <SourceRowSkeleton />
                        </>
                    ))}

                {!isLoading && (quickPlay ? !hasPickable : filtered?.length === 0) && (
                    <Empty>
                        <EmptyHeader>
                            <EmptyTitle>Nothing to play yet</EmptyTitle>
                            <EmptyDescription>
                                {quickPlay
                                    ? "Try again in a moment, or add addons in settings"
                                    : "Configure stream-capable addons in settings"}
                            </EmptyDescription>
                        </EmptyHeader>
                    </Empty>
                )}

                {!isLoading && failedAddons.length > 0 && (
                    <Alert variant="destructive" className="rounded-none border-x-0 border-b-0">
                        <WarningIcon />
                        <AlertTitle>Could not reach {failedAddons.join(", ")}</AlertTitle>
                    </Alert>
                )}
            </TabsContent>
        </Tabs>
    );
}
