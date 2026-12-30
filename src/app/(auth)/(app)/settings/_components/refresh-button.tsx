"use client";

import { ArrowsClockwiseIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function RefreshButton({ onRefresh }: { onRefresh: () => Promise<unknown> }) {
    const [isRefreshing, setIsRefreshing] = useState(false);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await onRefresh().finally(() => setIsRefreshing(false));
    };

    return (
        <Button variant="secondary" size="icon-lg" onClick={handleRefresh} disabled={isRefreshing} aria-label="Refresh">
            <ArrowsClockwiseIcon weight="bold" className={cn("size-5", isRefreshing && "animate-spin")} />
        </Button>
    );
}
