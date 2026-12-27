"use client";

import { CommandItem } from "@/components/ui/command";
import type { DebridFile } from "@/lib/debrid/types";
import { FileDetails } from "./file-details";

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
            className="cursor-pointer gap-3.5 p-2 pr-3 data-menu-open:bg-muted">
            <FileDetails file={file} />
        </CommandItem>
    );
}
