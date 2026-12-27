"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useClearSearchHistory } from "@/features/search/hooks/use-search-history";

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
                // On phones the 44px target overlaps the row's edges, so every heading row stays 32px
                className="-mr-3 text-muted-foreground max-md:-my-1.5 max-md:h-11">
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
