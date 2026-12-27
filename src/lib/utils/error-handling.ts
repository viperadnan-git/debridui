import { toast } from "sonner";

/**
 * Lightweight error message extraction
 */
export function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    if (typeof error === "string") return error;
    return "An unexpected error occurred";
}

/**
 * Show error toast with optional fallback
 */
export function handleError(error: unknown, fallback?: string): void {
    toast.error(fallback || getErrorMessage(error));
}

/**
 * One toast for everything that failed in a batch: how many, and the first reason
 */
export function toastFailures(action: string, noun: string, reasons: string[], id?: string | number): void {
    if (reasons.length === 0) return;
    const [first, ...others] = new Set(reasons);
    toast.error(`${action} ${reasons.length} ${noun}${reasons.length === 1 ? "" : "s"}`, {
        id,
        description: others.length ? `${first} (and ${others.length} more)` : first,
    });
}
