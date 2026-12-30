"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { detectPlatform } from "@/lib/media/player";
import { Platform } from "@/types";
import { useSearch } from "./search-provider";

/** Looks like the field it opens */
export function SearchButton() {
    const { open, setOpen } = useSearch();
    const platform = detectPlatform();

    return (
        <Button
            variant="ghost"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="w-52 shrink-0 justify-start bg-foreground/10 pr-1.5 pl-3 font-normal text-foreground/80 hover:bg-foreground/15 aria-expanded:bg-foreground/15 lg:w-72 dark:hover:bg-foreground/15">
            <MagnifyingGlassIcon weight="bold" />
            Search
            <Kbd className="ml-auto bg-foreground/10 text-foreground/80 pointer-coarse:hidden">
                {platform === Platform.MACOS || platform === Platform.IOS ? "⌘K" : "Ctrl K"}
            </Kbd>
        </Button>
    );
}
