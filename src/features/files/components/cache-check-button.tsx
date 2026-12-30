"use client";

import { CloudCheckIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { CacheCheckPanel } from "./cache-check-panel";

export function CacheCheckButton() {
    const { currentAccount } = useAuthGuaranteed();
    const [open, setOpen] = useState(false);
    // Remounts the panel once closed, so the next opening starts empty. It must be mounted before it opens to animate
    const [session, setSession] = useState(0);

    return (
        <>
            <Button variant="secondary" size="icon-lg" onClick={() => setOpen(true)} aria-label="Check cache">
                <CloudCheckIcon className="size-5" />
            </Button>

            <CacheCheckPanel
                // Answers belong to one account
                key={`${currentAccount.id}:${session}`}
                open={open}
                onOpenChange={setOpen}
                onClosed={() => setSession((n) => n + 1)}
            />
        </>
    );
}
