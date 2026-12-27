import {
    getFormats,
    getResolutionIndex,
    getSize,
    getSourceQualityIndex,
    getText,
    isFullDisc,
} from "@/lib/addons/parser";
import { type AddonSource, SourceQuality, type TvSearchParams } from "@/lib/addons/types";
import type { QualityLimits } from "@/lib/schemas";

/** What is about to play. The runtime is in minutes, and a typical one when unknown */
export interface Title {
    type: "movie" | "show";
    runtime?: number;
    media?: { title: string; year?: number };
    tvParams?: TvSearchParams;
}
const TYPICAL_RUNTIME = { movie: 110, show: 45 };

const SIZE_UNITS = ["K", "M", "G", "T"];

/** Names this episode and not a range that starts with it, such as "S05E01-24" */
function namesEpisode(source: AddonSource, { season, episode }: TvSearchParams): boolean {
    const tag = `(?:s0*${season}[ ._-]*ep?|\\b0*${season}x|\\bep?(?:isode)?[ ._-]*|\\s-\\s)0*${episode}`;
    return new RegExp(`${tag}(?!\\d|\\s?-\\s?e?\\d)`, "i").test(getText(source));
}

function getGbPerHour(source: AddonSource, { type, runtime, tvParams }: Title): number | undefined {
    const match = getSize(source)?.match(/([\d.]+)\s*([KMGT])i?B/i);
    // The size of a season says little about the one file in it that plays
    if (!match || (tvParams && !namesEpisode(source, tvParams))) return undefined;
    const gb = Number(match[1]) * 1024 ** (SIZE_UNITS.indexOf(match[2].toUpperCase()) - 2);
    return gb / ((runtime || TYPICAL_RUNTIME[type]) / 60);
}

/**
 * Lines and the GB an hour of HEVC that show them well, from Apple's HLS authoring specification. H.264 needs about
 * 1.3 times as much there. From 720p down it is half of that, as few real files have more.
 */
const ENOUGH_GB = [
    [2160, 4.9],
    [1080, 1.9],
    [720, 0.5],
];
const ENOUGH_GB_BELOW = 0.25;

/** A file this much over the size asked for still fits, as the extra data looks better */
const SIZE_SLACK = 1.25;

/** How much HEVC data it would take to look the same */
function toHevcRate(source: AddonSource, rate: number): number {
    const formats = getFormats(source);
    // Nobody makes 4K in H.264 without saying so
    const isEfficient =
        formats.includes("HEVC") ||
        formats.includes("AV1") ||
        (parseInt(source.resolution ?? "0", 10) > 1080 && !formats.includes("H.264"));
    return isEfficient ? rate : rate / 1.3;
}

/** The lines a file really shows: too little data for its resolution looks like a smaller one */
function getClarity(source: AddonSource, hevcRate: number | undefined): number {
    const lines = parseInt(source.resolution ?? "0", 10);
    const enough = ENOUGH_GB.find(([from]) => lines >= from)?.[1] ?? ENOUGH_GB_BELOW;
    const share = hevcRate === undefined ? 1 : Math.min(1, hevcRate / enough);
    return lines * share ** 0.6;
}

const toWords = (text: string) => ` ${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")} `;

/** Addons search by name, so "Harbor" also finds "Harvest 2007" and "Demo City II" finds "Demo City III" */
function isOtherTitle(source: AddonSource, { type, media }: Title): boolean {
    if (!media) return false;
    const { title, year } = media;
    const text = toWords(getText(source));
    const name = toWords(title);
    if (!text.includes(name) && new RegExp(`${name.trimEnd()}\\p{L}`, "u").test(text)) return true;

    // Seasons have years of their own
    if (type === "show" || !year) return false;
    const years = text.replaceAll(name, " ").match(/\b(?:19|20)\d{2}\b/g);
    return !!years?.every((other) => Math.abs(Number(other) - year) > 1);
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
function stepsOutside<T>(value: T, { min, max }: { min: T | null; max: T | null }, getIndex: (value: T) => number) {
    const index = getIndex(value);
    return Math.max(0, max ? getIndex(max) - index : 0, min ? index - getIndex(min) : 0);
}

/** How far a resolution is from the ones the limits ask for */
export function getResolutionSteps(
    { resolution }: Pick<AddonSource, "resolution">,
    limits: Pick<QualityLimits, "resolution">
): number {
    // It could be anything, so every resolution that is known goes first
    if (!resolution) return getResolutionIndex(undefined);
    return stepsOutside(resolution, limits.resolution, getResolutionIndex);
}

const getReleaseSteps = ({ quality }: AddonSource, { release }: QualityLimits) =>
    quality ? stepsOutside(quality, release, getSourceQualityIndex) : 0;

/** Lower is better, the first number that differs decides */
function getRank(source: AddonSource, title: Title, limits: QualityLimits): number[] {
    const maxRate = (limits.gbPerHour ?? Infinity) * SIZE_SLACK;
    const rate = getGbPerHour(source, title);
    const hevcRate = rate && toHevcRate(source, rate);
    // Without a size, a remux is still known to be large
    const isTooBig = rate === undefined ? source.quality === SourceQuality.BLURAY_REMUX : rate > maxRate;
    const misses =
        getResolutionSteps(source, limits) +
        getReleaseSteps(source, limits) +
        Number(limits.gbPerHour !== null && isTooBig);
    const fits = !misses;

    // A cached file that is somewhat too big beats waiting for one that fits, but one far too big does not
    const isFarTooBig = (rate ?? 0) > maxRate * 2;
    let wait = fits ? 2 : 4;
    if (source.isCached) wait = fits ? 0 : isFarTooBig ? 3 : 1;

    let release = 0;
    if (!source.quality) release = 1;
    else if (LESSER_RELEASES.includes(source.quality)) release = 2;

    return [
        Number(isOtherTitle(source, title)),
        Number(isLastResort(source)),
        // Without a size there is no telling whether it is any good
        Number(!getSize(source)),
        wait,
        misses,
        // Rounded, so a difference nobody sees does not decide over size
        -Math.round(getClarity(source, hevcRate) / 100),
        // An episode of a known size goes before a whole season
        Number(rate === undefined),
        release,
        // More data looks better, but past the limits the closest is the smallest
        fits || !source.resolution ? -(hevcRate ?? 0) : (rate ?? 0),
    ];
}

/** Best first within the limits; `getRank` holds the order of the checks */
export function rankSources(sources: AddonSource[], limits: QualityLimits, title: Title): AddonSource[] {
    return sources
        .map((source) => ({ source, rank: getRank(source, title, limits) }))
        .sort((a, b) => {
            const decider = a.rank.findIndex((value, index) => value !== b.rank[index]);
            return decider === -1 ? 0 : a.rank[decider] - b.rank[decider];
        })
        .map(({ source }) => source);
}

/** The one Play starts */
export const selectBestSource = (sources: AddonSource[], limits: QualityLimits, title: Title) =>
    rankSources(sources, limits, title).find(({ url }) => url);
