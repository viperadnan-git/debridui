import { expect, test } from "bun:test";
import { parseStream } from "@/lib/addons/parser";
import { type AddonSource, SourceQuality } from "@/lib/addons/types";
import { QUALITY_PRESETS } from "@/lib/media/quality";
import { rankSources, selectBestSource } from "./source-selector";

/** "1080p BluRay x265 4.21 GB", with a "+" in front when it is cached */
const parse = (file: string, index: number): AddonSource => {
    const [, cached, title, size] = file.match(/^(\+?)(.*?)(?: ([\d.]+ [MG]B))?$/) ?? [];
    return {
        ...parseStream({ name: title, description: size, url: `https://play.example/${index}` }, "a", "A"),
        title: file,
        isCached: !!cached,
    };
};
type Preset = keyof typeof QUALITY_PRESETS;
const movie = (runtime?: number) => ({ type: "movie" as const, runtime });
const pick = (files: string[], preset: Preset, runtime?: number) =>
    selectBestSource(files.map(parse), QUALITY_PRESETS[preset].limits, movie(runtime))?.title;

const longMovie = [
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
    expect(pick(longMovie, "max", 169)).toBe("+2160p BluRay REMUX DV HDR10 95.63 GB");
    expect(pick(longMovie, "4k", 169)).toBe("+2160p BluRay x265 HDR 33.34 GB");
    expect(pick(longMovie, "1080p", 169)).toBe("+1080p BluRay x265 HDR 11.45 GB");
    expect(pick(longMovie, "720p", 169)).toBe("+720p BluRay HEVC 1.55 GB");
});

test("a cached BluRay beats an uncached WEB-DL, and a resolution short of data beats a much lower one", () => {
    const files = longMovie.filter((file) => !/ (11.45|6.23) GB/.test(file));
    expect(pick(files, "1080p", 169)).toBe("+1080p BluRay x265 DV HDR 4.21 GB");
});

test("a starved 4K file loses to a good 1080p one", () => {
    expect(pick(["+2160p WEBRip x265 3.65 GB", "+1080p BluRay x265 5.28 GB"], "4k", 166)).toStartWith("+1080p");
});

test("when nothing fits, the closest cached file plays, unless it is far too big", () => {
    expect(pick(["+2160p WEB-DL 40 GB", "+1080p WEB-DL 9 GB", "+1080p WEB-DL 6 GB"], "720p", 120)).toBe(
        "+1080p WEB-DL 6 GB"
    );
    expect(pick(["+2160p REMUX 80 GB", "720p WEB-DL 1.5 GB"], "720p", 120)).toBe("720p WEB-DL 1.5 GB");
    expect(pick(["+2160p REMUX 80 GB"], "720p", 120)).toBe("+2160p REMUX 80 GB");
});

test("files that look wrong on many devices come last, even when nothing else is cached", () => {
    const good = "1080p WEB-DL 6 GB";
    for (const bad of [
        "+1080p CAM 6 GB",
        "+Movie COMPLETE UHD BLURAY 2160p 60 GB",
        "+2160p WEB-DL DV H265 20 GB",
        "+1080p BluRay 3D 9 GB",
    ])
        expect([bad, pick([bad, good], "max", 120)]).toEqual([bad, good]);
    // With HDR to fall back on, Dolby Vision is fine
    expect(pick(["+2160p WEB-DL DV HDR H265 20 GB", good], "max", 120)).toStartWith("+2160p");
});

test("the running time tells a good size from a bad one", () => {
    const files = ["+1080p WEB-DL H264 1.5 GB", "+1080p WEB-DL H264 9 GB"];
    expect(pick(files, "1080p", 25)).toBe(files[0]);
    expect(pick(files, "1080p", 150)).toBe(files[1]);
});

test("files without a size go below those with one, cached or not", () => {
    const files = ["+1080p BluRay", "+1080p WEB-DL x265 600 MB", "1080p WEB-DL x265 6 GB", "+1080p CAM 2 GB"].map(
        parse
    );
    const [unsized, starved, uncached, cam] = files;
    expect(rankSources(files, QUALITY_PRESETS["1080p"].limits, movie(120))).toEqual([starved, uncached, unsized, cam]);
});

