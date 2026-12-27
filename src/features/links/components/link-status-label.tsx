import {
    CheckCircleIcon,
    ClockIcon,
    DownloadSimpleIcon,
    LightningIcon,
    WarningOctagonIcon,
    XCircleIcon,
} from "@phosphor-icons/react/ssr";
import { memo, type ReactNode } from "react";
import type { WebDownloadStatus } from "@/lib/debrid/types";
import { cn } from "@/lib/utils";

const statusConfig: Record<WebDownloadStatus, { icon: ReactNode; label: string; text: string }> = {
    pending: { icon: <ClockIcon weight="fill" />, label: "Pending", text: "text-slate-600 dark:text-slate-400" },
    processing: {
        icon: <DownloadSimpleIcon weight="bold" />,
        label: "Processing",
        text: "text-blue-700 dark:text-blue-400",
    },
    completed: { icon: <CheckCircleIcon weight="fill" />, label: "Ready", text: "text-green-800 dark:text-green-400" },
    cached: { icon: <LightningIcon weight="fill" />, label: "Cached", text: "text-emerald-800 dark:text-emerald-400" },
    failed: { icon: <WarningOctagonIcon weight="fill" />, label: "Failed", text: "text-red-700 dark:text-red-400" },
    expired: { icon: <XCircleIcon weight="fill" />, label: "Expired", text: "text-gray-600 dark:text-gray-400" },
};

export const LinkStatusLabel = memo(function LinkStatusLabel({ status }: { status: WebDownloadStatus }) {
    const config = statusConfig[status];

    return (
        <span className={cn("inline-flex items-center gap-1 font-medium shrink-0 [&_svg]:size-3.5", config.text)}>
            {config.icon}
            {config.label}
        </span>
    );
});
