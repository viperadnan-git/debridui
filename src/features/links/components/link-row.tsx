"use client";

import {
    ArrowClockwiseIcon,
    CopyIcon,
    DownloadSimpleIcon,
    EyeIcon,
    LockIcon,
    LockOpenIcon,
    PlayCircleIcon,
    TrashIcon,
} from "@phosphor-icons/react";
import { memo, type ReactNode, useRef, useState } from "react";
import { EXPLORER_CHECKBOX } from "@/components/explorer-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Item } from "@/components/ui/item";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { type LinkAction, useLinkActions } from "@/features/links/hooks/use-link-actions";
import { useTouchSelect } from "@/hooks/use-touch-select";
import type { WebDownload } from "@/lib/debrid/types";
import { cn, formatSize } from "@/lib/utils";
import { animateHeight } from "@/lib/utils/animate-height";
import { LinkStatusLabel } from "./link-status-label";

interface LinkRowProps {
    download: WebDownload;
    isSelected: boolean;
    onToggleSelect: (id: string) => void;
}

const ROW =
    "flex-nowrap items-start gap-2.5 rounded-none border-0 border-b border-border/50 last:border-b-0 hover:bg-foreground/5 data-menu-open:bg-foreground/5";

function hostOf(url: string) {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return undefined;
    }
}

function IconAction({
    icon,
    label,
    busy,
    className,
    ...props
}: { icon: ReactNode; label: string; busy: boolean } & React.ComponentProps<typeof Button>) {
    return (
        <Button
            variant="ghost"
            size="icon"
            title={label}
            aria-label={label}
            className={cn("size-8 text-muted-foreground hover:text-foreground", className)}
            {...props}>
            {busy ? <Spinner /> : icon}
        </Button>
    );
}

