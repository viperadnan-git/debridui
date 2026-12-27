"use client";

import { LinkIcon, LockIcon, LockOpenIcon, TrashIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useLinkActions, useRunLinkAction } from "@/features/links/hooks/use-link-actions";
import { isReady } from "@/features/links/utils/link";
import type { WebDownload } from "@/lib/debrid/types";

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 wrap-anywhere">{children}</dd>
        </>
    );
}

/** What a row has no room for: the full texts, and the actions used less often */
export function LinkDetails({ download }: { download: WebDownload }) {
    const { supportsAirlock } = useLinkActions();
    const { busy, run } = useRunLinkAction(download);

    const action = (name: "copyOriginal" | "airlock" | "delete", icon: ReactNode, text: string) => (
        <Button
            variant={name === "delete" ? "destructive" : "secondary"}
            size="sm"
            // Touch areas reach 44px on phones
            className="relative max-md:px-2 max-md:text-xs max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-1.5"
            disabled={!!busy}
            onClick={run(name)}>
            {busy === name ? <Spinner /> : icon}
            {text}
        </Button>
    );

    return (
        <div className="px-3 py-2.5 md:pr-4 md:pl-10.5">
            <dl className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[13px]/5">
                <Detail label="Name">{download.name}</Detail>
                {download.error && (
                    <Detail label="Error">
                        <span className="text-destructive">{download.error}</span>
                    </Detail>
                )}
                {download.status === "expired" && (
                    <Detail label="Expired">The file is no longer stored. Retry to unlock it again.</Detail>
                )}
                {download.originalLink && <Detail label="Link">{download.originalLink}</Detail>}
            </dl>
            <div className="mt-2.5 flex flex-wrap justify-end gap-1 md:gap-1.5">
                {download.originalLink && action("copyOriginal", <LinkIcon weight="bold" />, "Copy original")}
                {supportsAirlock &&
                    isReady(download) &&
                    action(
                        "airlock",
                        download.airlocked ? <LockOpenIcon /> : <LockIcon />,
                        download.airlocked ? "Unlock" : "Airlock"
                    )}
                {action("delete", <TrashIcon />, "Remove")}
            </div>
        </div>
    );
}
