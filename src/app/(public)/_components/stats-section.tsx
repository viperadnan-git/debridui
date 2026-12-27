import { ACCOUNT_TYPE_LABELS, EXTENSION_TO_FILE_TYPE } from "@/lib/constants";
import { MediaPlayer } from "@/lib/schemas";

const PLAYERS = Object.values(MediaPlayer);

const STATS = [
    {
        value: Object.keys(ACCOUNT_TYPE_LABELS).length,
        label: "Providers",
        detail: Object.values(ACCOUNT_TYPE_LABELS).join(", "),
    },
    {
        value: `${Object.keys(EXTENSION_TO_FILE_TYPE).length}+`,
        label: "File previews",
        detail: "Video, audio, images, documents, and more",
    },
    {
        value: PLAYERS.length,
        label: "External players",
        detail: `${PLAYERS.slice(0, 8).join(", ")}, and more`,
    },
    { value: "100%", label: "Open source", detail: "GPL-3.0 licensed, community-driven" },
];

export function StatsSection() {
    return (
        <section className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 md:px-8 md:py-20 lg:grid-cols-4 lg:gap-x-12">
            {STATS.map((stat) => (
                <div key={stat.label}>
                    <p className="font-heading text-5xl leading-none font-semibold tracking-tight md:text-6xl">
                        {stat.value}
                    </p>
                    <p className="mt-3 font-heading text-lg font-medium">{stat.label}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{stat.detail}</p>
                </div>
            ))}
        </section>
    );
}
