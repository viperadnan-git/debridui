"use client";

import { useRouter } from "@bprogress/next/app";
import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button-variants";
import { CommandList } from "@/components/ui/command";
import { getTitleHref } from "@/features/media/utils/title-href";
import {
    useRecordSearchPick,
    useRemoveFromSearchHistory,
    useSearchHistory,
} from "@/features/search/hooks/use-search-history";
import { toHistoryMedia } from "@/features/search/lib/search-pick";
import type { SearchHistory } from "@/lib/db/schema";
import { cn } from "@/lib/utils";
import { ClearHistoryButton } from "./clear-history-button";
import { SEARCH_LIST, TitlesSkeleton } from "./search-results";
import { SearchTitleItem } from "./search-title-item";

const MAX_ENTRIES = 8;

export function SearchHistorySection({ onClose }: { onClose: () => void }) {
    const router = useRouter();
    const { data: history = [], isLoading } = useSearchHistory();
    const { mutate: removeEntry } = useRemoveFromSearchHistory();
    const { mutate: recordPick } = useRecordSearchPick();

    const handleSelect = (entry: SearchHistory) => {
        router.push(getTitleHref({ [entry.metadata.type]: toHistoryMedia(entry) }));
        recordPick({ provider: "trakt", providerId: entry.providerId, title: entry.title, metadata: entry.metadata });
        onClose();
    };

    if (!isLoading && history.length === 0) {
        return (
            <>
                {/* The field points at a list, even an empty one */}
                <CommandList label="Recent searches" />
                <EmptyState
                    icon={<MagnifyingGlassIcon weight="bold" />}
                    title="Find something to watch"
                    description="Search films, series and your files, or paste a link from IMDb or Trakt."
                />
            </>
        );
    }

    return (
        <section className="flex min-h-0 flex-col">
            <div className="flex h-10 shrink-0 items-center justify-between gap-4 px-5 pt-2">
                <h2 className="text-base font-semibold">Recent</h2>
                <ClearHistoryButton disabled={isLoading} />
            </div>

            <CommandList label="Recent searches" className={SEARCH_LIST}>
                {isLoading && <TitlesSkeleton />}
                {history.slice(0, MAX_ENTRIES).map((entry, i) => (
                    <SearchTitleItem
                        key={`${entry.provider}-${entry.providerId}`}
                        media={toHistoryMedia(entry)}
                        type={entry.metadata.type}
                        value={`row-${i}`}
                        onSelect={() => handleSelect(entry)}>
                        {/* A list option cannot hold a button, so this is for the pointer; the keyboard has Shift+Delete */}
                        <span
                            aria-hidden
                            data-remove
                            onClick={(event) => {
                                event.stopPropagation();
                                removeEntry({ provider: entry.provider, providerId: entry.providerId });
                            }}
                            className={cn(
                                buttonVariants({ variant: "ghost", size: "icon-sm" }),
                                "text-muted-foreground opacity-0 group-hover/command-item:opacity-100 group-data-[selected=true]/command-item:opacity-100 hover:bg-fill-strong pointer-coarse:size-11 pointer-coarse:opacity-100"
                            )}>
                            <XIcon weight="bold" />
                        </span>
                    </SearchTitleItem>
                ))}
            </CommandList>
        </section>
    );
}
