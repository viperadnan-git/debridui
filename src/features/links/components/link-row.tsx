"use client";

import { ArrowClockwiseIcon, CopyIcon, DownloadSimpleIcon, EyeIcon, PlayCircleIcon } from "@phosphor-icons/react";
import { memo, type ReactNode, useState } from "react";
import { SkeletonText } from "@/components/skeletons";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useLinkActions, useRunLinkAction } from "@/features/links/hooks/use-link-actions";
import { canRetry, hostOf, isReady } from "@/features/links/utils/link";
import { useTouchSelect } from "@/hooks/use-touch-select";
import type { WebDownload } from "@/lib/debrid/types";
import { cn, formatSize } from "@/lib/utils";
import { LinkDetails } from "./link-details";
import { LinkStatusLabel } from "./link-status-label";

interface LinkRowProps {
    download: WebDownload;
    isSelected: boolean;
    onToggleSelect: (id: string) => void;
}

// The measures of a row on Files
const LINK_ROW = "flex items-center gap-2.5 border-b border-hairline px-3 py-1.5 md:px-4 md:py-2";
// Phones put the actions beside the details, so the name gets the full width; md+ centers them on the row
const LINK_GRID = "grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-0.5";
const LINK_ACTIONS = "col-start-2 row-start-2 flex items-center md:row-span-2 md:row-start-1";

function IconAction({
    icon,
    label,
    busy,
    ...props
}: { icon: ReactNode; label: string; busy: boolean } & React.ComponentProps<typeof Button>) {
    return (
        <Button
            variant="ghost"
            size="icon"
            title={label}
            aria-label={label}
            className="text-muted-foreground hover:text-foreground md:size-8"
            {...props}>
            {busy ? <Spinner /> : icon}
        </Button>
    );
}

const Dot = () => <span className="text-muted-foreground/60">·</span>;

function LinkMeta({ download, showProgress }: { download: WebDownload; showProgress: boolean }) {
    const host = download.host ?? hostOf(download.originalLink);

    return (
        <div className="flex h-7 min-w-0 items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground tabular-nums md:h-4 md:text-[13px]/4">
            <LinkStatusLabel status={download.status} />
            {showProgress && (
                <>
                    <Dot />
                    <span className="text-foreground/70">{Math.round(download.progress ?? 0)}%</span>
                </>
            )}
            {!!download.size && (
                <>
                    <Dot />
                    <span className="shrink-0">{formatSize(download.size)}</span>
                </>
            )}
            {(download.error || host) && (
                <>
                    <Dot />
                    <span className={cn("truncate", download.error && "text-destructive")}>
                        {download.error || host}
                    </span>
                </>
            )}
        </div>
    );
}

function LinkRowActions({ download }: { download: WebDownload }) {
    const { canPreview, usesExternalPlayer } = useLinkActions();
    const { busy, run } = useRunLinkAction(download);
    const external = usesExternalPlayer(download);

    return (
        <div data-actions className={cn(LINK_ACTIONS, "-my-1 -mr-1.5 md:-my-1.5 md:gap-0.5")}>
            {canRetry(download) && (
                <IconAction
                    icon={<ArrowClockwiseIcon weight="bold" />}
                    label="Retry"
                    busy={busy === "retry"}
                    disabled={!!busy}
                    onClick={run("retry")}
                />
            )}
            {isReady(download) && (
                <>
                    {canPreview(download) && (
                        <IconAction
                            icon={external ? <PlayCircleIcon /> : <EyeIcon />}
                            label={external ? "Play" : "Preview"}
                            busy={busy === "preview"}
                            disabled={!!busy}
                            onClick={run("preview")}
                        />
                    )}
                    <IconAction
                        icon={<CopyIcon />}
                        label="Copy link"
                        busy={busy === "copy"}
                        disabled={!!busy}
                        onClick={run("copy")}
                    />
                    <IconAction
                        icon={<DownloadSimpleIcon weight="bold" />}
                        label="Download"
                        busy={busy === "download"}
                        disabled={!!busy}
                        onClick={run("download")}
                    />
                </>
            )}
        </div>
    );
}

/** As on Files: the row never changes, and a click on it opens one panel below */
export const LinkRow = memo(function LinkRow({ download, isSelected, onToggleSelect }: LinkRowProps) {
    const [isOpen, setIsOpen] = useState(false);
    const touchSelect = useTouchSelect(() => onToggleSelect(download.id));
    const showProgress = download.status === "processing" && download.progress !== undefined;

    return (
        // The trigger's click reaches the row, which toggles
        <Collapsible open={isOpen}>
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: the name is the keyboard target */}
            {/* biome-ignore lint/a11y/noStaticElementInteractions: row click is a mouse convenience; the name is the keyboard target */}
            <div
                data-download-id={download.id}
                data-row={0}
                className={cn(
                    LINK_ROW,
                    "relative isolate cursor-pointer transition-colors duration-200 hover:bg-fill data-menu-open:bg-fill has-focus-visible:bg-fill max-md:select-none",
                    isSelected && "mobile-touch:bg-brand/10"
                )}
                onClick={(e) => {
                    // A disabled button lets its click through, so the whole group counts
                    if (!(e.target as Element).closest("[data-actions], [data-select]")) setIsOpen(!isOpen);
                }}
                {...touchSelect}>
                {showProgress && (
                    <div
                        aria-hidden
                        className="absolute inset-y-0 left-0 -z-10 bg-blue-500/15 transition-[width] duration-500 ease-out"
                        style={{ width: `${download.progress}%` }}
                    />
                )}
                <div data-select className="shrink-0 mobile-touch:not-focus-within:sr-only">
                    <Checkbox
                        checked={isSelected}
                        variant="brand"
                        onCheckedChange={() => onToggleSelect(download.id)}
                        aria-label={`Select ${download.name}`}
                    />
                </div>

                <div className={LINK_GRID}>
                    <CollapsibleTrigger
                        data-row-open
                        title={download.name}
                        className="col-span-2 truncate text-start text-sm/5 font-medium md:col-span-1 md:text-[15px]/5">
                        {download.name}
                    </CollapsibleTrigger>
                    <LinkMeta download={download} showProgress={showProgress} />
                    <LinkRowActions download={download} />
                </div>
            </div>
            <CollapsibleContent className="border-b border-hairline bg-background">
                <LinkDetails download={download} />
            </CollapsibleContent>
        </Collapsible>
    );
});

export function LinkRowSkeleton() {
    return (
        <div className={LINK_ROW}>
            <Skeleton className="size-4 shrink-0 rounded-[5px] mobile-touch:hidden" />
            <div className={LINK_GRID}>
                <SkeletonText className="col-span-2 w-2/3 text-sm/5 md:col-span-1 md:text-[15px]/5" />
                <SkeletonText className="w-40 text-xs max-md:leading-7 md:text-[13px]/4" />
                <div className={LINK_ACTIONS}>
                    <Skeleton className="h-5 w-20" />
                </div>
            </div>
        </div>
    );
}
