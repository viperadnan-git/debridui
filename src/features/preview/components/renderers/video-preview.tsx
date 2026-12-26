"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { VideoCodecWarning } from "@/features/preview/components/video-codec-warning";
import type { DebridFileNode } from "@/lib/debrid/types";
import type { MediaPlayer } from "@/lib/schemas";
import { isNonMP4Video } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings";

interface VideoPreviewProps {
    file: DebridFileNode;
    downloadUrl: string;
    onLoad?: () => void;
    onError?: (error: Error) => void;
}

export function VideoPreview({ file, downloadUrl, onLoad, onError }: VideoPreviewProps) {
    const [error, setError] = useState(false);
    const [showCodecWarning, setShowCodecWarning] = useState(true);
    const { set } = useSettingsStore();

    const hasCodecIssue = isNonMP4Video(file.name);

    const handleLoad = () => {
        onLoad?.();
    };

    const handleError = () => {
        setError(true);
        onError?.(new Error("Failed to load video"));
    };

    const switchToPlayer = (player: MediaPlayer) => {
        set("mediaPlayer", player);
        setShowCodecWarning(false);
        // Reload the page to apply the new setting
        window.location.reload();
    };

    return (
        <div className="relative w-full h-full flex flex-col bg-black">
            {error ? (
                <div className="flex-1 flex flex-col items-center justify-center text-white">
                    <WarningCircleIcon className="h-12 w-12 mb-2" />
                    <p className="text-sm">Failed to load video</p>
                    <p className="text-xs text-white/70 mt-1">{file.name}</p>
                </div>
            ) : (
                <div className="flex-1 flex items-center justify-center overflow-hidden">
                    {/* biome-ignore lint/a11y/useMediaCaption: user-provided debrid media; captions are not available */}
                    <video
                        src={downloadUrl}
                        controls
                        autoPlay
                        className="w-full h-full object-contain"
                        onLoadedData={handleLoad}
                        onError={handleError}
                    />
                </div>
            )}

            {/* Codec Warning Banner for Non-MP4 Videos */}
            <VideoCodecWarning
                show={hasCodecIssue && showCodecWarning}
                onClose={() => setShowCodecWarning(false)}
                onSwitchPlayer={switchToPlayer}
            />
        </div>
    );
}
