"use client";

import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { memo, useEffect, useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import type { DebridFile } from "@/lib/debrid/types";
import { debridRetry } from "@/lib/query-client";

interface FileSearchProps {
    onSearchResults: (results: DebridFile[] | null, isSearching: boolean) => void;
}

export const FileSearch = memo(function FileSearch({ onSearchResults }: FileSearchProps) {
    const searchParams = useSearchParams();
    const router = useRouter();
    const queryParam = searchParams.get("q") || "";
    const [searchQuery, setSearchQuery] = useState<string>(queryParam);
    const { client, currentAccount } = useAuthGuaranteed();

    // Check if this is an ID search
    const isIdSearch = queryParam.trim().startsWith("id:");
    const torrentId = isIdSearch ? queryParam.trim().substring(3) : null;

    // Search files query
    const { data: searchResults, isLoading: isSearching } = useQuery<DebridFile[]>({
        queryKey: [currentAccount.id, isIdSearch ? "findTorrentById" : "findTorrents", queryParam],
        queryFn: async () => {
            if (isIdSearch && torrentId) {
                const result = await client.findTorrentById(torrentId);
                return result ? [result] : [];
            }
            return client.findTorrents(queryParam);
        },
        enabled: !!queryParam,
        staleTime: 5_000,
        retry: debridRetry(),
    });

    // Update URL when search query changes
    useEffect(() => {
        if (searchQuery === queryParam) return;

        const timer = setTimeout(() => {
            const params = new URLSearchParams(searchParams.toString());
            if (searchQuery) {
                params.set("q", searchQuery);
            } else {
                params.delete("q");
            }
            params.delete("page");
            router.replace(`?${params.toString()}`, { scroll: false });
        }, 750);
        return () => clearTimeout(timer);
    }, [searchQuery, queryParam, searchParams, router]);

    // Update local state when URL param changes
    useEffect(() => {
        setSearchQuery(queryParam);
    }, [queryParam]);

    // Notify parent of search results
    useEffect(() => {
        onSearchResults(queryParam ? (searchResults ?? null) : null, isSearching);
    }, [queryParam, searchResults, isSearching, onSearchResults]);

    return <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search files..." />;
});

interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    onSubmit?: (value: string) => void;
}

function SearchBar({ value, onChange, placeholder = "Search files...", onSubmit }: SearchBarProps) {
    return (
        <InputGroup className="flex-1">
            <InputGroupInput
                aria-label={placeholder}
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter") {
                        onSubmit?.(value);
                    }
                }}
            />
            <InputGroupAddon>
                <MagnifyingGlassIcon weight="bold" />
            </InputGroupAddon>
            {value && (
                <InputGroupAddon align="inline-end">
                    <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => onChange("")}>
                        <XIcon weight="bold" />
                    </InputGroupButton>
                </InputGroupAddon>
            )}
        </InputGroup>
    );
}
