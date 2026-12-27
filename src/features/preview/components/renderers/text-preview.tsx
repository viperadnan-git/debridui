"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import type { DebridFileNode } from "@/lib/debrid/types";
import { AccountType } from "@/lib/schemas";
import { getProxyUrl } from "@/lib/utils";

interface TextPreviewProps {
    file: DebridFileNode;
    downloadUrl: string;
}

async function fetchText(url: string, signal: AbortSignal) {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`Failed to fetch: ${response.status}`);
    return response.text();
}

/** Their file servers don't let a browser read the file */
const NEEDS_PROXY: string[] = [AccountType.ALLDEBRID, AccountType.DEBRIDLINK];

export function TextPreview({ downloadUrl }: TextPreviewProps) {
    const { currentAccount } = useAuthGuaranteed();
    const url = NEEDS_PROXY.includes(currentAccount.type) ? getProxyUrl(downloadUrl) : downloadUrl;
    // Without content the file could not be loaded
    const [result, setResult] = useState<{ url: string; content?: string }>();

    useEffect(() => {
        const controller = new AbortController();
        const show = (content?: string) => {
            if (!controller.signal.aborted) setResult({ url, content });
        };
        fetchText(url, controller.signal)
            .then(show)
            .catch(() => show());
        return () => controller.abort();
    }, [url]);

    if (result?.url !== url) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-background">
                <Spinner className="h-8 w-8 text-muted-foreground" />
            </div>
        );
    }

    if (result.content === undefined) {
        return (
            <EmptyState
                icon={<WarningCircleIcon />}
                title="Couldn’t load this file"
                description="Download it to open it on your device."
                className="h-full bg-background px-16"
            />
        );
    }

    return (
        <div className="w-full h-full overflow-auto bg-background">
            <pre className="whitespace-pre-wrap font-mono text-sm text-foreground bg-fill-strong min-h-full wrap-break-word p-6 max-w-4xl mx-auto">
                {result.content}
            </pre>
        </div>
    );
}
