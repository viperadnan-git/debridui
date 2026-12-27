import { toast } from "sonner";
import { plural } from "@/lib/utils";

/**
 * Lightweight error message extraction
 */
export function getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    if (typeof error === "string") return error;
    return "An unexpected error occurred";
}

export function handleError(error: unknown): void {
    toast.error(getErrorMessage(error));
}

/** One at a time, as services limit the rate; a failure does not stop the rest */
export async function runEach<T>(items: T[], run: (item: T) => Promise<unknown>) {
    const done: T[] = [];
    const failures: string[] = [];
    for (const item of items) {
        try {
            await run(item);
            done.push(item);
        } catch (error) {
            failures.push(getErrorMessage(error));
        }
    }
    return { done, failures };
}

/**
 * One toast for everything that failed in a batch: how many, and the first reason
 */
export function toastFailures(action: string, noun: string, reasons: string[], id?: string | number): void {
    if (reasons.length === 0) return;
    const [first, ...others] = new Set(reasons);
    toast.error(`${action} ${plural(reasons.length, noun)}`, {
        id,
        description: others.length ? `${first} (and ${others.length} more)` : first,
    });
}
