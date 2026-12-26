"use client";

import { TrashIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useRemoveUserAccount } from "@/features/accounts/hooks/use-user-accounts";
import type { UserAccount } from "@/lib/db/schema";
import { formatAccountType } from "@/lib/utils";

export function RemoveAccount({ account }: { account: UserAccount }) {
    const [confirming, setConfirming] = useState(false);
    const { mutate: removeAccount, isPending } = useRemoveUserAccount();
    const service = formatAccountType(account.type);

    return (
        <>
            <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-destructive max-md:size-11"
                onClick={() => setConfirming(true)}
                disabled={isPending}
                aria-label={`Remove ${account.name} (${service})`}>
                <TrashIcon />
            </Button>
            <ConfirmDialog
                open={confirming}
                onOpenChange={setConfirming}
                title="Remove debrid?"
                description={`DebridUI will forget the API key for ${account.name}. Your files stay on ${service}.`}
                confirmText="Remove"
                variant="destructive"
                onConfirm={() => {
                    setConfirming(false);
                    removeAccount(account.id);
                }}
            />
        </>
    );
}