export const LinkRow = memo(function LinkRow({ download, isSelected, onToggleSelect }: LinkRowProps) {
    const touchSelect = useTouchSelect(() => onToggleSelect(download.id));
    const [busy, setBusy] = useState<LinkAction | null>(null);
    const [errorExpanded, setErrorExpanded] = useState(false);
    const errorRef = useRef<HTMLSpanElement>(null);
    const { actions, supportsAirlock, canPreview, usesExternalPlayer } = useLinkActions();

    const isReady = download.status === "completed" || download.status === "cached";
    const isFailed = download.status === "failed";
    const showProgress = download.status === "processing" && download.progress !== undefined;
    const host = download.host ?? hostOf(download.originalLink);
    const external = usesExternalPlayer(download);

    const run = (action: LinkAction) => async () => {
        setBusy(action);
        await actions[action](download);
        setBusy(null);
    };

    const isFetchingLink = busy === "copy" || busy === "download" || busy === "preview";

    return (
        <Item
            size="xs"
            data-download-id={download.id}
            className={cn(ROW, "max-md:select-none", isSelected && "mobile-touch:bg-brand/10")}
            {...touchSelect}>
            <div className="mt-0.5 shrink-0 mobile-touch:not-focus-within:sr-only">
                <Checkbox
                    checked={isSelected}
                    className={EXPLORER_CHECKBOX}
                    onCheckedChange={() => onToggleSelect(download.id)}
                    aria-label={`Select ${download.name}`}
                />
            </div>

            {/* Mobile: name spans full width, actions share the meta row. sm+: actions span name + meta rows */}
            <div className="flex-1 min-w-0 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
                <p
                    className="col-span-2 sm:col-span-1 text-sm font-medium leading-snug line-clamp-2 wrap-break-word"
                    title={download.name}>
                    {download.name}
                </p>

                <div className="col-start-1 flex items-center gap-1.5 min-w-0 text-xs text-muted-foreground">
                    <LinkStatusLabel status={download.status} />
                    {showProgress && (
                        <>
                            <span className="text-muted-foreground/60">·</span>
                            <span className="tabular-nums text-foreground/70">{Math.round(download.progress!)}%</span>
                        </>
                    )}
                    {download.size ? (
                        <>
                            <span className="text-muted-foreground/60">·</span>
                            <span className="tabular-nums shrink-0">{formatSize(download.size)}</span>
                        </>
                    ) : null}
                    {host && (
                        <>
                            <span className="text-muted-foreground/60">·</span>
                            <Button
                                variant="link"
                                onClick={run("copyOriginal")}
                                title={download.originalLink}
                                className="h-auto min-w-0 shrink rounded-sm p-0 text-xs font-normal text-muted-foreground hover:text-foreground">
                                <span className="truncate">{host}</span>
                            </Button>
                        </>
                    )}
                </div>

                <div className="row-start-2 col-start-2 sm:row-start-1 sm:row-span-2 flex items-center gap-0.5 -my-1 -mr-1.5">
                    {isFailed && download.originalLink && (
                        <IconAction
                            icon={<ArrowClockwiseIcon weight="bold" />}
                            label="Retry"
                            busy={busy === "retry"}
                            disabled={busy === "retry"}
                            onClick={run("retry")}
                        />
                    )}
                    {isReady && (
                        <>
                            {canPreview(download) && (
                                <IconAction
                                    icon={external ? <PlayCircleIcon /> : <EyeIcon />}
                                    label={external ? "Play" : "Preview"}
                                    busy={busy === "preview"}
                                    disabled={isFetchingLink}
                                    onClick={run("preview")}
                                />
                            )}
                            <IconAction
                                icon={<CopyIcon />}
                                label="Copy link"
                                busy={busy === "copy"}
                                disabled={isFetchingLink}
                                onClick={run("copy")}
                            />
                            <IconAction
                                icon={<DownloadSimpleIcon weight="bold" />}
                                label="Download"
                                busy={busy === "download"}
                                disabled={isFetchingLink}
                                onClick={run("download")}
                            />
                            {supportsAirlock && (
                                <IconAction
                                    icon={download.airlocked ? <LockIcon /> : <LockOpenIcon />}
                                    label={download.airlocked ? "Remove from Airlock" : "Add to Airlock"}
                                    busy={busy === "airlock"}
                                    disabled={busy === "airlock"}
                                    onClick={run("airlock")}
                                    className={cn(download.airlocked && "text-foreground")}
                                />
                            )}
                        </>
                    )}
                    <IconAction
                        icon={<TrashIcon />}
                        label="Remove"
                        busy={busy === "delete"}
                        disabled={busy === "delete"}
                        onClick={run("delete")}
                        className="hover:text-destructive"
                    />
                </div>

                {download.error && (
                    <Button
                        variant="link"
                        onClick={() => animateHeight(errorRef.current, () => setErrorExpanded(!errorExpanded))}
                        aria-expanded={errorExpanded}
                        className="col-span-2 h-auto min-w-0 justify-start rounded-sm p-0 text-left text-xs font-normal whitespace-normal text-destructive sm:col-span-1">
                        <span
                            ref={errorRef}
                            className={cn("overflow-hidden wrap-anywhere", !errorExpanded && "line-clamp-1")}>
                            {download.error}
                        </span>
                    </Button>
                )}

                {showProgress && (
                    <Progress
                        value={download.progress ?? null}
                        aria-label={`Progress of ${download.name}`}
                        className="col-span-2 mt-1 sm:col-span-1"
                    />
                )}
            </div>
        </Item>
    );
});

export function LinkRowSkeleton() {
    return (
        <Item size="xs" className={ROW}>
            <Skeleton className="size-4 rounded-sm mt-0.5 mobile-touch:hidden" />
            <div className="flex-1 min-w-0 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
                <div className="col-span-2 flex h-[1lh] items-center text-sm leading-snug sm:col-span-1">
                    <Skeleton className="h-4 w-3/4" />
                </div>
                <div className="col-start-1 flex h-4.5 items-center">
                    <Skeleton className="h-3 w-40" />
                </div>
                <div className="row-start-2 col-start-2 sm:row-start-1 sm:row-span-2 flex items-center gap-0.5 -my-1 -mr-1.5">
                    <Skeleton className="size-8 rounded-md" />
                    <Skeleton className="size-8 rounded-md" />
                    <Skeleton className="size-8 rounded-md" />
                </div>
            </div>
        </Item>
    );
}
