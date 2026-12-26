import { expect, test } from "bun:test";
import { parseStream } from "@/lib/addons/parser";
import type { AddonSource } from "@/lib/addons/types";
import { QUALITY_PROFILES, type QualityProfileId, type StreamingSettings } from "@/stores/settings";
import { rankSources, selectBestSource } from "./source-selector";

/** "1080p BluRay x265 4.21 GB", with a "+" in front when it is cached */
const parse = (file: string, index: number): AddonSource => {
    const [, cached, title, size] = file.match(/^(\+?)(.*?)(?: ([\d.]+ [MG]B))?$/)!;
    return {
        ...parseStream({ name: title, description: size, url: `https://play.example/${index}` }, "a", "A"),
        title: file,
        isCached: !!cached,
    };
};
const settings = (profileId: QualityProfileId, customRange = QUALITY_PROFILES[0].range): StreamingSettings => ({
    profileId,
    customRange,
    allowUncached: false,
    autoPlay: true,
});
const movie = (runtime?: number) => ({ type: "movie" as const, runtime });
const pick = (files: string[], profile: QualityProfileId, runtime?: number) =>
    selectBestSource(files.map(parse), settings(profile), movie(runtime))?.title;

const interstellar = [
    "+2160p BluRay REMUX DV HDR10 95.63 GB",
    "+2160p BluRay HEVC HDR 84.1 GB",
    "+2160p BluRay x265 HDR 33.34 GB",
    "+2160p BluRay HEVC 12.17 GB",
    "+1080p BluRay x265 HDR 11.45 GB",
    "+1080p BluRay HEVC 6.23 GB",
    "+1080p BluRay x265 DV HDR 4.21 GB",
    "+1080p BluRay H.264 2.44 GB",
    "+720p BluRay x264 1.82 GB",
    "+720p BluRay HEVC 1.55 GB",
    "+576p BluRay AVC 3.1 GB",
    "1080p WEB-DL H264 5.15 GB",
    "1080p BluRay x265 HDR 25.8 GB",
];

test("each profile gets the best file that suits it", () => {
    expect(pick(interstellar, "max-quality", 169)).toBe("+2160p BluRay REMUX DV HDR10 95.63 GB");
    expect(pick(interstellar, "high-quality", 169)).toBe("+2160p BluRay x265 HDR 33.34 GB");
    expect(pick(interstellar, "balanced", 169)).toBe("+1080p BluRay HEVC 6.23 GB");
    expect(pick(interstellar, "data-saver", 169)).toBe("+720p BluRay HEVC 1.55 GB");
});

test("a cached BluRay beats an uncached WEB-DL, and a resolution short of data beats a much lower one", () => {
    const files = interstellar.filter((file) => !/ (11.45|6.23) GB/.test(file));
    expect(pick(files, "balanced", 169)).toBe("+1080p BluRay x265 DV HDR 4.21 GB");
});

test("a starved 4K file loses to a good 1080p one", () => {
    expect(pick(["+2160p WEBRip x265 3.65 GB", "+1080p BluRay x265 5.28 GB"], "high-quality", 166)).toStartWith(
        "+1080p"
    );
});

test("when nothing fits, the closest cached file plays, unless it is far too big", () => {
    expect(pick(["+2160p WEB-DL 40 GB", "+1080p WEB-DL 9 GB", "+1080p WEB-DL 6 GB"], "data-saver", 120)).toBe(
        "+1080p WEB-DL 6 GB"
    );
    expect(pick(["+2160p REMUX 80 GB", "720p WEB-DL 1.5 GB"], "data-saver", 120)).toBe("720p WEB-DL 1.5 GB");
    expect(pick(["+2160p REMUX 80 GB"], "data-saver", 120)).toBe("+2160p REMUX 80 GB");
});

test("files that look wrong on many devices come last, even when nothing else is cached", () => {
    const good = "1080p WEB-DL 6 GB";
    for (const bad of [
        "+1080p CAM 6 GB",
        "+Movie COMPLETE UHD BLURAY 2160p 60 GB",
        "+2160p WEB-DL DV H265 20 GB",
        "+1080p BluRay 3D 9 GB",
    ])
        expect([bad, pick([bad, good], "max-quality", 120)]).toEqual([bad, good]);
    // With HDR to fall back on, Dolby Vision is fine
    expect(pick(["+2160p WEB-DL DV HDR H265 20 GB", good], "max-quality", 120)).toStartWith("+2160p");
});

test("the running time tells a good size from a bad one", () => {
    const files = ["+1080p WEB-DL H264 1.5 GB", "+1080p WEB-DL H264 9 GB"];
    expect(pick(files, "balanced", 25)).toBe(files[0]);
    expect(pick(files, "balanced", 150)).toBe(files[1]);
});

test("files without a size go below those with one, cached or not", () => {
    const files = ["+1080p BluRay", "+1080p WEB-DL x265 600 MB", "1080p WEB-DL x265 6 GB", "+1080p CAM 2 GB"].map(
        parse
    );
    const [unsized, starved, uncached, cam] = files;
    expect(rankSources(files, settings("balanced"), movie(120))).toEqual([starved, uncached, unsized, cam]);
});

test("a file that does not say its resolution goes below those that do", () => {
    for (const profile of ["max-quality", "high-quality", "balanced", "data-saver"] as const)
        expect(pick(["+WEB-DL 2 GB", "+720p WEB-DL 2 GB"], profile, 120)).toBe("+720p WEB-DL 2 GB");
    expect(pick(["+WEB-DL 2 GB", "+WEB-DL 5 GB"], "high-quality", 120)).toBe("+WEB-DL 5 GB");
});

test("custom limits keep the release types asked for", () => {
    const range = { ...QUALITY_PROFILES[0].range, maxSourceQuality: "WEB-DL" } as StreamingSettings["customRange"];
    const files = ["+1080p BluRay 9 GB", "+1080p WEB-DL 5 GB"].map(parse);
    expect(selectBestSource(files, settings("custom", range), movie(120))).toBe(files[1]);
});
