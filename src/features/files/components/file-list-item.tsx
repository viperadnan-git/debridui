"use client";

import { CaretDownIcon, LockIcon } from "@phosphor-icons/react";
import { memo, useContext } from "react";
import { Highlight } from "@/components/highlight";
import { SkeletonRepeat, SkeletonText } from "@/components/skeletons";
import { Checkbox } from "@/components/ui/checkbox";
import { CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TouchSelectingContext, useTouchSelect } from "@/hooks/use-touch-select";
import type { DebridFile } from "@/lib/debrid/types";
import { cn, formatRelativeTime, formatShortRelativeTime, formatSize, formatSpeed } from "@/lib/utils";
import { FileStatusBadge } from "./file-status-badge";

interface FileListItemProps {
    file: DebridFile;
    isSelected: boolean | "indeterminate";
    canExpand: boolean;
    /** `range` when Shift is held: the rows since the last toggled one follow, see `getShiftRange` */
    onToggleSelect: (range: boolean) => void;
    onToggleExpand: () => void;
    className?: string;
}

const FILE_ROW = "flex items-center gap-2.5 px-3 py-1.5 md:px-4 md:py-2";

// The colours of `FileStatusBadge`; a transfer that is not moving is grey
const DOWNLOAD = { fill: "bg-blue-500/15", text: "text-blue-700 dark:text-blue-400" };
const UPLOAD = { fill: "bg-green-500/15", text: "text-green-800 dark:text-green-400" };
const IDLE = { fill: "bg-fill", text: "text-muted-foreground" };
const TRANSFER_STYLES: Partial<Record<DebridFile["status"], typeof IDLE>> = {
    downloading: DOWNLOAD,
    uploading: UPLOAD,
    seeding: UPLOAD,
};

// Extracted sub-components for cleaner code and better readability
const SizeDisplay = memo(function SizeDisplay({
    status,
    size,
    downloaded,
    uploaded,
}: Pick<DebridFile, "status" | "size" | "downloaded" | "uploaded">) {
    const formattedSize = formatSize(size);

    if (status === "downloading" && downloaded !== undefined) {
        return (
            <>
                <span>{formattedSize}</span>
                <span className="text-muted-foreground/60">·</span>
                <span>{formatSize(downloaded)}</span>
            </>
        );
    }

    if (status === "uploading" && uploaded !== undefined) {
        return (
            <>
                <span>{formattedSize}</span>
                <span className="text-muted-foreground/60">·</span>
                <span>{formatSize(uploaded)}</span>
            </>
        );
    }

    return <span>{formattedSize}</span>;
});

const TransferDetails = memo(function TransferDetails({
    status,
    peers,
    downloadSpeed,
    uploadSpeed,
    error,
}: Pick<DebridFile, "status" | "peers" | "downloadSpeed" | "uploadSpeed" | "error">) {
    const showPeers = status !== "completed" && !!peers;
    const showDownloadSpeed = status === "downloading" && !!downloadSpeed;
    const showUploadSpeed = status === "uploading" && !!uploadSpeed;

    if (!showPeers && !showDownloadSpeed && !showUploadSpeed && !error) {
        return null;
    }

    return (
        <>
            {showPeers && (
                <>
                    <span className="text-muted-foreground/60">·</span>
                    <span>{peers} peers</span>
                </>
            )}
            {showDownloadSpeed && (
                <>
                    <span className="text-muted-foreground/60">·</span>
                    <Tooltip>
                        <TooltipTrigger render={<span className={DOWNLOAD.text}>{formatSpeed(downloadSpeed)}</span>} />
                        <TooltipContent>Download speed</TooltipContent>
                    </Tooltip>
                </>
            )}
            {showUploadSpeed && (
                <>
                    <span className="text-muted-foreground/60">·</span>
                    <Tooltip>
                        <TooltipTrigger render={<span className={UPLOAD.text}>{formatSpeed(uploadSpeed)}</span>} />
                        <TooltipContent>Upload speed</TooltipContent>
                    </Tooltip>
                </>
            )}
            {error && (
                <>
                    <span className="text-muted-foreground/60">·</span>
                    <span className="truncate text-destructive">{error}</span>
                </>
            )}
        </>
    );
});

const TimeDisplay = memo(function TimeDisplay({
    status,
    completedAt,
    createdAt,
}: Pick<DebridFile, "status" | "completedAt" | "createdAt">) {
    const date = completedAt || createdAt;
    const label = status === "completed" ? "Completed" : "Added";

    return (
        <Tooltip>
            <TooltipTrigger
                delay={2000}
                render={
                    <span>
                        <span className="md:hidden">{formatShortRelativeTime(date)}</span>
                        <span className="max-md:hidden">{formatRelativeTime(date)}</span>
                    </span>
                }
            />
            <TooltipContent>
                {label} {date.toLocaleString()}
            </TooltipContent>
        </Tooltip>
    );
});

