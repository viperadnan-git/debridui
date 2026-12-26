"use client";

import { useRouter } from "@bprogress/next/app";
import { useCallback, useEffect, useRef, useState } from "react";
import { CommandInput } from "@/components/ui/command";
import { Spinner } from "@/components/ui/spinner";
import { useRecordSearchPick } from "@/features/search/hooks/use-search-history";
import { useSearchLogic } from "@/features/search/hooks/use-search-logic";
import { toSearchPick } from "@/features/search/lib/search-pick";
import type { DebridFile } from "@/lib/debrid/types";
import type { TraktSearchResult } from "@/lib/trakt";
import { SearchResults } from "./search-results";

interface SearchContentProps {
    onClose: () => void;
    /** Moves the highlight, which Enter opens */
    onHighlight: (value: string) => void;
}

export function SearchContent({ onClose, onHighlight }: SearchContentProps) {
    const listRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const [query, setQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");
    const { mutate: recordPick } = useRecordSearchPick();

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
        return () => clearTimeout(timer);
    }, [query]);

    const search = useSearchLogic({ query: debouncedQuery });
    const { linkedResult, fileResults, traktResults } = search;
    // Remounts the results whenever their composition changes, so cmdk re-registers items in DOM order.
    // Without this, items registered earlier (e.g. trakt) keep "first" status even after files
    // mount above them, and cmdk navigates by registration order, not DOM order.
    const listKey = `${debouncedQuery}:${!!linkedResult}:${!!fileResults?.length}:${!!traktResults?.length}`;

    // cmdk loses its highlight in that remount, and Enter would do nothing
    // biome-ignore lint/correctness/useExhaustiveDependencies: runs for each new list
    useEffect(() => {
        const list = listRef.current;
        if (!list || list.querySelector("[cmdk-item][data-selected=true]")) return;
        onHighlight(list.querySelector("[cmdk-item]")?.getAttribute("data-value") ?? "");
    }, [listKey, onHighlight]);

    const isBusyLoading = search.isFileSearching || search.isTraktSearching;

    const handleFileSelect = useCallback(
        (file: DebridFile) => {
            const searchParams = new URLSearchParams();
            searchParams.set("q", `id:${file.id}`);
            router.push(`/files?${searchParams.toString()}`);

            onClose();
            setQuery("");
        },
        [router, onClose]
    );

    const handleMediaSelect = useCallback(
        (result: TraktSearchResult) => {
            const media = result.movie || result.show;
            const slug = media?.ids?.slug || media?.ids?.imdb;
            if (!slug || !media) return;

            router.push(`/${result.movie ? "movie" : "show"}s/${slug}`);

            // Fire-and-forget
            const pick = toSearchPick(result);
            if (pick) recordPick(pick);

            onClose();
            setQuery("");
        },
        [router, onClose, recordPick]
    );

    const isBusy = query.trim() !== "" && (query.trim() !== debouncedQuery || isBusyLoading);

    return (
        <>
            <div className="relative">
                <CommandInput
                    placeholder="Movies, TV shows, files..."
                    value={query}
                    onValueChange={setQuery}
                    // With nothing typed these keys have no text to delete
                    onKeyDown={(e) => {
                        if (query || !e.shiftKey || (e.key !== "Delete" && e.key !== "Backspace")) return;
                        listRef.current
                            ?.querySelector<HTMLElement>("[cmdk-item][data-selected=true] [data-remove]")
                            ?.click();
                    }}
                    aria-describedby="search-hint"
                    className="pr-10"
                />
                <span id="search-hint" hidden>
                    Shift+Delete removes the highlighted recent search
                </span>
                {isBusy && (
                    <Spinner
                        aria-label="Searching"
                        className="absolute top-1/2 right-4 -translate-y-1/2 text-muted-foreground"
                    />
                )}
            </div>
            {/* biome-ignore lint/a11y/noStaticElementInteractions: only stops Enter on a button from also opening the highlighted row */}
            <div
                ref={listRef}
                onKeyDown={(e) => e.key === "Enter" && e.stopPropagation()}
                className="h-[70vh] scroll-py-1 overflow-y-auto sm:h-[75vh]">
                <SearchResults
                    key={listKey}
                    query={debouncedQuery}
                    search={search}
                    onFileSelect={handleFileSelect}
                    onMediaSelect={handleMediaSelect}
                    onHistoryItemClick={onClose}
                />
            </div>
        </>
    );
}
