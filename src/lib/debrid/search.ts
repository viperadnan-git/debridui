import type { DebridFile } from "./types";

/** Files whose name has every searched word, in any order and with small typos; best match first */
export async function searchFiles(files: DebridFile[], query: string): Promise<DebridFile[]> {
    const { default: Fuse } = await import("fuse.js");
    // Fuzzy matching would take S01E05 for S01E04, so words with digits must be exact
    const exact = query
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter((word) => /\d/.test(word));
    const candidates = files.filter(({ name }) => exact.every((word) => name.toLowerCase().includes(word)));

    return new Fuse(candidates, {
        keys: ["name"],
        useTokenSearch: true,
        tokenMatch: "all",
        ignoreLocation: true,
        ignoreDiacritics: true,
        threshold: 0.2,
    })
        .search(query)
        .map(({ item }) => item);
}
