import { expect, test } from "bun:test";
import {
    detectFormats,
    detectQuality,
    extractResolution,
    getResolutionIndex,
    isFullDisc,
    parseStream,
    parseStreams,
} from "./parser";
import { SourceQuality } from "./types";

test("source quality is read the same with spaces, dots or nothing between the words", () => {
    const cases: [SourceQuality, string[]][] = [
        [SourceQuality.WEBRIP, ["WEB Rip", "WEB.Rip", "WEB-Rip", "WEBRip"]],
        [SourceQuality.WEB_DL, ["WEB DL", "WEB.DL", "WEB-DL", "WEB"]],
        [SourceQuality.BLURAY, ["Blu Ray", "Blu-Ray", "BluRay", "BD Rip"]],
        [SourceQuality.BLURAY_REMUX, ["BluRay Remux", "BD Remux", "REMUX"]],
        [SourceQuality.HDRIP, ["HD Rip", "HDRip"]],
    ];
    for (const [quality, names] of cases)
        for (const name of names)
            expect([name, detectQuality({ name: `Movie 2024 1080p ${name} x264` })]).toEqual([name, quality]);
});

test("picture and sound formats are read from a release name", () => {
    const cases: [string, string[]][] = [
        [
            "Movie.2024.2160p.BluRay.x265.DV.HDR10.TrueHD.7.1.Atmos-GRP",
            ["HEVC", "Dolby Vision", "HDR", "Atmos", "TrueHD"],
        ],
        ["Movie 2160p WEB-DL HDR10+ H.265 DDP5.1", ["HEVC", "HDR10+"]],
        ["Movie.1080p.BluRay.DTS-HD.MA.x264", ["H.264", "DTS"]],
        ["Advent.1080p.DVDRip", []],
    ];
    for (const [name, formats] of cases) expect([name, detectFormats(name)]).toEqual([name, formats]);
});

test("any resolution an addon names is read, wherever it is written, and has its place in the order", () => {
    expect(extractResolution({ name: "Addon 4K" })).toBe("2160p");
    expect(extractResolution({ name: "576p Sintel" })).toBe("576p");
    expect(extractResolution({ name: "Addon", description: "Movie.2024.1080p.WEB-DL.mkv" })).toBe("1080p");
    expect(extractResolution({ name: "Addon", behaviorHints: { filename: "Movie.720P.mkv" } })).toBe("720p");
    expect(extractResolution({ name: "Addon" })).toBeUndefined();

    const order = ["4320p", "2160p", "1440p", "1080p", "720p", "576p", "480p", "360p", "240p", undefined];
    const byIndex = (a?: string, b?: string) => getResolutionIndex(a) - getResolutionIndex(b);
    // Sorting puts undefined last by itself, so it is checked on its own
    expect(order.slice(0, -1).reverse().sort(byIndex)).toEqual(order.slice(0, -1));
    expect(byIndex("240p", undefined)).toBeLessThan(0);
});

test("a full disc is told apart from a season pack or an encode", () => {
    const cases: [string, boolean][] = [
        ["MOVIE.PART.TWO.2024.4K.UHD.COMPLETE.BLURAY-GRP", true],
        ["Movie.2020.COMPLETE.UHD.BLURAY.HEVC-GRP", true],
        ["Movie 2020 1080p Blu-ray AVC DTS-HD MA 5.1 BD50", true],
        ["Movie.2020.iso", true],
        ["Show.S01.COMPLETE.BluRay.1080p-GRP", false],
        ["Show Season 1 Complete BluRay 1080p", false],
        ["Movie.2020.COMPLETE.BluRay.1080p.x265-GRP", false],
        ["Movie.2020.2160p.UHD.BluRay.REMUX.HEVC-GRP", false],
        ["Demo Show COMPLETE (TV series + OVA)(BD AV1 1080p)", false],
    ];
    for (const [title, disc] of cases) expect([title, isFullDisc({ title })]).toEqual([title, disc]);
});

test("the size is read wherever the addon wrote it", () => {
    const size = (stream: object) => parseStream({ name: "Addon", ...stream }, "a", "A").size;
    expect(size({ title: "Movie.2024.1080p\n👤 12 💾 4.2 GB" })).toBe("4.2 GB");
    expect(size({ title: "1 GB", description: "Size: 2 GB" })).toBe("2 GB");
    expect(size({ title: "Movie" })).toBeUndefined();
});

test("only web pages are kept as links to open", () => {
    const link = (externalUrl?: string) => parseStream({ name: "Service", externalUrl }, "a", "A").externalUrl;
    expect(link("https://www.example.com/title/1")).toBe("https://www.example.com/title/1");
    for (const other of [
        "javascript:alert(1)",
        " javascript:https://a.example",
        "stremio:///detail",
        "/files",
        undefined,
    ])
        expect(link(other)).toBeUndefined();
});

test("an empty entry does not take the good ones with it", () => {
    const streams = JSON.parse('[null, { "name": "Good 1080p" }]');
    expect(parseStreams(streams, "id", "Addon").map(({ title }) => title)).toHaveLength(1);
});
