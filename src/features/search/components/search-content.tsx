"use client";

import { useRouter } from "@bprogress/next/app";
import { Command as CommandPrimitive } from "cmdk";
import { Loader2, Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { useRecordSearchPick } from "@/features/search/hooks/use-search-history";
import { useSearchLogic } from "@/features/search/hooks/use-search-logic";
import { SEARCH_INPUT_ID, takeFocusRequest } from "@/features/search/lib/search-focus";
import type { DebridFile } from "@/lib/debrid/types";
import { getPosterUrl } from "@/lib/media/images";
import type { TraktSearchResult } from "@/lib/trakt";
import { cn } from "@/lib/utils";
import { SearchResults } from "./search-results";

interface SearchContentProps {
    defaultQuery?: string;
    onClose?: () => void;
    /** Modal only: moves the highlight, which Enter opens */
    onHighlight?: (value: string) => void;
    variant?: "modal" | "page";
    className?: string;
}

export function SearchContent({
    defaultQuery = "",
    onClose,
    onHighlight,
    variant = "modal",
    className,
}: SearchContentProps) {
    const listRef = useRef<HTMLDivElement>(null);
    const syncQueryParam = variant === "page";
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState(defaultQuery);
    const [debouncedQuery, setDebouncedQuery] = useState(defaultQuery);
    const { mutate: recordPick } = useRecordSearchPick();

    // On phones the page opens without the keyboard, unless it was asked for
    useEffect(() => {
        if (variant !== "page") return;
        if (takeFocusRequest() || window.matchMedia("(min-width: 768px)").matches) inputRef.current?.focus();
    }, [variant]);

    // Debounce the query and (page variant only) mirror it to the URL's `?q=` param.
    // Uses history.replaceState directly so the global progress bar (hooked into
    // next/navigation transitions) doesn't fire on every keystroke.
    useEffect(() => {
        const timer = setTimeout(() => {
            const trimmed = query.trim();
            setDebouncedQuery(trimmed);
            if (!syncQueryParam) return;
            const params = new URLSearchParams(window.location.search);
            if ((params.get("q") ?? "") === trimmed) return;
            if (trimmed) params.set("q", trimmed);
            else params.delete("q");
            const qs = params.toString();
            const url = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
            window.history.replaceState(window.history.state, "", url);
        }, 300);
        return () => clearTimeout(timer);
    }, [query, syncQueryParam]);

    const search = useSearchLogic({ query: debouncedQuery, enabled: true });
    const { linkedResult, fileResults, traktResults, sourceResults } = search;
    // Remounts the results whenever their composition changes, so cmdk re-registers items in DOM order.
    // Without this, items registered earlier (e.g. trakt) keep "first" status even after files
    // mount above them, and cmdk navigates by registration order, not DOM order.
    const listKey = `${debouncedQuery}:${!!linkedResult}:${!!fileResults?.length}:${!!traktResults?.length}:${!!sourceResults?.length}`;

    // cmdk loses its highlight in that remount, and Enter would do nothing
    // biome-ignore lint/correctness/useExhaustiveDependencies: runs for each new list
    useEffect(() => {
        const list = listRef.current;
        if (!list || list.querySelector("[cmdk-item][data-selected=true]")) return;
        onHighlight?.(list.querySelector("[cmdk-item]")?.getAttribute("data-value") ?? "");
    }, [listKey, onHighlight]);

    const isBusyLoading = search.isFileSearching || search.isTraktSearching || search.isSourceSearching;

    const handleFileSelect = useCallback(
        (file: DebridFile) => {
            const searchParams = new URLSearchParams();
            searchParams.set("q", `id:${file.id}`);
            router.push(`/files?${searchParams.toString()}`);

            if (variant === "modal" && onClose) {
                onClose();
                setQuery("");
            }
        },
        [router, onClose, variant]
    );

    const handleMediaSelect = useCallback(
        (result: TraktSearchResult) => {
            const media = result.movie || result.show;
            const slug = media?.ids?.slug || media?.ids?.imdb;
            if (!slug || !media) return;

            const type = result.movie ? "movie" : "show";
            router.push(`/${type}s/${slug}`);

            // Fire-and-forget: record the pick to search history
            if (media.ids?.trakt) {
                recordPick({
                    provider: "trakt",
                    providerId: String(media.ids.trakt),
                    title: media.title,
                    metadata: {
                        kind: "trakt",
                        type,
                        slug: media.ids.slug,
                        imdbId: media.ids.imdb,
                        year: media.year,
                        rating: media.rating,
                        subtitle: media.overview ?? undefined,
                        posterUrl: getPosterUrl(media.images) ?? undefined,
                    },
                });
            }

            if (variant === "modal" && onClose) {
                onClose();
                setQuery("");
            }
        },
        [router, onClose, variant, recordPick]
    );

    const isBusy = query.trim() !== "" && (query.trim() !== debouncedQuery || isBusyLoading);

    if (variant === "modal") {
        return (
            <>
                <div className="relative border-b border-border/50">
                    {isBusy ? (
                        <Loader2
                            aria-label="Searching"
                            className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-4 text-primary animate-spin"
                        />
                    ) : (
                        <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    )}
                    <CommandPrimitive.Input
                        data-slot="command-input"
                        ref={inputRef}
                        placeholder="Movies, TV shows, files..."
                        value={query}
                        onValueChange={setQuery}
                        className="w-full h-11 sm:h-12 lg:h-13 pl-10 sm:pl-11 pr-10 sm:pr-11 bg-transparent text-sm sm:text-base outline-none placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
                    />
                </div>
                <CommandList ref={listRef} className={cn("h-[70vh] sm:h-[75vh] overflow-y-auto", className)}>
                    <SearchResults
                        key={listKey}
                        query={debouncedQuery}
                        search={search}
                        onFileSelect={handleFileSelect}
                        onMediaSelect={handleMediaSelect}
                        onHistoryItemClick={onClose}
                        variant="modal"
                    />
                </CommandList>
            </>
        );
    }

    // Page variant
    return (
        <div className={cn("space-y-8", className)}>
            <form
                className="sticky top-[env(safe-area-inset-top)] md:top-12 z-20 -mx-4 lg:mx-0 px-4 lg:px-0 py-3 bg-background/85 backdrop-blur-md"
                onSubmit={(e) => {
                    e.preventDefault();
                    inputRef.current?.blur();
                }}>
                <div className="relative">
                    {isBusy ? (
                        <Loader2
                            aria-label="Searching"
                            className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-4 text-primary animate-spin"
                        />
                    ) : (
                        <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    )}
                    <Input
                        ref={inputRef}
                        id={SEARCH_INPUT_ID}
                        type="search"
                        placeholder="Movies, TV shows, files..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="pl-10 pr-10 sm:pl-11 sm:pr-11 h-10 sm:h-12 lg:h-13 text-sm sm:text-base lg:text-base transition-colors [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
                    />
                    {query !== "" && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => {
                                setQuery("");
                                inputRef.current?.focus();
                            }}
                            className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 size-6 sm:size-7 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer">
                            <X className="size-4" />
                        </button>
                    )}
                </div>
            </form>

            <SearchResults
                query={debouncedQuery}
                search={search}
                onFileSelect={handleFileSelect}
                onMediaSelect={handleMediaSelect}
                variant="page"
            />
        </div>
    );
}
