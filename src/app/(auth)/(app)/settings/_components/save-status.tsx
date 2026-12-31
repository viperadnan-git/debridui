"use client";

import { useMutationState } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { SAVE_SETTINGS_KEY } from "@/features/settings/hooks/use-user-settings";
import { cn } from "@/lib/utils";

const LABELS = { idle: "", pending: "Saving…", success: "Saved", error: "Not saved" };

/** For every setting that syncs. "Saved" goes away by itself; an error stays until the next save */
export function SaveStatus() {
    const { status = "idle", submittedAt } =
        useMutationState({
            filters: { mutationKey: SAVE_SETTINGS_KEY },
            select: ({ state: { status, submittedAt } }) => ({ status, submittedAt }),
        }).at(-1) ?? {};
    // Starts at the last save, which belongs to an earlier visit
    const [dismissed, setDismissed] = useState(submittedAt);

    useEffect(() => {
        if (status !== "success") return;
        const timer = setTimeout(() => setDismissed(submittedAt), 2000);
        return () => clearTimeout(timer);
    }, [status, submittedAt]);

    return (
        <p
            aria-live="polite"
            className={cn(
                "flex h-10 items-center text-sm text-muted-foreground",
                status === "success" && "text-emerald-800 dark:text-emerald-400",
                status === "error" && "text-destructive"
            )}>
            {submittedAt !== dismissed && LABELS[status]}
        </p>
    );
}
