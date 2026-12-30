import { beforeEach, expect, test } from "bun:test";
import type { DebridClient } from "@/lib/debrid/client";
import type { DebridFile, DebridFileNode } from "@/lib/debrid/types";
import { queryClient } from "@/lib/query-client";
import { fetchDownloadLinks, sortTorrentFiles } from "./file";

const file = (id: string, more: Partial<DebridFile> = {}): DebridFile => ({
    id,
    name: id,
    size: 1,
    status: "completed",
    createdAt: new Date(1e12),
    ...more,
});
const nodes = (id: string) =>
    ["1", "2"].map(
        (n): DebridFileNode => ({ id: `${id}${n}`, name: `${n}.mkv`, size: 1e9, type: "file", children: [] })
    );

let requests: string[] = [];
const client = {
    getTorrentFiles: async (id: string) => {
        requests.push(id);
        if (id === "broken") throw new Error("down");
        return nodes(id);
    },
    getDownloadLink: async ({ fileNode }: { fileNode: DebridFileNode }) => {
        requests.push(fileNode.id);
        return { link: fileNode.id, name: fileNode.name, size: 1 };
    },
} as unknown as DebridClient;
const links = async (...targets: Parameters<typeof fetchDownloadLinks>[0]) =>
    (await fetchDownloadLinks(targets, client, "account")).map(({ link }) => link);

beforeEach(() => {
    queryClient.clear();
    requests = [];
});

test("gets the links of whole torrents and of single items", async () => {
    expect(await links([file("a"), true], [file("b", { files: nodes("b") }), new Set(["b2"])])).toEqual([
        "a1",
        "a2",
        "b2",
    ]);
    // "b" came with its items
    expect(requests).toEqual(["a", "a1", "a2", "b2"]);
});

test("one torrent that fails does not hold back the rest", async () => {
    expect(await links([file("broken"), true], [file("a"), true])).toEqual(["a1", "a2"]);
    expect(links([file("broken"), true])).rejects.toThrow();
});

test("asks again for a link that is too old", async () => {
    const key = ["account", "getDownloadLink", "a1", false];
    const saved = { link: "saved", name: "1.mkv", size: 1 };
    const target = [file("a", { files: nodes("a") }), new Set(["a1"])] as [DebridFile, Set<string>];

    queryClient.setQueryData(key, saved);
    expect(await links(target)).toEqual(["saved"]);

    queryClient.setQueryData(key, saved, { updatedAt: Date.now() - 24 * 60 * 60 * 1000 });
    expect(await links(target)).toEqual(["a1"]);
});

test("sorts numbers in names by value", () => {
    const names = ["Ep 10", "ep 2", "Ep 1"].map((name) => file(name));
    expect(sortTorrentFiles(names, "name", "asc").map(({ name }) => name)).toEqual(["Ep 1", "ep 2", "Ep 10"]);
});
