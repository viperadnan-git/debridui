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
import { getHistoryHref, getHistoryPoster } from "@/features/search/lib/search-pick";
import type { SearchHistory } from "@/lib/db/schema";
import { cn } from "@/lib/utils";
import { SearchItemWrapper } from "./search-item-wrapper";

const MAX_ENTRIES = 8;

const HistoryRow = memo(function HistoryRow({
    entry,
    onSelect,
    onRemove,
}: {
    entry: SearchHistory;
    onSelect: (entry: SearchHistory) => void;
    onRemove: () => void;
}) {
    const [imgError, setImgError] = useState(false);
    const poster = getHistoryPoster(entry);
    const { type, subtitle, year, rating } = entry.metadata;
    const kicker = type === "movie" ? "Film" : "Series";
    const Icon = type === "movie" ? FilmSlateIcon : TelevisionSimpleIcon;

    const remove = (event: MouseEvent) => {
        event.stopPropagation();
        onRemove();
    };

    return (
        <SearchItemWrapper
            data={entry}
            onSelect={onSelect}
            commandValue={`history-${entry.provider}-${entry.providerId}`}
            commandKeywords={[entry.title, kicker, subtitle ?? ""]}>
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
            {/* A list option cannot hold a button, so this is for the mouse; the keyboard has Shift+Delete */}
            <span
                aria-hidden
                data-remove
                onClick={remove}
                className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "text-muted-foreground")}>
                <XIcon weight="bold" />
            </span>
        </SearchItemWrapper>
    );
});

export const SearchHistorySection = memo(function SearchHistorySection({ onItemClick }: { onItemClick?: () => void }) {
    const router = useRouter();
    const { data: history = [] } = useSearchHistory();
    const { mutate: removeEntry } = useRemoveFromSearchHistory();
    const { mutate: clearAll } = useClearSearchHistory();
    const { mutate: recordPick } = useRecordSearchPick();
    const [confirmOpen, setConfirmOpen] = useState(false);

    if (history.length === 0) return <CommandList />;

    const entries = history.slice(0, MAX_ENTRIES);

    const handleSelect = (entry: SearchHistory) => {
        router.push(getHistoryHref(entry));
        recordPick({ provider: "trakt", providerId: entry.providerId, title: entry.title, metadata: entry.metadata });
        onItemClick?.();
    };

    const rows = entries.map((entry) => (
        <HistoryRow
            key={`${entry.provider}-${entry.providerId}`}
            entry={entry}
            onSelect={handleSelect}
            onRemove={() => removeEntry({ provider: entry.provider, providerId: entry.providerId })}
        />
    ));

    return (
        <section className="space-y-4 sm:space-y-5">
            <div className="flex items-center justify-between gap-2 px-4 lg:px-5">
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

            <CommandList label="Recent searches" className="max-h-none overflow-visible">
                <div className="space-y-1">{rows}</div>
            </CommandList>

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
