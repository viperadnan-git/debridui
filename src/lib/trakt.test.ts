import { afterEach, expect, spyOn, test } from "bun:test";
import { isTraktSignedOut, TraktError, traktClient } from "./trakt";

const fetchMock = spyOn(globalThis, "fetch");
afterEach(() => fetchMock.mockReset());

test("a title keeps its leading cast and its makers, without their biographies", async () => {
    const person = { name: "Ann", ids: { trakt: 1, slug: "ann", tmdb: 2 }, images: { headshot: ["a.webp"] } };
    const full = { ...person, biography: "Long" };
    const kept = { ...person, ids: { trakt: 1, slug: "ann" } };
    fetchMock.mockResolvedValueOnce(
        Response.json({
            cast: Array.from({ length: 40 }, () => ({ characters: ["Bea"], person: full })),
            crew: { directing: [{ jobs: ["Director"], person: full }], sound: [{ jobs: ["Mixer"], person: full }] },
        })
    );

    const { cast, crew } = await traktClient.getPeople("title", "movie");
    expect(cast).toHaveLength(18);
    expect(cast[0]).toEqual({ characters: ["Bea"], person: kept });
    expect(crew).toEqual({ directing: [{ jobs: ["Director"], person: kept }] });
});

test("a title without credits has an empty cast", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({}));
    expect((await traktClient.getPeople("title", "show")).cast).toEqual([]);
});

const listPage = (count: number, pages: number) =>
    Response.json(Array(count).fill({ movie: { title: "T", year: 2020 } }), {
        headers: { "X-Pagination-Page-Count": String(pages) },
    });

test("an empty personal list takes one request", async () => {
    fetchMock.mockResolvedValueOnce(listPage(0, 0));
    expect(await traktClient.getWatchlist("secret")).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("a personal list is read to its last page, however few titles each page has", async () => {
    for (const count of [2, 1, 1]) fetchMock.mockResolvedValueOnce(listPage(count, 3));

    expect(await traktClient.getWatchlist("secret")).toHaveLength(4);
    expect(fetchMock.mock.calls.map(([url]) => new URL(String(url)).searchParams.get("page"))).toEqual(["1", "2", "3"]);
    expect(new Headers(fetchMock.mock.calls[0][1]?.headers).get("authorization")).toBe("Bearer secret");
});

test("public requests carry no token", async () => {
    fetchMock.mockResolvedValueOnce(Response.json([]));
    await traktClient.getVideos("title", "movie");
    expect(new Headers(fetchMock.mock.calls[0][1]?.headers).has("authorization")).toBe(false);
});

test("marking episodes never sends the whole series", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({}));
    await traktClient.setWatched("secret", { type: "show", id: 7, seasons: [{ season: 2, episodes: [3] }] }, false);

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toEndWith("/sync/history/remove");
    expect(JSON.parse(String(init?.body))).toEqual({
        shows: [{ ids: { trakt: 7 }, seasons: [{ number: 2, episodes: [{ number: 3 }] }] }],
    });
});

test("release dates go on each episode, and on a film as a day", async () => {
    for (let call = 0; call < 3; call++) fetchMock.mockResolvedValueOnce(Response.json({}));
    const seasons = [
        { season: 1, episodes: [7] },
        { season: 2, episodes: [1, 2] },
    ];
    await traktClient.setWatched("secret", { type: "show", id: 7, seasons }, true, "released");
    await traktClient.setWatched("secret", { type: "movie", id: 1 }, true, "2010-12-17T12:00:00.000Z");
    await traktClient.setWatched("secret", { type: "movie", id: 1 }, true);

    const watched_at = "released";
    expect(fetchMock.mock.calls.map(([, init]) => JSON.parse(String(init?.body)))).toEqual([
        {
            shows: [
                {
                    ids: { trakt: 7 },
                    seasons: [
                        { number: 1, episodes: [{ number: 7, watched_at }] },
                        {
                            number: 2,
                            episodes: [
                                { number: 1, watched_at },
                                { number: 2, watched_at },
                            ],
                        },
                    ],
                },
            ],
        },
        { movies: [{ ids: { trakt: 1 }, watched_at: "2010-12-17T12:00:00.000Z" }] },
        { movies: [{ ids: { trakt: 1 } }] },
    ]);
});

test("a full list says so", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 420 }));
    expect(traktClient.setWatchlisted("secret", { type: "movie", id: 1 }, true)).rejects.toThrow("full on Trakt");
});

test("watched titles are listed by both ids, a series with how far along it is", async () => {
    const page = (items: object[]) => fetchMock.mockResolvedValueOnce(Response.json(items));
    page([{ plays: 3, movie: { title: "F", ids: { trakt: 1, imdb: "tt1" } } }]);
    const film = { aired: 1, completed: 1 };
    expect(await traktClient.getWatched("secret", "movie")).toEqual({ 1: film, tt1: film });

    page([{ show: { title: "S", ids: { trakt: 2 } }, progress: { aired: 16, completed: 10, stats: {} } }]);
    expect(await traktClient.getWatched("secret", "show")).toEqual({ 2: { aired: 16, completed: 10 } });
});

test("only a refusal asks to reconnect", () => {
    expect([401, 429, 503, undefined].map((status) => isTraktSignedOut(new TraktError("x", status)))).toEqual([
        true,
        false,
        false,
        false,
    ]);
});
