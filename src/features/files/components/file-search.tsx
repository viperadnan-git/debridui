"use client";

import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useEffect, useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

// A new search starts at page 1
const PARAMS = { q: parseAsString.withDefault(""), page: parseAsInteger };

export function FileSearch() {
    const [{ q }, setParams] = useQueryStates(PARAMS);
    // Text that is not searched for yet; without it the field shows the search in the URL
    const [draft, setDraft] = useState<string | null>(null);
    const value = draft ?? q;

    const search = (text: string) => {
        setDraft(null);
        if (text !== q) setParams({ q: text || null, page: null });
    };

    useEffect(() => {
        if (draft === null) return;
        const timer = setTimeout(() => {
            setDraft(null);
            setParams({ q: draft || null, page: null });
        }, 300);
        return () => clearTimeout(timer);
    }, [draft, setParams]);

    return (
        <InputGroup className="flex-1">
            <InputGroupInput
                aria-label="Search files..."
                placeholder="Search files..."
                value={value}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && search(value)}
            />
            <InputGroupAddon>
                <MagnifyingGlassIcon weight="bold" />
            </InputGroupAddon>
            {value && (
                <InputGroupAddon align="inline-end">
                    <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => search("")}>
                        <XIcon weight="bold" />
                    </InputGroupButton>
                </InputGroupAddon>
            )}
        </InputGroup>
    );
}
