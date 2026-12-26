"use client";

import { useRouter } from "@bprogress/next/app";
import { FilmSlateIcon, StarIcon, TelevisionSimpleIcon, XIcon } from "@phosphor-icons/react";
import { type MouseEvent, memo, useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { CommandList } from "@/components/ui/command";
import {
    useClearSearchHistory,
    useRecordSearchPick,
    useRemoveFromSearchHistory,
    useSearchHistory,
} from "@/features/search/hooks/use-search-history";
import type { SearchHistory } from "@/lib/db/schema";
import { cn } from "@/lib/utils";
import { SearchItemWrapper } from "./search-item-wrapper";

interface SearchHistorySectionProps {
    variant?: "modal" | "page";
    onItemClick?: () => void;
    /** Maximum entries to render. Defaults: 20 on page, 8 in modal. */
    limit?: number;
}

/** Derive the route URL for a history entry. URL structure lives here so it can change without a backfill. */
function deriveHref(entry: SearchHistory): string {
    switch (entry.metadata.kind) {
        case "trakt": {
            const m = entry.metadata;
            return `/${m.type}s/${m.slug ?? m.imdbId ?? entry.providerId}`;
        }
        default:
            return "/";
    }
}

function deriveKicker(entry: SearchHistory): string {
    switch (entry.metadata.kind) {
        case "trakt":
            return entry.metadata.type === "movie" ? "Film" : "Series";
        default:
            return entry.provider;
    }
}

function derivePoster(entry: SearchHistory): string | undefined {
    // Older entries stored an outside placeholder image
    if (entry.metadata.kind === "trakt" && !entry.metadata.posterUrl?.startsWith("https://placehold.co/"))
        return entry.metadata.posterUrl;
    return undefined;
}

function deriveSubtitle(entry: SearchHistory): string | undefined {
    if (entry.metadata.kind === "trakt") return entry.metadata.subtitle;
    return undefined;
}

function deriveYear(entry: SearchHistory): number | undefined {
    if (entry.metadata.kind === "trakt") return entry.metadata.year;
    return undefined;
}

function deriveRating(entry: SearchHistory): number | undefined {
    if (entry.metadata.kind === "trakt") return entry.metadata.rating;
    return undefined;
}

const HistoryRow = memo(function HistoryRow({
    entry,
    variant,
    onSelect,
    onRemove,
}: {
    entry: SearchHistory;
    variant: "modal" | "page";
    onSelect: (entry: SearchHistory) => void;
    onRemove: () => void;
}) {
    const [imgError, setImgError] = useState(false);
    const poster = derivePoster(entry);
    const kicker = deriveKicker(entry);
    const subtitle = deriveSubtitle(entry);
    const year = deriveYear(entry);
    const rating = deriveRating(entry);
    const isMovie = entry.metadata.kind === "trakt" && entry.metadata.type === "movie";
    const Icon = isMovie ? FilmSlateIcon : TelevisionSimpleIcon;

    const remove = (event: MouseEvent) => {
        event.stopPropagation();
        onRemove();
    };

    return (
        <SearchItemWrapper
            data={entry}
            variant={variant}
            onSelect={onSelect}
            commandValue={`history-${entry.provider}-${entry.providerId}`}
            commandKeywords={[entry.title, kicker, subtitle ?? ""]}
            className={variant === "page" ? "pr-14 lg:pr-16" : undefined}
            action={
                variant === "modal" ? (
                    // A list option cannot hold a button, so this is for the mouse; the keyboard has Shift+Delete
                    <span
                        aria-hidden
                        data-remove
                        onClick={remove}
                        className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "text-muted-foreground")}>
                        <XIcon weight="bold" />
                    </span>
                ) : (
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={remove}
                        aria-label={`Remove ${entry.title} from history`}
                        className="text-muted-foreground">
                        <XIcon weight="bold" />
                    </Button>
                )
            }>
            <div className="shrink-0 w-12 h-[72px] sm:w-14 sm:h-[84px] overflow-hidden rounded-lg bg-muted/50">
                {poster && !imgError ? (
                    <img
                        src={poster}
                        onError={() => setImgError(true)}
                        alt={entry.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <Icon className="size-4 text-muted-foreground" />
                    </div>
                )}
            </div>
            <div className="flex-1 min-w-0">
                <h3 className="font-medium truncate text-sm sm:text-base">{entry.title}</h3>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] text-muted-foreground mt-0.5">
                    <span className="font-medium tracking-wider uppercase">{kicker}</span>
                    {year && (
                        <>
                            <span className="text-muted-foreground/60">·</span>
                            <span className="tabular-nums">{year}</span>
                        </>
                    )}
                    {!!rating && (
                        <>
                            <span className="text-muted-foreground/60">·</span>
                            <span className="inline-flex items-center gap-1">
                                <StarIcon className="size-3 fill-brand text-brand -translate-y-px" />
                                <span className="tabular-nums">{rating.toFixed(1)}</span>
                            </span>
                        </>
                    )}
                </div>
                {subtitle && (
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mt-1.5 max-w-2xl">
                        {subtitle}
                    </p>
                )}
            </div>
        </SearchItemWrapper>
    );
});

export const SearchHistorySection = memo(function SearchHistorySection({
    variant = "page",
    onItemClick,
    limit,
}: SearchHistorySectionProps) {
    const isModal = variant === "modal";
    const router = useRouter();
    const { data: history = [] } = useSearchHistory();
    const { mutate: removeEntry } = useRemoveFromSearchHistory();
    const { mutate: clearAll } = useClearSearchHistory();
    const { mutate: recordPick } = useRecordSearchPick();
    const [confirmOpen, setConfirmOpen] = useState(false);

    if (history.length === 0) return isModal ? <CommandList /> : null;

    const cap = limit ?? (isModal ? 8 : 20);
    const entries = history.slice(0, cap);

    const handleSelect = (entry: SearchHistory) => {
        router.push(deriveHref(entry));
        if (entry.metadata.kind === "trakt") {
            recordPick({
                provider: "trakt",
                providerId: entry.providerId,
                title: entry.title,
                metadata: entry.metadata,
            });
        }
        onItemClick?.();
    };

    const rows = entries.map((entry) => (
        <HistoryRow
            key={`${entry.provider}-${entry.providerId}`}
            entry={entry}
            variant={variant}
            onSelect={handleSelect}
            onRemove={() => removeEntry({ provider: entry.provider, providerId: entry.providerId })}
        />
    ));
    const headerPadding = isModal ? "px-4 lg:px-5" : undefined;

    return (
        <section className="space-y-4 sm:space-y-5">
            <div className={cn("flex items-center justify-between gap-2", headerPadding)}>
                <div className="flex items-center gap-2">
                    <h2 className="text-sm font-medium">Recent</h2>
                    <span className="text-[10px] sm:text-xs text-muted-foreground tabular-nums">
                        · {String(entries.length).padStart(2, "0")}
                    </span>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmOpen(true)}
                    className="-mr-3 text-muted-foreground">
                    Clear
                </Button>
            </div>

            {isModal ? (
                <CommandList label="Recent searches" className="max-h-none overflow-visible">
                    <div className="space-y-1">{rows}</div>
                </CommandList>
            ) : (
                <div className="-mx-4 lg:mx-0 divide-y divide-border/30 lg:border lg:border-border/40 lg:rounded-lg lg:overflow-hidden">
                    {rows}
                </div>
            )}

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Clear search history?"
                description="This will remove every entry from your recent searches. This action cannot be undone."
                confirmText="Clear all"
                variant="destructive"
                onConfirm={() => clearAll({})}
            />
        </section>
    );
});
