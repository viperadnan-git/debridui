import { expect, test } from "bun:test";
import { detectQuality } from "./parser";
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
