"use client";

import { createContext, useContext } from "react";

const HighlightContext = createContext("");

/** The search text that every `Highlight` inside marks */
export const HighlightProvider = HighlightContext.Provider;

/** Splits text around the searched words: every second part is a match */
export function splitMatches(text: string, query: string) {
    // Release names join words with dots or dashes, so only letters and digits count
    const words = query.split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean);
    if (words.length === 0) return [text];

    const pattern = words
        .sort((a, b) => b.length - a.length)
        // Next to other words, "a" or "of" would mark letters all over the name
        .map((word) => (words.length > 1 && word.length < 3 ? `(?<![\\p{L}\\p{N}])${word}(?![\\p{L}\\p{N}])` : word))
        .join("|");
    return text.split(new RegExp(`(${pattern})`, "giu"));
}

/** Text with the searched words marked; plain outside a search */
export function Highlight({ children }: { children: string }) {
    const query = useContext(HighlightContext);

    return splitMatches(children, query).map((part, i) =>
        i % 2 ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: parts have no identity but their position
            <mark key={i} className="rounded-xs bg-brand/30 text-inherit">
                {part}
            </mark>
        ) : (
            part
        )
    );
}
