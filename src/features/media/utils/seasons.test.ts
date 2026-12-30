import { expect, test } from "bun:test";
import type { TraktSeason } from "@/lib/trakt";
import { pickSeason } from "./seasons";

const season = (number: number, first_aired?: string) => ({ number, first_aired }) as TraktSeason;
const seasons = [season(0, "2021-12-16"), season(1, "2022-02-18"), season(2, "2025-01-17"), season(3)];
const open = (...args: [string | null, number?]) => pickSeason(seasons, ...args)?.number;

test("opens the season in the URL, then the one being watched, then the first", () => {
    expect(open("0")).toBe(0);
    expect(open("2", 1)).toBe(2);
    expect(open(null, 2)).toBe(2);
    expect(open(null)).toBe(1);
    expect(open("nonsense")).toBe(1);
    expect(open(null, 9)).toBe(1);
    expect(pickSeason([season(0), season(4)], null)?.number).toBe(4);
    expect(pickSeason([], null)).toBeUndefined();
});

test("latest is the last season that has started", () => {
    expect(open("latest")).toBe(2);
    expect(pickSeason([season(0), season(1), season(2)], "latest")?.number).toBe(2);
});
