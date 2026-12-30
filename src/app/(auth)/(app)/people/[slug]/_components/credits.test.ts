import { expect, test } from "bun:test";
import type { TraktMedia } from "@/lib/trakt";
import { getKnownFor, groupCredits } from "./credits";

const media = (trakt: number, year?: number, votes = 0) =>
    ({ title: `T${trakt}`, year, votes, ids: { trakt } }) as TraktMedia;

test("credits are grouped by department, the main one first, newest first and each title once", () => {
    const groups = groupCredits(
        {
            cast: [{ movie: media(1, 2010), characters: ["Ann", "Bea"] }],
            crew: {
                directing: [
                    { movie: media(5), jobs: ["Director"] },
                    { movie: media(4, 2020), jobs: ["Director"] },
                ],
                "new department": [{ movie: media(1, 2010), jobs: ["Painter"] }],
            },
        },
        {
            // The same number as a movie, but another title
            cast: [{ show: media(1, 2015), characters: ["Dee"], episode_count: 8 }],
            crew: {
                "created by": [{ show: media(3), jobs: ["Creator"] }],
                production: [{ show: media(3), jobs: ["Producer"] }],
            },
        },
        "directing"
    );
    expect(groups.map(([id, credits]) => [id, credits.map(({ roles }) => roles)])).toEqual([
        ["directing", [["Director"], ["Director"]]],
        ["acting", [["Dee"], ["Ann", "Bea"]]],
        ["production", [["Creator", "Producer"]]],
        ["crew", [["Painter"]]],
    ]);
    expect(groups[0][1][0].movie?.year).toBe(2020);
    expect(groupCredits()).toEqual([]);
});

test("being oneself is an appearance, unless it is the job", () => {
    const cast = [["Self - Guest"], ["Self - Narrator"], ["Sugar (archive footage)"], ["Selfridge"], []].map(
        (characters, i) => ({ movie: media(i), characters })
    );
    const groups = new Map(groupCredits({ cast }));
    expect(groups.get("acting")?.map(({ roles }) => roles)).toEqual([["Self - Narrator"], ["Selfridge"], []]);
    expect(groups.get("appearances")).toHaveLength(2);
});

test("known for ranks by votes, below them guest parts and side jobs", () => {
    const filler = Array.from({ length: 12 }, (_, i) => ({ movie: media(100 + i, 2000, 1), characters: ["Extra"] }));
    const groups = groupCredits(
        {
            cast: [
                ...filler,
                { movie: media(1, 2000, 500), characters: ["Lead"] },
                { movie: media(2, 2000, 9000), characters: ["Passer-by (uncredited)"] },
            ],
            crew: { directing: [{ movie: media(3, 2000, 900), jobs: ["Director"] }] },
        },
        { cast: [{ show: media(1, 2000, 4000), characters: ["Guest"], episode_count: 1 }] },
        "acting"
    );
    expect(
        getKnownFor(groups, "acting")
            .slice(0, 3)
            .map(({ roles }) => roles[0])
    ).toEqual(["Lead", "Director", "Guest"]);
    expect(getKnownFor(groupCredits({ cast: filler.slice(0, 5) }))).toEqual([]);
});
