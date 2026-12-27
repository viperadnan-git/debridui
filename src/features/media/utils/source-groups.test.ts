import { expect, test } from "bun:test";
import { type AddonSource, Resolution, SourceQuality } from "@/lib/addons/types";
import { QUALITY_PROFILES, type StreamingSettings } from "@/stores/settings";
import { groupByResolution, listSources } from "./source-groups";

let files = 0;
const source = (rest: Partial<AddonSource>): AddonSource => ({
    title: "Release",
    url: `https://play.example/${++files}`,
    resolution: Resolution.UHD_4K,
    quality: SourceQuality.WEB_DL,
    size: "10 GB",
    isCached: true,
    addonId: "a",
    addonName: "A",
    ...rest,
});
const balanced: StreamingSettings = {
    profileId: "balanced",
    customRange: QUALITY_PROFILES[2].range,
    allowUncached: false,
    autoPlay: true,
};
const disc = source({ title: "Movie.2024.COMPLETE.UHD.BLURAY-GRP", quality: SourceQuality.BLURAY, size: "78 GB" });

test("the list keeps everything in the order the addons sent it", () => {
    const sent = [
        source({ resolution: Resolution.HD_720P, isCached: false }),
        disc,
        source({}),
        source({ size: undefined }),
        source({ size: "60 GB" }),
    ];
    const note = source({ url: undefined });
    expect(listSources([note, ...sent])).toEqual([note, ...sent]);
});

test("the list has the same file from every addon, but not twice from one", () => {
    const file = source({});
    const other = { ...file, addonId: "b" };
    expect(listSources([file, file, other])).toEqual([file, other]);
});

test("each resolution there is gets a group, led by the pick and then by what the setting asks for", () => {
    const [hd, uhd, sd] = [Resolution.HD_720P, Resolution.UHD_4K, Resolution.SD_480P].map((resolution) =>
        source({ resolution })
    );
    const another = source({ resolution: Resolution.HD_720P, size: "2 GB" });
    const same = { ...another, addonId: "b", url: "https://play.example/same" };
    const note = source({ url: undefined });
    const unknown = source({ resolution: undefined });
    const ranked = [hd, unknown, uhd, another, same, sd, disc, note];

    expect(groupByResolution(ranked, balanced)).toEqual([[hd, another], [sd], [uhd], [unknown]]);
    expect(groupByResolution([note], balanced)).toEqual([]);
    expect(groupByResolution([disc], balanced)).toEqual([[disc]]);
});
