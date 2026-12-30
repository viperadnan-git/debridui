import {
    KeyboardIcon,
    LockKeyOpenIcon,
    MagnifyingGlassIcon,
    PlayCircleIcon,
    PuzzlePieceIcon,
    StackIcon,
} from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";

const FEATURES = [
    {
        icon: StackIcon,
        color: "text-blue-700 dark:text-blue-400",
        title: "Multi-account",
        text: "Manage multiple debrid accounts from a single dashboard",
    },
    {
        icon: PuzzlePieceIcon,
        color: "text-red-700 dark:text-red-400",
        title: "Stremio addons",
        text: "Browse and install Stremio-compatible content addons",
    },
    {
        icon: PlayCircleIcon,
        color: "text-green-800 dark:text-green-400",
        title: "Auto playback",
        text: "Automatically select the best sources for instant streaming",
    },
    {
        icon: KeyboardIcon,
        color: "text-amber-800 dark:text-amber-400",
        title: "Keyboard shortcuts",
        text: "Navigate the entire interface without touching the mouse",
    },
    {
        icon: LockKeyOpenIcon,
        color: "text-violet-700 dark:text-violet-400",
        title: "Link unlocker",
        text: "Paste links from file hosts and download them through your debrid",
    },
    {
        icon: MagnifyingGlassIcon,
        color: "text-pink-700 dark:text-pink-400",
        title: "Cross-source search",
        text: "Search across all connected accounts and addon sources at once",
    },
];

export function FeaturesSection() {
    return (
        <section className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
            <h2 className="max-w-[20ch] text-4xl leading-[1.05] font-semibold tracking-tight text-balance md:text-5xl lg:text-6xl">
                Built for power users who value simplicity
            </h2>
            <p className="mt-4 text-muted-foreground md:text-lg">Everything included</p>
            <div className="mt-10 grid gap-x-12 gap-y-8 border-t border-hairline pt-10 sm:grid-cols-2 md:mt-14 md:gap-y-12 md:pt-14 lg:grid-cols-3">
                {FEATURES.map(({ icon: Icon, color, title, text }) => (
                    <div key={title} className="flex gap-4">
                        <Icon
                            weight={Icon === MagnifyingGlassIcon ? "bold" : "fill"}
                            className={cn("size-7 shrink-0", color)}
                        />
                        <div>
                            <h3 className="text-xl font-medium">{title}</h3>
                            <p className="mt-1.5 max-w-sm text-muted-foreground">{text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
