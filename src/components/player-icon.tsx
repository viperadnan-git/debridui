import { GlobeIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import { PLAYER_ICONS } from "@/lib/media/player";
import { MediaPlayer } from "@/lib/schemas";
import { cn } from "@/lib/utils";

/** Decorative: always sits beside the player's name */
export function PlayerIcon({ player, className }: { player: MediaPlayer; className?: string }) {
    if (player === MediaPlayer.BROWSER) return <GlobeIcon weight="fill" className={cn("size-5 shrink-0", className)} />;

    return (
        <Image
            src={PLAYER_ICONS[player]}
            alt=""
            width={36}
            height={36}
            className={cn("size-5 shrink-0 object-contain", className)}
            unoptimized
        />
    );
}
