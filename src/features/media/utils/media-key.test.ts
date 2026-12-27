import { expect, test } from "bun:test";
import { mediaKey } from "./media-key";

test("tells titles apart with and without ids", () => {
    expect(mediaKey({ movie: { title: "Sintel", ids: { imdb: "tt1727587" } } })).toBe("movie-tt1727587");
    expect(mediaKey({ show: { title: "Sintel", ids: { slug: "sintel" } } })).toBe("show-sintel");
    expect(mediaKey({ movie: { title: "Sintel", year: 2010 } })).not.toBe(
        mediaKey({ movie: { title: "Sintel", year: 2024 } })
    );
});
