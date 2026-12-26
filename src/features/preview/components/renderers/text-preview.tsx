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
    onLoad?: () => void;
    onError?: (error: Error) => void;
}

export function TextPreview({ downloadUrl, onLoad, onError }: TextPreviewProps) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [content, setContent] = useState<string>("");
    const { currentAccount } = useAuthGuaranteed();

    useEffect(() => {
        const fetchContent = async () => {
            try {
                setLoading(true);
                setError(null);

                const useProxy = currentAccount.type === AccountType.ALLDEBRID;
                const fetchUrl = useProxy ? getProxyUrl(downloadUrl) : downloadUrl;

                const response = await fetch(fetchUrl);
                if (!response.ok) {
                    throw new Error(`Failed to fetch: ${response.statusText}`);
                }

                const text = await response.text();
                setContent(text);
                setLoading(false);
                onLoad?.();
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : "Failed to load file";
                setError(errorMessage);
                setLoading(false);
                onError?.(err instanceof Error ? err : new Error(errorMessage));
            }
        };

        fetchContent();
    }, [downloadUrl, currentAccount.type, onLoad, onError]);

    if (loading) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-background">
                <Spinner className="h-8 w-8 text-muted-foreground" />
            </div>
        );
    }

    if (error) {
        return (
            <EmptyState
                icon={<WarningCircleIcon />}
                title="Failed to load file"
                description={error}
                className="h-full bg-background"
            />
        );
    }

    return (
        <div className="w-full h-full overflow-auto bg-background">
            <pre className="whitespace-pre-wrap font-mono text-sm text-foreground bg-foreground/10 min-h-full wrap-break-word p-6 max-w-4xl mx-auto">
                {content}
            </pre>
        </div>
    );
}
