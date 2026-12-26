import { expect, test } from "bun:test";
import { detectFormats, detectQuality } from "./parser";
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
            "Dune.2024.2160p.BluRay.x265.DV.HDR10.TrueHD.7.1.Atmos-GRP",
            ["HEVC", "Dolby Vision", "HDR", "Atmos", "TrueHD"],
        ],
        ["Movie 2160p WEB-DL HDR10+ H.265 DDP5.1", ["HEVC", "HDR10+"]],
        ["Movie.1080p.BluRay.DTS-HD.MA.x264", ["H.264", "DTS"]],
        ["Advent.1080p.DVDRip", []],
    ];
    for (const [name, formats] of cases) expect([name, detectFormats(name)]).toEqual([name, formats]);
});
