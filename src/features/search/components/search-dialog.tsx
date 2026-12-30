"use client";

import { Command, CommandDialog } from "@/components/ui/command";
import { SearchContent } from "./search-content";

interface SearchDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
    const handleClose = () => {
        onOpenChange(false);
    };

    return (
        <CommandDialog
            title="Search"
            description="Search films, series and your files"
            open={open}
            onOpenChange={onOpenChange}
            className="top-(--inset) h-[min(46rem,100dvh-2*var(--inset))] grid-rows-[minmax(0,1fr)] [--inset:clamp(1rem,9dvh,6rem)] sm:max-w-[min(48rem,100%-2rem)]">
            <Command label="Search" shouldFilter={false} className="p-0">
                <SearchContent onClose={handleClose} />
            </Command>
        </CommandDialog>
    );
}
