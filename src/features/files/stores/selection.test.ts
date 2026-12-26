import { expect, test } from "bun:test";
import { useSelectionStore } from "./selection";

const store = () => useSelectionStore.getState();
const selected = () => Object.fromEntries([...store().selectedNodesByFile].map(([id, nodes]) => [id, [...nodes]]));

test("selecting a range takes whole torrents, and clearing it leaves none partly selected", () => {
    store().registerFileNodes("a", ["a1", "a2"]);
    store().updateNodeSelection("a", new Set(["a1"]));

    store().selectFiles(["a", "b"], true);
    expect([...store().selectedFileIds]).toEqual(["a", "b"]);
    // "b" has not loaded its files yet
    expect(selected()).toEqual({ a: ["a1", "a2"] });

    store().updateNodeSelection("a", new Set(["a1"]));
    store().selectFiles(["a"], false);
    expect([...store().selectedFileIds]).toEqual(["b"]);
    expect(selected()).toEqual({});
});