export const FileListItem = memo(function FileListItem({
    file,
    isSelected,
    canExpand,
    onToggleSelect,
    onToggleExpand,
    className,
}: FileListItemProps) {
    const touchSelect = useTouchSelect(() => onToggleSelect(false));
    const selecting = useContext(TouchSelectingContext);
    const showProgress = !!file.progress && file.status !== "completed";
    const progressStyle = TRANSFER_STYLES[file.status] ?? IDLE;

    return (
        <>
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: the expand button below is the keyboard target */}
            {/* biome-ignore lint/a11y/noStaticElementInteractions: row click is a mouse convenience; the expand button below is the keyboard target, and its clicks land here */}
            <div
                data-file-id={file.id}
                data-row={0}
                className={cn(
                    FILE_ROW,
                    "relative isolate border-b border-hairline transition-colors duration-200 data-menu-open:bg-fill has-focus-visible:bg-fill max-md:select-none",
                    canExpand && "cursor-pointer hover:bg-fill",
                    isSelected === "indeterminate" && "mobile-touch:bg-brand/5",
                    isSelected === true && "mobile-touch:bg-brand/10",
                    className
                )}
                onMouseDown={(e) => {
                    if (!e.shiftKey) return;
                    // It would also select the text in between; without it the focus stays on the row before
                    e.preventDefault();
                    e.currentTarget.querySelector<HTMLElement>("[role=checkbox]")?.focus();
                }}
                onClick={(e) => {
                    if (e.shiftKey) onToggleSelect(true);
                    else if (canExpand) onToggleExpand();
                }}
                {...touchSelect}>
                {showProgress && (file.progress ?? 0) < 100 && (
                    <div
                        aria-hidden
                        className={cn(
                            "absolute inset-y-0 left-0 -z-10 transition-[width] duration-500 ease-out",
                            progressStyle.fill
                        )}
                        style={{ width: `${file.progress}%` }}
                    />
                )}
                <div className="shrink-0 mobile-touch:not-focus-within:sr-only">
                    <Checkbox
                        checked={isSelected === true}
                        indeterminate={isSelected === "indeterminate"}
                        variant="brand"
                        onCheckedChange={() => onToggleSelect(false)}
                        onClick={(e) => {
                            e.stopPropagation();
                            if (!e.shiftKey) return;
                            e.preventBaseUIHandler();
                            onToggleSelect(true);
                        }}
                        aria-label={`Select ${file.name}`}
                    />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex flex-col gap-0.5">
                        <div className="flex min-h-5 justify-between gap-2">
                            {canExpand ? (
                                <CollapsibleTrigger
                                    data-row-open
                                    title={file.name}
                                    className="truncate text-start text-sm/5 font-medium md:text-[15px]/5">
                                    <Highlight>{file.name}</Highlight>
                                </CollapsibleTrigger>
                            ) : (
                                <div title={file.name} className="truncate text-sm/5 font-medium md:text-[15px]/5">
                                    <Highlight>{file.name}</Highlight>
                                </div>
                            )}
                            <div className="flex h-5 shrink-0 items-center gap-2">
                                {file.airlocked && (
                                    <Tooltip>
                                        <TooltipTrigger
                                            render={<LockIcon className="size-3.5 shrink-0 text-muted-foreground" />}
                                        />
                                        <TooltipContent>In Airlock — never removed for inactivity</TooltipContent>
                                    </Tooltip>
                                )}
                                {showProgress && (
                                    <span className={cn("text-xs font-medium tabular-nums", progressStyle.text)}>
                                        {Math.floor(file.progress ?? 0)}%
                                    </span>
                                )}
                                <FileStatusBadge status={file.status} hide="completed" />
                            </div>
                        </div>

                        <div className="flex h-4 items-center gap-1 overflow-hidden whitespace-nowrap text-xs text-muted-foreground tabular-nums md:gap-2 md:text-[13px]/4">
                            <SizeDisplay
                                status={file.status}
                                size={file.size}
                                downloaded={file.downloaded}
                                uploaded={file.uploaded}
                            />
                            <TransferDetails
                                status={file.status}
                                peers={file.peers}
                                downloadSpeed={file.downloadSpeed}
                                uploadSpeed={file.uploadSpeed}
                                error={file.error}
                            />
                            <span className="ml-auto" />
                            <TimeDisplay
                                status={file.status}
                                completedAt={file.completedAt}
                                createdAt={file.createdAt}
                            />
                        </div>
                    </div>
                </div>

                {/* While taps select, this is what opens the row */}
                {selecting && canExpand && (
                    <CollapsibleTrigger
                        data-tap-through
                        aria-label={`Files in ${file.name}`}
                        className="-my-1.5 -mr-3 md:-mr-4 -ml-2.5 hidden w-11 shrink-0 items-center justify-center self-stretch text-muted-foreground mobile-touch:flex">
                        <CaretDownIcon
                            weight="bold"
                            className="size-4 transition-transform duration-200 in-data-panel-open:rotate-180"
                        />
                    </CollapsibleTrigger>
                )}
            </div>
        </>
    );
});

function FileRowSkeleton() {
    return (
        <div className={cn(FILE_ROW, "border-b border-hairline bg-card")}>
            <Skeleton className="size-4 shrink-0 rounded-[5px] mobile-touch:hidden" />
            <div className="min-w-0 flex-1 space-y-0.5">
                <SkeletonText className="w-2/3 text-sm/5 md:text-[15px]/5" />
                <div className="flex justify-between text-xs md:text-[13px]/4">
                    <SkeletonText className="w-14" />
                    <SkeletonText className="w-24" />
                </div>
            </div>
        </div>
    );
}

export function FileListLoading() {
    return (
        <SkeletonRepeat count={8}>
            <FileRowSkeleton />
        </SkeletonRepeat>
    );
}
