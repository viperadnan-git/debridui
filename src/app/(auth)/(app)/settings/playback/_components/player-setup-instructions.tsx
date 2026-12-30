import type { ReactNode } from "react";
import { MediaPlayer } from "@/lib/schemas";
import { Platform } from "@/types";

export function getPlayerSetupInstruction(player: MediaPlayer, platform: Platform): ReactNode {
    if (player !== MediaPlayer.VLC && player !== MediaPlayer.MPV) return null;
    if (platform === Platform.WINDOWS) {
        return (
            <>
                If {player} isn&apos;t opening videos, use{" "}
                <a
                    href="https://github.com/viperadnan-git/protocol-handler-manager?tab=readme-ov-file#installation"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium underline underline-offset-4 hover:text-primary">
                    Protocol Handler Manager
                </a>{" "}
                to register the {player.toLowerCase()}:// protocol.
            </>
        );
    }
    if (player === MediaPlayer.VLC) return null;
    return (
        <>
            If MPV isn&apos;t opening videos, open Terminal and run:{" "}
            <code className="rounded bg-muted px-1.5 py-0.5">mpv --register</code>
        </>
    );
}
