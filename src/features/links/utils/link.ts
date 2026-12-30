import type { WebDownload } from "@/lib/debrid/types";

/** Ready links can be copied, downloaded and previewed */
export const isReady = ({ status }: WebDownload) => status === "completed" || status === "cached";

/** Retrying unlocks the original link again */
export const canRetry = ({ status, originalLink }: WebDownload) =>
    (status === "failed" || status === "expired") && !!originalLink;

export function hostOf(url: string) {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return undefined;
    }
}
