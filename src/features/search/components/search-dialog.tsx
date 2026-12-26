"use client";

import { useState } from "react";
import { Command, CommandDialog } from "@/components/ui/command";
import { SearchContent } from "./search-content";

interface SearchDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
    const [highlighted, setHighlighted] = useState("");
    const handleClose = () => {
        onOpenChange(false);
    };

    return (
        <CommandDialog
            open={open}
            onOpenChange={onOpenChange}
            className="w-11/12 sm:w-5/6 sm:max-w-none md:max-w-2xl lg:max-w-4xl p-0">
            <Command label="Search" shouldFilter={false} value={highlighted} onValueChange={setHighlighted}>
                <SearchContent variant="modal" onClose={handleClose} onHighlight={setHighlighted} />
            </Command>
        </CommandDialog>
    );
}
