"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useClearSearchHistory } from "@/features/search/hooks/use-search-history";

/** On phones the 44px target overlaps the row's edges, so every heading row stays 32px */
export const SECTION_ACTION = "-mr-3 text-muted-foreground max-md:-my-1.5 max-md:h-11";

export function ClearHistoryButton({ disabled }: { disabled?: boolean }) {
    const { mutate: clearAll } = useClearSearchHistory();
    const [confirmOpen, setConfirmOpen] = useState(false);

    return (
        <>
            <Button
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => setConfirmOpen(true)}
                className={SECTION_ACTION}>
                Clear all
            </Button>
            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Clear search history?"
                description="This removes every title from your recent searches. It cannot be undone."
                confirmText="Clear all"
                variant="destructive"
                onConfirm={() => clearAll({})}
            />
        </>
    );
}
