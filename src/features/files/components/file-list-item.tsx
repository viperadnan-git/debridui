"use client";

import { Lock } from "lucide-react";
import { memo } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTouchSelect } from "@/features/files/hooks/use-touch-select";
import type { DebridFile } from "@/lib/debrid/types";
import { cn, formatRelativeTime, formatSize, formatSpeed } from "@/lib/utils";
import { FileStatusBadge } from "./file-status-badge";

interface FileListItemProps {
    file: DebridFile;
    isSelected: boolean | "indeterminate";
    canExpand: boolean;
    isExpanded: boolean;
    /** `range` when Shift is held: everything since the last toggled row follows this one */
    onToggleSelect: (range: boolean) => void;
    onToggleExpand: () => void;
    className?: string;
}

export const FILE_CHECKBOX =
    "data-checked:border-brand data-checked:bg-brand data-checked:text-brand-foreground dark:data-checked:bg-brand data-[state=indeterminate]:border-brand data-[state=indeterminate]:bg-brand data-[state=indeterminate]:text-brand-foreground";

/** Shared with the skeleton */
export const FILE_ROW = "flex items-center gap-2.5 px-3 py-1.5 md:py-2";

const PAUSED_PROGRESS = { fill: "bg-foreground/5", text: "text-muted-foreground" };
const ACTIVE_PROGRESS = { fill: "bg-brand/15", text: "text-brand-text" };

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
                <span>{formatSize(downloaded)} done</span>
            </>
        );
    }

    if (status === "uploading" && uploaded !== undefined) {
        return (
            <>
                <span>{formattedSize}</span>
                <span className="text-muted-foreground/60">·</span>
                <span>{formatSize(uploaded)} sent</span>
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
                        <TooltipTrigger asChild>
                            <span className="text-brand-text">{formatSpeed(downloadSpeed)}</span>
                        </TooltipTrigger>
                        <TooltipContent>Download speed</TooltipContent>
                    </Tooltip>
                </>
            )}
            {showUploadSpeed && (
                <>
                    <span className="text-muted-foreground/60">·</span>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <span className="text-brand-text">{formatSpeed(uploadSpeed)}</span>
                        </TooltipTrigger>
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
        <Tooltip delayDuration={2000}>
            <TooltipTrigger asChild>
                <span className="cursor-pointer">{formatRelativeTime(date)}</span>
            </TooltipTrigger>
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
    isExpanded,
    onToggleSelect,
    onToggleExpand,
    className,
}: FileListItemProps) {
    const touchSelect = useTouchSelect(() => onToggleSelect(false));
    const showProgress = !!file.progress && file.status !== "completed";
    const progressStyle = file.status === "paused" ? PAUSED_PROGRESS : ACTIVE_PROGRESS;

    return (
        <>
            {/* biome-ignore lint/a11y/noStaticElementInteractions: row click is a mouse convenience; the expand button below is the keyboard target, and its clicks land here */}
            <div
                data-file-id={file.id}
                className={cn(
                    FILE_ROW,
                    "relative isolate border-b border-border/50 transition-colors duration-200 data-menu-open:bg-foreground/5 max-md:select-none",
                    canExpand && "cursor-pointer hover:bg-foreground/5",
                    isExpanded && "bg-secondary hover:bg-secondary",
                    isSelected === "indeterminate" && "bg-brand/5",
                    isSelected === true && "bg-brand/10 hover:bg-brand/15",
                    className
                )}
                // Shift-click would also select the text in between
                onMouseDown={(e) => e.shiftKey && e.preventDefault()}
                onClick={(e) => {
                    if (e.shiftKey) onToggleSelect(true);
                    else if (canExpand) onToggleExpand();
                }}
                {...touchSelect}>
                {showProgress && file.progress! < 100 && (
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
                        checked={isSelected}
                        className={FILE_CHECKBOX}
                        onCheckedChange={() => onToggleSelect(false)}
                        onClick={(e) => {
                            e.stopPropagation();
                            if (!e.shiftKey) return;
                            e.preventDefault();
                            onToggleSelect(true);
                        }}
                        aria-label={`Select ${file.name}`}
                    />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex flex-col gap-0.5">
                        <div className="flex min-h-5 justify-between gap-2">
                            {canExpand ? (
                                <button
                                    type="button"
                                    aria-expanded={isExpanded}
                                    aria-controls={`files-${file.id}`}
                                    title={file.name}
                                    // Closed rows all stay one height; opening one shows its full name
                                    className={cn(
                                        "cursor-pointer text-start text-sm/5 font-medium",
                                        isExpanded ? "wrap-anywhere" : "truncate"
                                    )}>
                                    {file.name}
                                </button>
                            ) : (
                                <div title={file.name} className="truncate text-sm/5 font-medium">
                                    {file.name}
                                </div>
                            )}
                            <div className="flex h-5 shrink-0 items-center gap-2">
                                {file.airlocked && (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Lock className="size-3.5 shrink-0 text-muted-foreground" />
                                        </TooltipTrigger>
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

                        <div className="flex h-4 items-center gap-1 overflow-hidden whitespace-nowrap text-xs text-muted-foreground tabular-nums md:gap-2">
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
            </div>
        </>
    );
});
