"use client";

import { CommandItem } from "@/components/ui/command";
import type { DebridFile } from "@/lib/debrid/types";
import { cn } from "@/lib/utils";
import { FileDetails } from "./file-details";
import { SEARCH_ITEM } from "./search-title-item";

interface SearchFileItemProps {
    file: DebridFile;
    value: string;
    onSelect: (file: DebridFile) => void;
}

export function SearchFileItem({ file, value, onSelect }: SearchFileItemProps) {
    return (
        <CommandItem
            value={value}
            onSelect={() => onSelect(file)}
            data-file-id={file.id}
            className={cn(SEARCH_ITEM, "data-menu-open:bg-muted")}>
            <FileDetails file={file} />
        </CommandItem>
    );
}
