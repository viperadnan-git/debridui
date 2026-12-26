import { LightningIcon } from "@phosphor-icons/react/ssr";

export function CachedBadge() {
    return (
        <span className="inline-flex items-center gap-1 text-xs text-green-800 dark:text-green-500">
            <LightningIcon weight="fill" className="size-3 -translate-y-px" />
            <span>Cached</span>
        </span>
    );
}
