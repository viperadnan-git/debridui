"use client";

import { useHotkey } from "@tanstack/react-hotkeys";
import { createContext, useContext, useState } from "react";
import { SearchDialog } from "./search-dialog";

interface SearchContextType {
    open: boolean;
    setOpen: (open: boolean) => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export function useSearch() {
    const context = useContext(SearchContext);
    if (!context) {
        throw new Error("useSearch must be used within a SearchProvider");
    }
    return context;
}

interface SearchProviderProps {
    children: React.ReactNode;
}

export function SearchProvider({ children }: SearchProviderProps) {
    const [open, setOpen] = useState(false);

    // Closed again from inside the dialog, which owns the keyboard. "always" as browsers use the key too
    useHotkey("Mod+K", () => setOpen(true), { requireReset: true, preventDefault: "always" });

    return (
        <SearchContext.Provider value={{ open, setOpen }}>
            {children}
            <SearchDialog open={open} onOpenChange={setOpen} />
        </SearchContext.Provider>
    );
}
