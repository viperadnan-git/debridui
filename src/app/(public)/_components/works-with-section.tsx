import Image from "next/image";
import type { ReactNode } from "react";
import { PlayerIcon } from "@/components/player-icon";
import { ACCOUNT_TYPE_LABELS, ACCOUNT_TYPE_LOGOS } from "@/lib/constants";
import { AccountType, MediaPlayer } from "@/lib/schemas";

// The Pro version has the same icon and needs no second mention
const PLAYERS = Object.values(MediaPlayer).filter((player) => player !== MediaPlayer.MX_PLAYER_PRO);

function NameList({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="grid gap-6 lg:grid-cols-[18rem_1fr] lg:gap-12">
            <h2 className="text-muted-foreground lg:pt-1.5 lg:text-lg">{title}</h2>
            <ul className="flex flex-wrap gap-x-7 gap-y-4 font-heading text-2xl font-medium tracking-tight md:gap-x-10 md:gap-y-5 md:text-4xl">
                {children}
            </ul>
        </div>
    );
}

export function WorksWithSection() {
    return (
        <section className="mx-auto grid max-w-7xl gap-14 px-4 py-14 md:gap-20 md:px-8 md:py-20">
            <NameList title="Supported debrid services">
                {Object.values(AccountType).map((type) => (
                    <li key={type} className="flex items-center gap-2.5 md:gap-3.5">
                        <Image
                            src={ACCOUNT_TYPE_LOGOS[type]}
                            alt=""
                            width={36}
                            height={36}
                            className="size-6 rounded-md md:size-9"
                            unoptimized
                        />
                        {ACCOUNT_TYPE_LABELS[type]}
                    </li>
                ))}
            </NameList>
            <NameList title="External players">
                {PLAYERS.map((player) => (
                    <li key={player} className="flex items-center gap-2.5 md:gap-3.5">
                        <PlayerIcon player={player} className="size-6 md:size-9" />
                        {player}
                    </li>
                ))}
            </NameList>
        </section>
    );
}
