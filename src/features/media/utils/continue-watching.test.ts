import { expect, test } from "bun:test";
import type { PlaybackHistory } from "@/lib/db/schema";
import type { TraktUpNextItem } from "@/lib/trakt";
import { isTraktAhead, mergeContinueWatching } from "./continue-watching";

const played = (imdbId: string, episode: number, time: string) =>
    ({ imdbId, type: "show", title: imdbId, season: 1, episode, updatedAt: new Date(time) }) as PlaybackHistory;

const upNext = (imdb: string | undefined, episode: number | null, time: string | null) =>
    ({
        show: { title: imdb, ids: { imdb } },
        progress: { next_episode: episode && { season: 1, number: episode }, last_watched_at: time },
    }) as unknown as TraktUpNextItem;

const summary = (...args: Parameters<typeof mergeContinueWatching>) =>
    mergeContinueWatching(...args).map(({ entry, next }) => [entry.imdbId, entry.episode, next ? "trakt" : "here"]);

test("puts both in order of time", () => {
    expect(
        summary(
            [played("a", 1, "2026-01-04T00:00:00Z"), played("b", 1, "2026-01-02T00:00:00Z")],
            [upNext("c", 5, "2026-01-03T00:00:00Z"), upNext("d", 6, "2026-01-01T00:00:00Z")]
        )
    ).toEqual([
        ["a", 1, "here"],
        ["c", 5, "trakt"],
        ["b", 1, "here"],
        ["d", 6, "trakt"],
    ]);
});

test("shows a series once, where the user was last", () => {
    const history = [played("a", 3, "2026-01-02T20:00:00Z")];
    expect(summary(history, [upNext("a", 4, "2026-01-02T21:00:00Z")])).toEqual([["a", 4, "trakt"]]);
    expect(summary(history, [upNext("a", 3, "2026-01-01T00:00:00Z")])).toEqual([["a", 3, "here"]]);
});

test("moves on from an episode marked with an older date, but not from a rewatch", () => {
    const history = [played("a", 3, "2026-01-02T00:00:00Z"), played("b", 1, "2026-01-01T00:00:00Z")];
    expect(summary(history, [upNext("a", 4, "2015-01-01T00:00:00Z")])).toEqual([
        ["a", 4, "trakt"],
        ["b", 1, "here"],
    ]);
    expect(summary(history, [upNext("a", 9, "2015-01-01T00:00:00Z")])[0]).toEqual(["a", 3, "here"]);
});

test("follows Trakt past a finale, but not back to an earlier episode", () => {
    const at = (season: number, episode: number) => ({ season, episode, updatedAt: new Date("2026-01-02T00:00:00Z") });
    const finished = (season: number, number: number) => ({ last_episode: { season, number } });
    expect(isTraktAhead(at(1, 10), { season: 2, episode: 1 }, finished(1, 10))).toBe(true);
    // A rewatch of a season they had finished
    expect(isTraktAhead(at(1, 3), { season: 2, episode: 1 }, finished(1, 10))).toBe(false);
    const now = { last_watched_at: "2026-01-03T00:00:00Z" };
    expect(isTraktAhead(at(2, 5), { season: 1, episode: 2 }, now)).toBe(false);
    expect(isTraktAhead(at(2, 5), { season: 3, episode: 1 }, now)).toBe(true);
});

test("copes with what is missing", () => {
    expect(summary()).toEqual([]);
    expect(summary([], [upNext(undefined, 1, null), upNext("a", null, null), upNext("b", 2, null)])).toEqual([
        ["b", 2, "trakt"],
    ]);
});
