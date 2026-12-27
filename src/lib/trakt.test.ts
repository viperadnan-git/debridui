import { afterEach, expect, spyOn, test } from "bun:test";
import { traktClient } from "./trakt";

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

    const { cast, crew } = await traktClient.getPeople("title", "movies");
    expect(cast).toHaveLength(18);
    expect(cast[0]).toEqual({ characters: ["Bea"], person: kept });
    expect(crew).toEqual({ directing: [{ jobs: ["Director"], person: kept }] });
});

test("a title without credits has an empty cast", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({}));
    expect((await traktClient.getPeople("title", "shows")).cast).toEqual([]);
});
