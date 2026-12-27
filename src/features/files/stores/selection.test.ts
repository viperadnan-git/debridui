import { beforeEach, expect, test } from "bun:test";
import { useSelectionStore } from "./selection";

const store = () => useSelectionStore.getState();
const selected = () =>
    Object.fromEntries([...store().selected].map(([id, nodes]) => [id, nodes === true ? true : [...nodes]]));
const ALL = ["a1", "a2", "a3"];

beforeEach(() => store().clearAll());

test("selecting or clearing whole torrents leaves the others alone", () => {
    store().selectFiles(["other"], true);
    store().selectNodes("a", ["a1"], true, ALL);

    store().selectFiles(["a", "b"], true);
    expect(selected()).toEqual({ other: true, a: true, b: true });

    store().selectFiles(["a", "b"], false);
    expect(selected()).toEqual({ other: true });
});

test("a torrent is whole only while every item is selected", () => {
    store().selectNodes("a", ["a1"], true, ALL);
    expect(selected()).toEqual({ a: ["a1"] });

    store().selectNodes("a", ["a2", "a3"], true, ALL);
    expect(selected()).toEqual({ a: true });

    store().selectNodes("a", ["a2"], false, ALL);
    expect(selected()).toEqual({ a: ["a1", "a3"] });

    store().selectNodes("a", ALL, false, ALL);
    expect(selected()).toEqual({});
});
