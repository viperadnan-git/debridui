import { expect, test } from "bun:test";
import type { TraktMedia, TraktMediaItem } from "@/lib/trakt";
import {
    getNextEpisode,
    getReleaseTime,
    getUnwatched,
    getWatchCount,
    getWatchedEpisodes,
    getWatchedLabel,
    isFinished,
    isInWatchlist,
    setEpisodesWatched,
    setInWatchlist,
    setMovieWatched,
    setUserRating,
} from "./trakt-user";

const media = (trakt: number) => ({ title: "T", year: 2020, ids: { trakt, slug: "t", tmdb: 1 } }) as TraktMedia;

test("a film and a series with the same id do not share a place on the watchlist", () => {
    const items: TraktMediaItem[] = [{ show: media(1) }];
    expect(isInWatchlist(items, { movie: media(1) })).toBe(false);

    const added = setInWatchlist(items, { type: "movie", media: media(1), listed: true });
    expect(added).toHaveLength(2);
    expect(isInWatchlist(added, { movie: media(1) })).toBe(true);
    expect(setInWatchlist(added, { type: "movie", media: media(1), listed: false })).toEqual(items);
});

test("a rating is set, changed and removed without touching others", () => {
    expect(setUserRating({ 1: 5 }, { id: 2, rating: 8 })).toEqual({ 1: 5, 2: 8 });
    expect(setUserRating({ 1: 5, 2: 8 }, { id: 2, rating: 3 })).toEqual({ 1: 5, 2: 3 });
    expect(setUserRating({ 1: 5, 2: 8 }, { id: 2, rating: null })).toEqual({ 1: 5 });
});

test("marking episodes changes only those of that season", () => {
    const episodes = [1, 2, 3].map((number) => ({ number, completed: number === 1 }));
    const progress = { seasons: [1, 2].map((number) => ({ number, episodes })) };

    const marked = setEpisodesWatched(progress, { seasons: [{ season: 2, episodes: [2, 3] }], watched: true });
    expect([...getWatchedEpisodes(marked, 1)]).toEqual([1]);
    expect([...getWatchedEpisodes(marked, 2)]).toEqual([1, 2, 3]);
    expect([...getWatchedEpisodes(marked, 9)]).toEqual([]);
    expect([...getWatchedEpisodes(undefined, 1)]).toEqual([]);
});

test("a film is found by either id, and unmarking it clears both", () => {
    const ids = { trakt: 1, imdb: "tt1" };
    const marked = setMovieWatched({ 2: { aired: 1, completed: 1 } }, { ids, watched: true });
    expect(getWatchCount(marked, { imdb: "tt1" }).completed).toBe(1);
    expect(getWatchCount(marked, { trakt: 1 }).completed).toBe(1);
    expect(getWatchCount(marked, {}).completed).toBe(0);
    expect(isFinished(getWatchCount(marked, { trakt: 1 }))).toBe(true);
    expect(isFinished(getWatchCount(marked, {}))).toBe(false);
    expect(isFinished({ aired: 16, completed: 10 })).toBe(false);
    expect(isFinished({ aired: 0, completed: 0 })).toBe(false);
    expect(setMovieWatched(marked, { ids, watched: false })).toEqual({ 2: { aired: 1, completed: 1 } });
});

test("a series says how far along it is", () => {
    expect(getWatchedLabel({ aired: 16, completed: 10 })).toBe("10 of 16 watched");
    expect(getWatchedLabel({ aired: 17, completed: 17 })).toBe("All 17 watched");
    expect(getWatchedLabel({ aired: 1, completed: 1 })).toBe("Watched");
});

test("up to here takes what is left of earlier seasons, never specials or later episodes", () => {
    const season = (number: number, ...completed: boolean[]) => ({
        number,
        episodes: completed.map((done, index) => ({ number: index + 1, completed: done })),
    });
    const progress = { seasons: [season(0, false), season(1, true, false), season(2, false, false, false)] };
    expect(getUnwatched(progress, { season: 2, number: 2 })).toEqual([
        { season: 1, episodes: [2] },
        { season: 2, episodes: [1, 2] },
    ]);
    expect(getUnwatched(progress, { season: 1, number: 1 })).toEqual([]);
    expect(getUnwatched(progress)).toHaveLength(2);
});

test("only a film that is out has a release time", () => {
    expect(getReleaseTime("2010-12-17")).toBe("2010-12-17T12:00:00.000Z");
    expect(getReleaseTime("2999-01-01")).toBeUndefined();
    expect(getReleaseTime()).toBeUndefined();
});

test("goes on after the furthest watched episode, not at one skipped before it", () => {
    const season = (number: number, watched: boolean[]) => ({
        number,
        episodes: watched.map((completed, index) => ({ number: index + 1, completed })),
    });
    const next = (...seasons: ReturnType<typeof season>[]) => getNextEpisode({ seasons });

    expect(next(season(0, [true, false]), season(1, [true, false, true]), season(2, [false]))).toMatchObject({
        season: 2,
        episode: 1,
    });
    expect(next(season(1, [true, false, true]))).toMatchObject({ season: 1, episode: 2 });
    expect(next(season(0, [true]), season(1, [false]))).toBeUndefined();
    expect(next(season(1, [true, true]))).toBeUndefined();
    expect(getNextEpisode(undefined)).toBeUndefined();
});
