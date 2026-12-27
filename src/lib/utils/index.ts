import { differenceInYears, formatDistanceToNow, formatDistanceToNowStrict, formatDuration, parseISO } from "date-fns";
import { del } from "idb-keyval";
import { toast } from "sonner";
import { ACCOUNT_TYPE_LABELS, CORS_PROXY_URL, EXTENSION_TO_FILE_TYPE, STREAMING_STORAGE_KEY } from "@/lib/constants";
import type { DebridLinkInfo } from "@/lib/debrid/types";
import { queryClient } from "@/lib/query-client";
import type { AccountType } from "@/lib/schemas";
import { FileType } from "@/types";

export const clearAppCache = async () => {
    // First, so a save still waiting has nothing left to write
    queryClient.clear();
    await del("DEBRIDUI_CACHE");
    if (typeof window !== "undefined") {
        localStorage.removeItem(STREAMING_STORAGE_KEY);
    }
};

export { cn } from "cn";

export const formatSize = (bytes: number | undefined) => {
    if (!bytes) return "0 B";
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${parseFloat((bytes / 1024 ** i).toFixed(2))} ${sizes[i]}`;
};

/** Up to two initials from a display name, for avatar fallbacks. */
export const getInitials = (name: string) =>
    name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "U";

export const formatAccountType = (type: AccountType | string) => {
    return ACCOUNT_TYPE_LABELS[type as AccountType] || type;
};

export const formatSpeed = (bytesPerSec?: number) => {
    if (!bytesPerSec) return "0 KB/s";
    return `${formatSize(bytesPerSec)}/s`;
};

export const formatRelativeTime = (date: Date) => {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
};

/** "1h ago", for where width is short. Months are "mo", as "m" is minutes */
export const formatShortRelativeTime = (date: Date) => {
    const [count, unit] = formatDistanceToNowStrict(date).split(" ");
    return `${count}${unit.startsWith("mo") ? "mo" : unit[0]} ago`;
};

/** Better Auth keeps only the /64 network of an IPv6 address, so say so; a local one is all zeros */
export const formatSessionIp = (ip?: string | null): string | null => {
    if (!ip) return null;
    const url = `http://[${ip}]`;
    if (!URL.canParse(url)) return ip;
    const short = new URL(url).hostname.slice(1, -1);
    if (short === "::") return null;
    return short.endsWith("::") ? `${short}/64` : short;
};

export const formatYear = (dateString?: string): number | null => {
    return dateString ? parseISO(dateString).getFullYear() : null;
};

export const formatRuntime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    return [hours && `${hours}h`, minutes % 60 && `${minutes % 60}m`].filter(Boolean).join(" ");
};

export const formatLocalizedDate = (dateString?: string): string | null => {
    if (!dateString) return null;
    // parseISO reads a date without a time as local; new Date reads it as UTC, a day early in the Americas
    return parseISO(dateString).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

/**
 * Time left in a single unit, days at the coarsest: "400 days", "5 hours", "20 minutes".
 * Null once the date has passed — the caller words that.
 */
export const formatTimeRemaining = (date: Date | string): string | null => {
    const remainingMs = new Date(date).getTime() - Date.now();
    if (remainingMs <= 0) return null;

    // Rounding cascades up so 23h59m reads "1 day" rather than "24 hours"
    const minutes = Math.round(remainingMs / 60_000);
    if (minutes < 1) return "less than a minute";
    if (minutes < 60) return formatDuration({ minutes });

    const hours = Math.round(minutes / 60);
    if (hours < 24) return formatDuration({ hours });

    return formatDuration({ days: Math.round(hours / 24) });
};

export const calculateAge = (birthDate?: string, endDate?: string): number | null => {
    if (!birthDate) return null;
    const birth = parseISO(birthDate);
    const end = endDate ? parseISO(endDate) : new Date();
    return differenceInYears(end, birth);
};

export const downloadLinks = (downloads: Pick<DebridLinkInfo, "link" | "name">[]) => {
    const downloadContainer = document.createElement("a");
    downloadContainer.style.display = "none";
    document.body.appendChild(downloadContainer);

    const download = (url: Pick<DebridLinkInfo, "link" | "name">) => {
        downloadContainer.href = url.link;
        downloadContainer.download = url.name;
        downloadContainer.target = "_blank";
        downloadContainer.click();
    };

    let index = 0;
    const interval = setInterval(() => {
        if (index >= downloads.length) {
            clearInterval(interval);
            document.body.removeChild(downloadContainer);
            return;
        }
        download(downloads[index++]);
    }, 1000);
};

/** Toasts the result and never throws */
export const copyToClipboard = async (text: string, { success }: { success: string }) => {
    try {
        // Browsers leave `navigator.clipboard` undefined outside HTTPS and localhost
        await navigator.clipboard.writeText(text);
        toast.success(success);
    } catch {
        toast.error("Couldn’t copy to clipboard");
    }
};

export const copyLinksToClipboard = (links: Pick<DebridLinkInfo, "link">[]) =>
    copyToClipboard(links.map(({ link }) => link).join("\n"), {
        success: links.length === 1 ? "Link copied" : `${links.length} links copied`,
    });

export const getFileType = (name: string): FileType => {
    const extension = name.split(".").pop();
    if (!extension) return FileType.OTHER;
    return EXTENSION_TO_FILE_TYPE[extension.toLowerCase()] || FileType.OTHER;
};

export const getTextFromClipboard = async (): Promise<string | null> => {
    try {
        const text = await navigator.clipboard.readText();
        if (!text.trim()) {
            toast.error("Clipboard is empty");
            return null;
        }
        return text;
    } catch {
        toast.error("Failed to read clipboard");
        return null;
    }
};

export async function chunkedPromise<T>({
    promises,
    chunkSize,
    delay,
}: {
    promises: (() => Promise<T>)[];
    chunkSize: number;
    delay: number;
}): Promise<T[]> {
    const results: T[] = [];

    for (let i = 0; i < promises.length; i += chunkSize) {
        const chunk = promises.slice(i, i + chunkSize);

        const startTime = Date.now();

        const chunkResults = await Promise.all(chunk.map((promiseFn) => promiseFn()));

        results.push(...chunkResults);

        const elapsedTime = Date.now() - startTime;
        const remainingDelay = Math.max(0, delay - elapsedTime);

        if (i + chunkSize < promises.length && remainingDelay > 0) {
            await new Promise((resolve) => setTimeout(resolve, remainingDelay));
        }
    }

    return results;
}

export const getProxyUrl = (url: string): string => {
    return `${CORS_PROXY_URL}${encodeURIComponent(url)}`;
};

export const downloadBlob = (blob: Blob, filename: string) => {
    const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: filename });
    // Safari needs the anchor attached and the URL alive until the download starts
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
};
