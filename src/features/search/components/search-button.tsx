"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { detectPlatform } from "@/lib/media/player";
import { cn } from "@/lib/utils";
import { Platform } from "@/types";
import { useSearch } from "./search-provider";

export function SearchShortcut() {
    const platform = detectPlatform();
    return platform === Platform.MACOS || platform === Platform.IOS ? "⌘K" : "Ctrl K";
}

interface SearchButtonProps {
    className?: string;
}

export const SearchButton = memo(function SearchButton({ className }: SearchButtonProps) {
    const { setOpen } = useSearch();

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={() => setOpen(true)}
            className={cn("text-muted-foreground hover:text-foreground", className)}>
            <MagnifyingGlassIcon weight="bold" />
            <span className="max-sm:sr-only">Search</span>
            <Kbd className="ml-1 max-md:hidden">
                <SearchShortcut />
            </Kbd>
        </Button>
    );
});
