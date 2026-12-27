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
const search = async (query: string) => (await searchFiles(files, query)).map(({ name }) => name);

test("finds every word, in any order", async () => {
    expect(await search("hello world")).toEqual(["I.AM.Hellow.World"]);
    expect(await search("world hello")).toEqual(["I.AM.Hellow.World"]);
    expect(await search("imax lantern")).toEqual(["Moonlantern.2014.IMAX"]);
});

test("forgives typos and accents", async () => {
    expect(await search("moonlanern")).toEqual(["Moonlantern.2014.IMAX"]);
    expect(await search("zoelie")).toEqual(["Zoélie.2001"]);
});

test("numbers must be exact", async () => {
    expect(await search("robots s01e04")).toEqual(["The.Robots.S01E04.1080p"]);
    expect(await search("moonlantern 2015")).toEqual([]);
});
