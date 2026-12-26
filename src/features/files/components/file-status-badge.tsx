import {
    CheckCircleIcon,
    ClockIcon,
    DownloadSimpleIcon,
    InfoIcon,
    PauseIcon,
    UploadSimpleIcon,
    WarningOctagonIcon,
    XCircleIcon,
} from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";
import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import type { DebridFileStatus } from "@/lib/debrid/types";

// Unified color palette for status indicators
// Semantic colors with background, border, and text in one definition
const statusStyles = {
    slate: "bg-slate-500/10 border-slate-500/20 text-slate-600 dark:text-slate-400",
    blue: "bg-blue-500/10 border-blue-500/20 text-blue-700 dark:text-blue-400",
    emerald: "bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-400",
    amber: "bg-amber-500/10 border-amber-500/20 text-amber-800 dark:text-amber-400",
    green: "bg-green-500/10 border-green-500/20 text-green-800 dark:text-green-400",
    sky: "bg-sky-500/10 border-sky-500/20 text-sky-700 dark:text-sky-400",
    red: "bg-red-500/10 border-red-500/20 text-red-700 dark:text-red-400",
    violet: "bg-violet-500/10 border-violet-500/20 text-violet-700 dark:text-violet-400",
    gray: "bg-gray-500/10 border-gray-500/20 text-gray-600 dark:text-gray-400",
} as const;

type StatusColor = keyof typeof statusStyles;

interface StatusConfig {
    icon: ReactNode;
    color: StatusColor;
    name: string;
}

const statusConfig: Record<DebridFileStatus, StatusConfig> = {
    waiting: { icon: <ClockIcon weight="fill" />, color: "slate", name: "Waiting" },
    downloading: { icon: <DownloadSimpleIcon weight="bold" />, color: "blue", name: "Downloading" },
    seeding: { icon: <UploadSimpleIcon weight="bold" />, color: "emerald", name: "Seeding" },
    paused: { icon: <PauseIcon weight="fill" />, color: "amber", name: "Paused" },
    completed: { icon: <CheckCircleIcon weight="fill" />, color: "green", name: "Completed" },
    uploading: { icon: <UploadSimpleIcon weight="bold" />, color: "sky", name: "Uploading" },
    failed: { icon: <WarningOctagonIcon weight="fill" />, color: "red", name: "Failed" },
    processing: { icon: <ClockIcon weight="fill" />, color: "violet", name: "Processing" },
    inactive: { icon: <XCircleIcon weight="fill" />, color: "gray", name: "Inactive" },
    unknown: { icon: <InfoIcon weight="fill" />, color: "slate", name: "Unknown" },
};

export const FileStatusBadge = memo(function FileStatusBadge({
    status,
    hide,
}: {
    status: DebridFileStatus;
    hide?: DebridFileStatus;
}) {
    const config = statusConfig[status];
    if (!config) return null;
    if (hide && status === hide) return null;

    return (
        <Badge className={statusStyles[config.color]}>
            {config.icon}
            <span className="max-sm:sr-only">{config.name}</span>
        </Badge>
    );
});
