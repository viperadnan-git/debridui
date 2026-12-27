import { expect, test } from "bun:test";
import { searchFiles } from "./search";
import type { DebridFile } from "./types";

const files = [
    "I.AM.Hellow.World",
    "World.War.Z.2013",
    "Interstellar.2014.IMAX",
    "The.Boys.S01E04.1080p",
    "The.Boys.S01E05.1080p",
    "Amélie.2001",
].map((name) => ({ name }) as DebridFile);
const search = (query: string) => searchFiles(files, query).map(({ name }) => name);

test("finds every word, in any order", () => {
    expect(search("hello world")).toEqual(["I.AM.Hellow.World"]);
    expect(search("world hello")).toEqual(["I.AM.Hellow.World"]);
    expect(search("imax stellar")).toEqual(["Interstellar.2014.IMAX"]);
});

test("forgives typos and accents", () => {
    expect(search("interstelar")).toEqual(["Interstellar.2014.IMAX"]);
    expect(search("amelie")).toEqual(["Amélie.2001"]);
});

test("numbers must be exact", () => {
    expect(search("boys s01e04")).toEqual(["The.Boys.S01E04.1080p"]);
    expect(search("interstellar 2015")).toEqual([]);
});
