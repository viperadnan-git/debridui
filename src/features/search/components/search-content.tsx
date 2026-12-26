"use client";

import { useRouter } from "@bprogress/next/app";
import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CommandInput } from "@/components/ui/command";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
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
                <div className="relative">
                    <CommandInput
                        ref={inputRef}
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
                    className={cn("h-[70vh] scroll-py-1 overflow-y-auto sm:h-[75vh]", className)}>
                    <SearchResults
                        key={listKey}
                        query={debouncedQuery}
                        search={search}
                        onFileSelect={handleFileSelect}
                        onMediaSelect={handleMediaSelect}
                        onHistoryItemClick={onClose}
                        variant="modal"
                    />
                </div>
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
                <InputGroup className="h-11 sm:h-12">
                    <InputGroupInput
                        ref={inputRef}
                        id={SEARCH_INPUT_ID}
                        type="search"
                        aria-label="Search"
                        placeholder="Movies, TV shows, files..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="md:text-base [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
                    />
                    <InputGroupAddon className="pl-4">
                        {isBusy ? <Spinner aria-label="Searching" /> : <MagnifyingGlassIcon weight="bold" />}
                    </InputGroupAddon>
                    {query !== "" && (
                        <InputGroupAddon align="inline-end">
                            <InputGroupButton
                                size="icon-sm"
                                aria-label="Clear search"
                                onClick={() => {
                                    setQuery("");
                                    inputRef.current?.focus();
                                }}>
                                <XIcon weight="bold" />
                            </InputGroupButton>
                        </InputGroupAddon>
                    )}
                </InputGroup>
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
