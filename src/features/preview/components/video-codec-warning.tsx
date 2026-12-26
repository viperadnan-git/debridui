"use client";

import { InfoIcon, XIcon } from "@phosphor-icons/react";
import { memo } from "react";
import { PlayerIcon } from "@/components/player-icon";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { MediaPlayer } from "@/lib/schemas";

interface VideoCodecWarningProps {
    show: boolean;
    onClose: () => void;
    onSwitchPlayer: (player: MediaPlayer) => void;
}

export const VideoCodecWarning = memo(function VideoCodecWarning({
    show,
    onClose,
    onSwitchPlayer,
}: VideoCodecWarningProps) {
    if (!show) return null;

    return (
        <Alert className="absolute inset-x-0 top-0 z-20 rounded-none border-x-0 border-t-0">
            <InfoIcon />
            <AlertTitle>This video may not play correctly in the browser</AlertTitle>
            <AlertDescription>
                <p>Formats such as MKV and AVI can use sound or video that browsers do not support.</p>
                <div className="mt-2 flex flex-wrap gap-2">
                    {[MediaPlayer.VLC, MediaPlayer.MPV, MediaPlayer.IINA].map((player) => (
                        <Button key={player} size="sm" variant="secondary" onClick={() => onSwitchPlayer(player)}>
                            <PlayerIcon player={player} />
                            Use {player.toUpperCase()}
                        </Button>
                    ))}
                </div>
            </AlertDescription>
            <AlertAction>
                <Button variant="ghost" size="icon-sm" aria-label="Dismiss" onClick={onClose}>
                    <XIcon weight="bold" />
                </Button>
            </AlertAction>
        </Alert>
    );
});
