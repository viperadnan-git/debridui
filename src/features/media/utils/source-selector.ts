import { getFormats, getResolutionIndex, getSourceQualityIndex, isFullDisc } from "@/lib/addons/parser";
import { type AddonSource, SourceQuality } from "@/lib/addons/types";
import { getActiveProfile, type QualityProfile, type QualityRange, type StreamingSettings } from "@/stores/settings";

/** What is about to play. The runtime is in minutes, and a typical one when unknown */
interface Title {
    type: "movie" | "show";
    runtime?: number;
}
const TYPICAL_RUNTIME = { movie: 110, show: 45 };

const SIZE_UNITS = ["K", "M", "G", "T"];

function getMbps({ size }: AddonSource, { type, runtime }: Title): number | undefined {
    const match = size?.match(/([\d.]+)\s*([KMGT])i?B/i);
    if (!match) return undefined;
    const bytes = Number(match[1]) * 1024 ** (SIZE_UNITS.indexOf(match[2].toUpperCase()) + 1);
    return (bytes * 8) / 1e6 / ((runtime || TYPICAL_RUNTIME[type]) * 60);
}

/**
 * Lines and the Mbps of HEVC that show them well, from Apple's HLS authoring specification. H.264 needs about 1.3 times
 * as much there. The last one is for everything smaller, scaled from the others.
 */
const ENOUGH_MBPS = [
    [2160, 11.6],
    [1440, 8.1],
    [1080, 4.5],
    [720, 2.4],
    [0, 1.2],
];

/** The lines a file really shows: too little data for its resolution looks like a smaller one */
function getClarity(source: AddonSource, mbps: number | undefined, enough: number): number {
    const lines = parseInt(source.resolution ?? "0", 10);
    const formats = getFormats(source);
    // Nobody makes 4K in H.264 without saying so
    const isEfficient =
        formats.includes("HEVC") || formats.includes("AV1") || (lines > 1080 && !formats.includes("H.264"));
    const needed = ENOUGH_MBPS.find(([from]) => lines >= from)![1] * (isEfficient ? 1 : 1.3) * enough;
    const share = mbps === undefined ? 1 : Math.min(1, mbps / needed);
    return lines * share ** 0.6;
}

const RECORDED_IN_CINEMA = [SourceQuality.SCR, SourceQuality.TC, SourceQuality.TS, SourceQuality.CAM];
const LESSER_RELEASES = [SourceQuality.HDTV, SourceQuality.DVDRIP, SourceQuality.HDRIP];
const BLURAYS = [SourceQuality.BLURAY, SourceQuality.BLURAY_REMUX];

/** Looks bad everywhere, or right only on some devices */
function isLastResort(source: AddonSource): boolean {
    const { quality } = source;
    if (isFullDisc(source) || (quality && RECORDED_IN_CINEMA.includes(quality))) return true;

    const formats = getFormats(source);
    if (formats.includes("3D")) return true;
    // Without HDR to fall back on, other screens show wrong colours. Blu-rays always have it
    const hasFallback = formats.some((format) => format.startsWith("HDR")) || (quality && BLURAYS.includes(quality));
    return formats.includes("Dolby Vision") && !hasFallback;
}

/** How many steps outside the range */
function stepsOutside(index: number, best: number, worst: number): number {
    return Math.max(0, best - index, index - worst);
}

function getResolutionSteps({ resolution }: AddonSource, { minResolution, maxResolution }: QualityRange): number {
    // It could be anything, so every resolution that is known goes first
    if (!resolution) return getResolutionIndex(undefined);
    return stepsOutside(
        getResolutionIndex(resolution),
        maxResolution === "any" ? -Infinity : getResolutionIndex(maxResolution),
        minResolution === "any" ? Infinity : getResolutionIndex(minResolution)
    );
}

function getReleaseSteps({ quality }: AddonSource, { minSourceQuality, maxSourceQuality }: QualityRange): number {
    if (!quality) return 0;
    return stepsOutside(
        getSourceQualityIndex(quality),
        maxSourceQuality === "any" ? -Infinity : getSourceQualityIndex(maxSourceQuality),
        minSourceQuality === "any" ? Infinity : getSourceQualityIndex(minSourceQuality)
    );
}

/** Lower is better, the first number that differs decides */
function getRank(source: AddonSource, title: Title, profile: QualityProfile): number[] {
    const { range, maxMbps = Infinity, prefersSmall, enough = 1 } = profile;
    const mbps = getMbps(source, title);
    const misses = getResolutionSteps(source, range) + getReleaseSteps(source, range) + Number((mbps ?? 0) > maxMbps);
    const fits = !misses;

    // A cached file that is somewhat too big beats waiting for one that fits, but one far too big does not
    const isFarTooBig = (mbps ?? 0) > maxMbps * 2;
    let wait = fits ? 2 : 4;
    if (source.isCached) wait = fits ? 0 : isFarTooBig ? 3 : 1;

    let release = 0;
    if (!source.quality) release = 1;
    else if (LESSER_RELEASES.includes(source.quality)) release = 2;

    return [
        Number(isLastResort(source)),
        // Without a size there is no telling whether it is any good
        Number(mbps === undefined),
        wait,
        misses,
        // Rounded, so a difference nobody sees does not decide over size
        -Math.round(getClarity(source, mbps, enough) / 100),
        release,
        (mbps ?? 0) * ((fits || !source.resolution) && !prefersSmall ? -1 : 1),
    ];
}

/** Best first for the quality setting; `getRank` holds the order of the checks */
export function rankSources(sources: AddonSource[], settings: StreamingSettings, title: Title): AddonSource[] {
    const profile = getActiveProfile(settings);
    return sources
        .map((source) => ({ source, rank: getRank(source, title, profile) }))
        .sort((a, b) => {
            const decider = a.rank.findIndex((value, index) => value !== b.rank[index]);
            return decider === -1 ? 0 : a.rank[decider] - b.rank[decider];
        })
        .map(({ source }) => source);
}

/** The one Play starts */
export const selectBestSource = (...args: Parameters<typeof rankSources>): AddonSource | undefined =>
    rankSources(...args).find(({ url }) => url);

/** How far a resolution is from the ones the quality setting asks for */
export const stepsFromWanted = (source: AddonSource, settings: StreamingSettings) =>
    getResolutionSteps(source, getActiveProfile(settings).range);
