"use client";

import { useRender } from "@base-ui/react/use-render";
import { memo, type ReactElement, useCallback } from "react";
import { isRequestMatch, type StreamingRequest, useStreamingStore } from "@/features/media/stores/streaming";

interface WatchButtonProps {
    request: StreamingRequest;
    children: ReactElement<{ onClick?: React.MouseEventHandler; disabled?: boolean; "data-loading"?: boolean }>;
}

export const WatchButton = memo(function WatchButton({ request, children }: WatchButtonProps) {
    const play = useStreamingStore((s) => s.play);
    const activeRequest = useStreamingStore((s) => s.activeRequest);

    const isLoading = isRequestMatch(activeRequest, request);

    const handleClick = useCallback(
        (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            if (isLoading) return;
            play(request);
        },
        [play, request, isLoading]
    );

    return useRender({
        render: children,
        props: {
            onClick: handleClick,
            "data-loading": isLoading || undefined,
            "data-disabled": isLoading || undefined,
        },
    });
});
