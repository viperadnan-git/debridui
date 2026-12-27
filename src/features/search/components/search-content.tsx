"use client";

import { useRouter } from "@bprogress/next/app";
import { useHotkey } from "@tanstack/react-hotkeys";
import { Command as CommandPrimitive } from "cmdk";
import { useRef } from "react";
import { InputGroupInput } from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { getFileHref } from "@/features/files/utils/file";
import { getTitleHref } from "@/features/media/utils/title-href";
import { useRecordSearchPick, useSearchHistory } from "@/features/search/hooks/use-search-history";
import { MIN_QUERY_LENGTH, useSearchLogic } from "@/features/search/hooks/use-search-logic";
import { useSearchQuery } from "@/features/search/hooks/use-search-query";
import { toSearchPick } from "@/features/search/lib/search-pick";
import type { DebridFile } from "@/lib/debrid/types";
import type { TraktSearchResult } from "@/lib/trakt";
import { SearchField } from "./search-field";
import { SearchHistorySection } from "./search-history-section";
import { SearchResults } from "./search-results";

export function SearchContent({ onClose }: { onClose: () => void }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const { query, setQuery, debouncedQuery } = useSearchQuery();
    const { mutate: recordPick } = useRecordSearchPick();

    const search = useSearchLogic(debouncedQuery);
    const isSearch = debouncedQuery.length >= MIN_QUERY_LENGTH;
    const { data: history } = useSearchHistory();

    useHotkey("Mod+K", onClose, { requireReset: true });

    const open = (href: string) => {
        router.push(href);
        onClose();
    };

    const handleMediaSelect = (result: TraktSearchResult) => {
        // Fire-and-forget
        const pick = toSearchPick(result);
        if (pick) recordPick(pick);
        open(getTitleHref(result));
    };

    return (
        <>
            <div className="shrink-0 p-3 pb-1">
                <SearchField
                    query={query}
                    isLoading={query.trim() !== debouncedQuery || !search.isSettled}
                    onClear={() => {
                        setQuery("");
                        inputRef.current?.focus();
                    }}
                    className="h-12">
                    <CommandPrimitive.Input
                        asChild
                        value={query}
                        onValueChange={setQuery}
                        // With nothing typed these keys have no text to delete
                        onKeyDown={(e) => {
                            if (query || !e.shiftKey || (e.key !== "Delete" && e.key !== "Backspace")) return;
                            listRef.current
                                ?.querySelector<HTMLElement>("[cmdk-item][data-selected=true] [data-remove]")
                                ?.click();
                        }}>
                        <InputGroupInput
                            ref={inputRef}
                            enterKeyHint="go"
                            aria-label="Search films, series and files"
                            aria-describedby="search-hint"
                            placeholder="Films, series or files"
                        />
                    </CommandPrimitive.Input>
                </SearchField>
            </div>

            {/* biome-ignore lint/a11y/noStaticElementInteractions: only stops Enter on a button from also opening the highlighted row */}
            <div
                ref={listRef}
                onKeyDown={(e) => e.key === "Enter" && e.stopPropagation()}
                className="flex min-h-0 flex-1 flex-col">
                {isSearch ? (
                    <SearchResults
                        key={debouncedQuery}
                        query={debouncedQuery}
                        search={search}
                        onFileSelect={(file: DebridFile) => open(getFileHref(file.id))}
                        // The arrows go on from the field. On touch that would bring up the keyboard
                        onFilter={() => {
                            // Back to the first row, which the next list then highlights: cmdk has no other way to ask
                            listRef.current?.dispatchEvent(
                                new KeyboardEvent("keydown", { key: "Home", bubbles: true })
                            );
                            if (!window.matchMedia("(pointer: coarse)").matches) inputRef.current?.focus();
                        }}
                        onMediaSelect={handleMediaSelect}
                    />
                ) : (
                    <SearchHistorySection onClose={onClose} />
                )}
            </div>

            <div className="flex shrink-0 items-center gap-5 border-t border-hairline px-5 py-2.5 text-xs text-muted-foreground max-md:hidden pointer-coarse:hidden [@media(height<32rem)]:hidden">
                <span className="flex items-center gap-1.5">
                    <Kbd>↑</Kbd>
                    <Kbd>↓</Kbd>
                    Move
                </span>
                <span className="flex items-center gap-1.5">
                    <Kbd>↵</Kbd>
                    Open
                </span>
                {!isSearch && !!history?.length && (
                    <span id="search-hint" className="flex items-center gap-1.5">
                        <Kbd>Shift</Kbd>
                        <Kbd>Delete</Kbd>
                        Remove from recent
                    </span>
                )}
                <span className="ml-auto flex items-center gap-1.5">
                    <Kbd>Esc</Kbd>
                    Close
                </span>
            </div>
        </>
    );
}