test("a file that does not say its resolution goes below those that do", () => {
    for (const profile of ["max", "4k", "1080p", "720p"] as const)
        expect(pick(["+WEB-DL 2 GB", "+720p WEB-DL 2 GB"], profile, 120)).toBe("+720p WEB-DL 2 GB");
    expect(pick(["+WEB-DL 2 GB", "+WEB-DL 5 GB"], "4k", 120)).toBe("+WEB-DL 5 GB");
});

test("custom limits keep the release types and size asked for", () => {
    const { limits } = QUALITY_PRESETS.max;
    const release = { min: null, max: SourceQuality.WEB_DL };
    const files = ["+1080p BluRay 9 GB", "+1080p WEB-DL 5 GB", "+1080p WEB-DL 8 GB"].map(parse);
    expect(selectBestSource(files, { ...limits, release }, movie(120))).toBe(files[2]);
    expect(selectBestSource(files, { ...limits, gbPerHour: 2 }, movie(120))).toBe(files[1]);
});

test("the larger file wins, also a little over the size asked for", () => {
    const limits = { ...QUALITY_PRESETS["1080p"].limits, gbPerHour: 2 };
    const files = ["+1080p HEVC 1 GB", "+1080p HEVC 2.2 GB", "+1080p HEVC 4 GB"].map(parse);
    expect(selectBestSource(files, limits, movie(60))).toBe(files[1]);
});

const from = (lines: string[], title: Parameters<typeof rankSources>[2]) =>
    selectBestSource(lines.map(parse), QUALITY_PRESETS["4k"].limits, title)?.title;

test("files of another title come last", () => {
    const harbor = { ...movie(77), media: { title: "Harbor", year: 2004 } };
    expect(from(["+Harvest 2007 2160p WEB-DL 10 GB", "+Harbor 2004 1080p BluRay 3 GB"], harbor)).toStartWith(
        "+Harbor 2004"
    );
    const lantern = { ...movie(160), media: { title: "Lantern", year: 2013 } };
    expect(from(["+Lantern 3 2026 2160p WEB-DL 19 GB", "+Lantern 1080p BluRay 7 GB"], lantern)).toStartWith(
        "+Lantern 1080p"
    );
    const city = { ...movie(164), media: { title: "Demo City 2049", year: 2017 } };
    expect(from(["+Demo City 2049 2160p WEB-DL 20 GB", "+Demo City 1982 2160p BluRay 25 GB"], city)).toStartWith(
        "+Demo City 2049"
    );
});

test("the size of a season pack does not count against it", () => {
    const show = { type: "show" as const, runtime: 22, tvParams: { season: 5, episode: 14 } };
    expect(
        from(["+Demo Show S05 2160p BDRip x265 60.87 GB", "Demo Show S05E14 2160p WEB-DL 2.75 GB"], show)
    ).toStartWith("+Demo Show S05 ");
    expect(from(["+Demo Show S05 1080p WEB-DL 40 GB", "+Demo Show S05E14 1080p WEB-DL 1 GB"], show)).toStartWith(
        "+Demo Show S05E14"
    );
    expect(from(["+Demo Show S05 2160p BluRay REMUX 165 GB", "+Demo Show S05 2160p BluRay 60 GB"], show)).toEndWith(
        "60 GB"
    );
    expect(from(["+Demo Show S05 1080p BluRay 40 GB", "+Demo Show S05E14 480p WEB-DL 1 GB"], show)).toStartWith(
        "+Demo Show S05 1080p"
    );
});

test("a size in the title counts, as Torrentio sends it", () => {
    const stream = (title: string) => ({ ...parseStream({ name: "Torrentio 1080p", title, url: "x" }, "a", "A") });
    const files = [stream("A x265\n💾 1 GB"), stream("B x265\n💾 5 GB")];
    expect(selectBestSource(files, QUALITY_PRESETS["1080p"].limits, movie(120))).toBe(files[1]);
});
