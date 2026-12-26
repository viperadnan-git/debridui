"use client";

import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { MIN_QUERY_LENGTH } from "@/features/search/hooks/use-search-logic";

export const SEARCH_INPUT = "h-full pl-3! text-base md:text-base";

interface SearchFieldProps {
    query: string;
    /** Results for the query are still on their way */
    isLoading: boolean;
    onClear: () => void;
    className?: string;
    /** The input */
    children: ReactNode;
}

export function SearchField({ query, isLoading, onClear, className, children }: SearchFieldProps) {
    const length = query.trim().length;

    return (
        <InputGroup className={className}>
            <InputGroupAddon className="pl-4.5">
                {isLoading && length >= MIN_QUERY_LENGTH ? (
                    <Spinner aria-label="Searching" className="size-5" />
                ) : (
                    <MagnifyingGlassIcon weight="bold" className="size-5" />
                )}
            </InputGroupAddon>
            {children}
            {query !== "" && (
                <InputGroupAddon align="inline-end">
                    {length > 0 && length < MIN_QUERY_LENGTH && (
                        <span className="font-normal">Type at least {MIN_QUERY_LENGTH} characters</span>
                    )}
                    <InputGroupButton
                        size="icon-sm"
                        aria-label="Clear search"
                        className="max-md:size-11"
                        // In the dialog, Enter here must not also open the highlighted row
                        onKeyDown={(e) => e.key === "Enter" && e.stopPropagation()}
                        onClick={onClear}>
                        <XIcon weight="bold" />
                    </InputGroupButton>
                </InputGroupAddon>
            )}
        </InputGroup>
    );
}
