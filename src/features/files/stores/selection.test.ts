import { beforeEach, describe, expect, test } from "bun:test";
import { getShiftRange, useSelectionStore } from "./selection";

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

describe("getShiftRange", () => {
    const ids = ["a", "b", "c", "d"];
    const selection = (...files: string[]) => new Map(files.map((id) => [id, true as const]));

    test("selects from the last selected file, in either direction", () => {
        expect(getShiftRange(ids, "a", "c", true, selection("a"))).toEqual(["a", "b", "c"]);
        expect(getShiftRange(ids, "d", "b", true, selection("d"))).toEqual(["b", "c", "d"]);
    });

    test("does not bring back a file that was deselected or cleared", () => {
        expect(getShiftRange(ids, "a", "c", true, selection())).toEqual(["c"]);
        expect(getShiftRange(ids, "a", "c", true, selection("d"))).toEqual(["c"]);
    });

    test("clears a range after deselecting its first file", () => {
        expect(getShiftRange(ids, "b", "d", false, selection("a", "c", "d"))).toEqual(["b", "c", "d"]);
    });

    test("takes one file without a start on this page", () => {
        expect(getShiftRange(ids, null, "c", true, selection("a"))).toEqual(["c"]);
        expect(getShiftRange(ids, "z", "c", true, selection("z"))).toEqual(["c"]);
    });
});
