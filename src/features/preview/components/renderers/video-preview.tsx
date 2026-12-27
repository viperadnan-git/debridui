"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { type CSSProperties, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { PlayerIcon } from "@/components/player-icon";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { type ExternalPlayer, getExternalPlayers, openInPlayer } from "@/lib/media/player";
import { useSettingsStore } from "@/stores/settings";

interface VideoPreviewProps {
    name: string;
    /** Missing while the link loads, or when there is none */
    url?: string | null;
    isLoading: boolean;
    onClose: () => void;
}

/** The picture and the apps under it: two cells of the dialog's grid. The picture sets the dialog's width. */
export function VideoPreview({ name, url, isLoading, onClose }: VideoPreviewProps) {
    const router = useRouter();
    const [ratio, setRatio] = useState(16 / 9);
    // By link, as a fresh one can replace one that expired
    const [failedUrl, setFailedUrl] = useState<string>();
    const hasFailed = !!url && url === failedUrl;
    const [picked, setPicked] = useState<ExternalPlayer>();
    const [isConfirming, setIsConfirming] = useState(false);
    const players = getExternalPlayers();

    const openWith = (player: ExternalPlayer) => {
        if (!url) return;
        useSettingsStore.getState().set("mediaPlayer", player);
        openInPlayer({ url, fileName: name, player });
        onClose();
        toast.success(`Videos open in ${player}`, {
            description: "Make sure it is installed",
            action: { label: "Settings", onClick: () => router.push("/settings/playback") },
        });
    };

    return (
        <>
            <div
                // The dialog is a swipeable drawer underneath, which would take drags on the seek bar
                data-base-ui-swipe-ignore
                style={{ "--ratio": ratio } as CSSProperties}
                className="dark relative aspect-(--ratio) max-h-full w-[min(100vw-1rem,max(20rem,(100dvh-12rem)*var(--ratio)))] bg-black text-foreground short:col-start-1 short:row-span-2 short:row-start-1 short:aspect-auto short:h-dvh short:max-h-none short:w-full">
                {isLoading ? (
                    <div className="flex size-full items-center justify-center">
                        <Spinner className="size-8" />
                    </div>
                ) : url && !hasFailed ? (
                    // biome-ignore lint/a11y/useMediaCaption: user-provided debrid media; captions are not available
                    <video
                        src={url}
                        controls
                        autoPlay
                        playsInline
                        className="absolute inset-0 size-full object-contain"
                        // Only tall videos change the frame, so the dialog stays still for all others
                        onLoadedMetadata={({ currentTarget: { videoWidth, videoHeight } }) => {
                            if (videoWidth < videoHeight) setRatio(videoWidth / videoHeight);
                        }}
                        onError={() => setFailedUrl(url)}
                    />
                ) : (
                    <EmptyState
                        icon={<WarningCircleIcon />}
                        title={url ? "Couldn’t play this video" : "Couldn’t load this preview"}
                        description={url ? "Your browser may not support its format." : "Close it, then try again."}
                        className="size-full p-4"
                    />
                )}
            </div>

            {players.length > 0 && (
                <div className="@container w-0 min-w-full short:overflow-y-auto">
                    <div className="flex flex-col gap-2 py-3 text-xs text-muted-foreground @xl:flex-row @xl:items-center @xl:justify-between @xl:text-sm">
                        <p className="px-4 @xl:pr-0">
                            {hasFailed ? "Open it in an app instead" : "No sound or picture? Open it in an app"}
                        </p>
                        <ul className="flex scrollbar-none gap-2 overflow-x-auto px-4 py-1 @xl:pl-0 short:flex-wrap">
                            {players.map((player) => (
                                <li key={player}>
                                    <Button
                                        variant="secondary"
                                        disabled={!url}
                                        aria-label={`Open in ${player}`}
                                        onClick={() => {
                                            setPicked(player);
                                            setIsConfirming(true);
                                        }}
                                        className="relative pl-2 after:absolute after:inset-x-0 after:-inset-y-1">
                                        <PlayerIcon player={player} />
                                        {player}
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {/* Inside the preview's dialog, or a press here would count as one outside it and close it */}
            <ConfirmDialog
                open={isConfirming}
                onOpenChange={setIsConfirming}
                title={`Open videos in ${picked}?`}
                description="This one opens now, and all others from now on. You can change it in Settings, under Playback."
                confirmText={`Open in ${picked}`}
                onConfirm={() => picked && openWith(picked)}
            />
        </>
    );
}
