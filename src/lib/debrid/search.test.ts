import { expect, test } from "bun:test";
import { searchFiles } from "./search";
import type { DebridFile } from "./types";

const files = [
    "I.AM.Hellow.World",
    "World.Map.Q.2013",
    "Moonlantern.2014.IMAX",
    "The.Robots.S01E04.1080p",
    "The.Robots.S01E05.1080p",
    "Zoélie.2001",
].map((name) => ({ name }) as DebridFile);
const search = (query: string) => searchFiles(files, query).map(({ name }) => name);

test("finds every word, in any order", () => {
    expect(search("hello world")).toEqual(["I.AM.Hellow.World"]);
    expect(search("world hello")).toEqual(["I.AM.Hellow.World"]);
    expect(search("imax lantern")).toEqual(["Moonlantern.2014.IMAX"]);
});

test("forgives typos and accents", () => {
    expect(search("moonlanern")).toEqual(["Moonlantern.2014.IMAX"]);
    expect(search("zoelie")).toEqual(["Zoélie.2001"]);
});

test("numbers must be exact", () => {
    expect(search("robots s01e04")).toEqual(["The.Robots.S01E04.1080p"]);
    expect(search("moonlantern 2015")).toEqual([]);
});
