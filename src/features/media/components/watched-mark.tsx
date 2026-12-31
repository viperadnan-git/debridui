import { CheckIcon } from "@phosphor-icons/react";
import { useWatchCount } from "@/features/media/hooks/use-trakt-user";
import { getWatchedLabel, isFinished } from "@/features/media/utils/trakt-user";
import { useUserSettings } from "@/features/settings/hooks/use-user-settings";
import type { MediaIds, MediaType, WatchCount } from "@/lib/trakt";
import { cn } from "@/lib/utils";

function WatchedCheck({ className }: { className?: string }) {
    return (
        <span
            aria-hidden
            className={cn(
                "flex items-center justify-center rounded-full bg-brand text-brand-foreground *:size-3/5",
                className
            )}>
            <CheckIcon weight="bold" />
        </span>
    );
}

/** The same in words, among the facts of a title */
export function WatchedFact({ count }: { count: WatchCount }) {
    return (
        <span className="flex items-center gap-1.5">
            {isFinished(count) && <WatchedCheck className="size-4" />}
            {getWatchedLabel(count)}
        </span>
    );
}

/** Dims finished artwork, unless the user chose not to */
function WatchedShade() {
    if (useUserSettings().data?.watched_titles === "show") return null;
    return (
        <span className="absolute inset-0 bg-black/50 transition-opacity duration-300 group-hover:opacity-0 group-focus-visible:opacity-0" />
    );
}

/** Lies on artwork: a check on what is finished, a bar on a series they are in the middle of */
export function WatchedMark({ type, ids }: { type: MediaType; ids?: MediaIds }) {
    const count = useWatchCount(type, ids);
    if (!count?.completed) return null;
    const { aired, completed } = count;

    return (
        <>
            {isFinished(count) ? (
                <>
                    <WatchedShade />
                    <WatchedCheck className="absolute top-1.5 right-1.5 size-5 sm:top-2 sm:right-2 sm:size-6" />
                </>
            ) : (
                <span className="absolute inset-x-0 bottom-0 h-1 bg-neutral-700">
                    <span className="block h-full bg-brand" style={{ width: `${(completed / aired) * 100}%` }} />
                </span>
            )}
            <span className="sr-only">{getWatchedLabel(count)}</span>
        </>
    );
}
