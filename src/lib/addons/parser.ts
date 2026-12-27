import { cdnUrl } from "@/lib/media/images";
import type { Media, MediaItem } from "@/lib/trakt";
import { formatSize } from "@/lib/utils";
import { type AddonSource, type AddonStream, type CatalogMeta, Resolution, SourceQuality } from "./types";

const HASH_REGEX = /[a-f0-9]{40}/;
const FILE_SIZE_REGEX = /\b\d+(?:\.\d+)?\s*(?:[KMGT]i?)?B\b/gi;
const RESOLUTION_REGEX = /\b(\d{3,4}p|[48]k)\b/i;
const CACHED_NAME_REGEX = /instant|\+|✅|⚡/i;
const CACHED_DESC_REGEX = /✅|⚡/;

/** Ordered list of resolutions from highest to lowest */
export const RESOLUTIONS = [
    Resolution.UHD_4K,
    Resolution.QHD_1440P,
    Resolution.FHD_1080P,
    Resolution.HD_720P,
    Resolution.SD_480P,
    Resolution.SD_360P,
];

/** Get priority index for a resolution (lower = better). One that is not listed falls between its neighbours */
export function getResolutionIndex(resolution: string | undefined): number {
    if (!resolution) return RESOLUTIONS.length;
    const index = RESOLUTIONS.findIndex((listed) => parseInt(listed, 10) <= parseInt(resolution, 10));
    if (index === -1) return RESOLUTIONS.length - 0.5;
    return RESOLUTIONS[index] === resolution ? index : index - 0.5;
}

const QUALITY_REGEXES: [SourceQuality, RegExp][] = [
    // Priority order: lower index = higher quality (based on Wikipedia release types)
    // Blu-ray sources (highest quality)
    [SourceQuality.BLURAY_REMUX, /(?:^|[\s[(_.-])(?:bd|br|b|uhd)?[-_.\s]?remux(?=[\s)\]_.\-,]|$)/i],
    [SourceQuality.BLURAY, /(?:^|[\s[(_.-])(?:bd|blu[-_.\s]?ray|(?:bd|br)[-_.\s]?rip)(?!.*remux)(?=[\s)\]_.\-,]|$)/i],
    // Web sources
    [SourceQuality.WEB_DL, /(?:^|[\s[(_.-])web[-_.\s]?(?:dl)?(?![-_.\s]?(?:rip|DLRip|cam))(?=[\s)\]_.\-,]|$)/i],
    [SourceQuality.WEBRIP, /(?:^|[\s[(_.-])web[-_.\s]?rip(?=[\s)\]_.\-,]|$)/i],
    // TV/DVD sources
    [
        SourceQuality.HDTV,
        /(?:^|[\s[(_.-])(?:(?:hd|pd)tv|tv[-_.\s]?rip|hdtv[-_.\s]?rip|dsr(?:ip)?|sat[-_.\s]?rip)(?=[\s)\]_.\-,]|$)/i,
    ],
    [SourceQuality.DVDRIP, /(?:^|[\s[(_.-])(?:dvd(?:[-_.\s]?(?:rip|mux|r|full|5|9))?(?!scr))(?=[\s)\]_.\-,]|$)/i],
    [SourceQuality.HDRIP, /(?:^|[\s[(_.-])hd[-_.\s]?rip(?=[\s)\]_.\-,]|$)/i],
    // Pre-release sources
    [SourceQuality.SCR, /(?:^|[\s[(_.-])(?:(?:dvd|bd|web|hd)?[-_.\s]?)?scr(?:eener)?(?=[\s)\]_.\-,]|$)/i],
    // Theater recordings (lowest quality)
    [SourceQuality.TC, /(?:^|[\s[(_.-])(?:telecine|tc)(?=[\s)\]_.\-,]|$)/i],
    [SourceQuality.TS, /(?:^|[\s[(_.-])(?:telesync|ts(?!$)|hd[-_.\s]?ts|p(?:re)?dvd(?:rip)?)(?=[\s)\]_.\-,]|$)/i],
    [SourceQuality.CAM, /(?:^|[\s[(_.-])(?:cam(?:[-_.\s]?rip)?|hdcam)(?=[\s)\]_.\-,]|$)/i],
];

/** Ordered list of source qualities from highest to lowest */
export const SOURCE_QUALITIES = QUALITY_REGEXES.map(([quality]) => quality);

/** Get priority index for a source quality (lower = better) */
export function getSourceQualityIndex(quality: SourceQuality | undefined): number {
    if (!quality) return SOURCE_QUALITIES.length;
    const index = SOURCE_QUALITIES.indexOf(quality);
    return index === -1 ? SOURCE_QUALITIES.length : index;
}

/**
 * Detect video quality from filename
 * @param stream - The stream to analyze
 * @returns The detected quality or undefined
 */
export function detectQuality(stream: AddonStream): SourceQuality | undefined {
    for (const field of ["name", "title", "description"]) {
        const value = stream[field as keyof AddonStream] as string | undefined;
        if (value) {
            for (const [quality, regex] of QUALITY_REGEXES) {
                if (regex.test(value)) {
                    return quality;
                }
            }
        }
    }
    return undefined;
}

const FORMAT_REGEXES: [string, RegExp][] = [
    ["HEVC", /\b(?:hevc|[xh][. ]?265)\b/i],
    ["AV1", /\bav1\b/i],
    ["H.264", /\b(?:avc|[xh][. ]?264)\b/i],
    ["Dolby Vision", /\b(?:dv|dovi|dolby[. ]?vision)\b/i],
    ["HDR10+", /\bhdr10(?:\+|p\b|plus\b)/i],
    ["HDR", /\bhdr(?:10)?\b(?!\+)/i],
    ["Atmos", /\batmos\b/i],
    ["TrueHD", /\btruehd\b/i],
    ["DTS", /\bdts(?:[-. ]?(?:hd|x))?\b/i],
    ["3D", /\b3d\b/i],
];

/** Picture and sound formats named in a release, such as "HEVC" and "Atmos" */
export const detectFormats = (text: string): string[] =>
    FORMAT_REGEXES.filter(([, regex]) => regex.test(text)).map(([format]) => format);

type SourceText = Pick<AddonSource, "title" | "description">;

export const getText = ({ title, description = "" }: SourceText) => `${title} ${description}`;

export const getFormats = (source: SourceText) => detectFormats(getText(source));

const DISC_REGEX = /\bcomplete[ ._-]+(?:uhd[ ._-]+)?blu[ ._-]?ray\b|\bbdmv\b|\bbd(?:25|50|66|100)\b|\.iso\b/i;
/** Season packs call themselves complete too, and an encode is an ordinary video file */
const NOT_DISC_REGEX = /\bs\d{1,2}(?:\b|e\d)|\bseason\b|\bx26[45]\b|\bremux\b/i;

/** A copy of the whole Blu-ray disc, menus and all, which most players cannot open */
export function isFullDisc(source: SourceText): boolean {
    const text = getText(source);
    return DISC_REGEX.test(text) && !NOT_DISC_REGEX.test(text);
}

/**
 * Detect if a source is cached based on name/description
 * Looks for "Instant", "+" in name, or "✅", "⚡️" in name/description
 */

function detectCached(stream: AddonStream): boolean {
    return CACHED_NAME_REGEX.test(stream.name || "") || CACHED_DESC_REGEX.test(stream.description || "");
}

/**
 * Extract hash from stream (priority: infoHash > bingeGroup)
 * Note: videoHash is a content identifier, not a torrent hash
 */
function extractHash(stream: AddonStream): string | undefined {
    // Priority 1: Direct infoHash field (standard Torrentio format)
    if (stream.infoHash) {
        return stream.infoHash.toLowerCase();
    }

    // Priority 2: bingeGroup (TorBox format: "torbox|HASH" or direct hash)
    if (stream.behaviorHints?.bingeGroup) {
        const bingeGroup = stream.behaviorHints.bingeGroup.toLowerCase();
        // Try to extract hash pattern from it
        const hashMatch = bingeGroup.match(HASH_REGEX);
        if (hashMatch) {
            return hashMatch[0];
        }
    }

    return undefined;
}

function extractSize(stream: AddonStream): string | undefined {
    if (stream.behaviorHints?.videoSize) {
        return formatSize(stream.behaviorHints.videoSize);
    }
    if (stream.description) {
        const sizeMatch = stream.description.match(FILE_SIZE_REGEX);
        if (sizeMatch) {
            return sizeMatch[0];
        }
    }
    if (stream.name) {
        const sizeMatch = stream.name.match(FILE_SIZE_REGEX);
        if (sizeMatch) {
            return sizeMatch[0];
        }
    }
    return undefined;
}

/** Torrentio has the size in its title, which `extractSize` leaves out */
export const getSize = ({ size, description }: AddonSource): string | undefined =>
    size ?? description?.match(FILE_SIZE_REGEX)?.[0];

const RESOLUTION_ALIASES: Record<string, string> = { "4k": Resolution.UHD_4K, "8k": "4320p" };

/** Any resolution an addon names, not only the ones in `Resolution` */
export function extractResolution({ name, title, description, behaviorHints }: AddonStream): string | undefined {
    for (const text of [name, title, description, behaviorHints?.filename]) {
        const resolution = text?.match(RESOLUTION_REGEX)?.[0].toLowerCase();
        if (resolution) return RESOLUTION_ALIASES[resolution] ?? resolution;
    }
    return undefined;
}

/**
 * Construct magnet link from hash
 */
function constructMagnet(hash: string, title: string): string {
    return `magnet:?xt=urn:btih:${hash}&dn=${encodeURIComponent(title)}`;
}

/**
 * Parse a single addon stream into AddonSource format
 */
export function parseStream(stream: AddonStream, addonId: string, addonName: string): AddonSource {
    const name = stream.name || "Unknown";
    const title = stream.title || "";
    const description = stream.description || "";

    // Combine title and description
    const combinedDescription = [title, description].filter(Boolean).join("\n");
    const size = extractSize(stream);
    const resolution = extractResolution(stream);
    const quality = detectQuality(stream);
    const hash = extractHash(stream);
    const isCached = detectCached(stream);

    // Construct magnet if we have a hash
    const magnet = hash ? constructMagnet(hash, title) : undefined;

    return {
        title: name,
        description: combinedDescription,
        resolution,
        size,
        quality,
        magnet,
        url: stream.url,
        // It becomes a link, so nothing that could run as code, such as `javascript:`
        externalUrl: /^https?:\/\//i.test(stream.externalUrl ?? "") ? stream.externalUrl : undefined,
        isCached,
        addonId,
        addonName,
    };
}

/**
 * Parse all streams from an addon response
 */
export function parseStreams(streams: AddonStream[], addonId: string, addonName: string): AddonSource[] {
    // Addons can send empty entries
    return streams.filter(Boolean).map((stream) => parseStream(stream, addonId, addonName));
}

/**
 * Convert catalog metas to MediaItem format for reuse with MediaSection/MediaCard
 */
export function catalogMetasToMediaItems(metas: CatalogMeta[]): MediaItem[] {
    const seen = new Set<string>();
    return metas.flatMap((meta) => {
        const type = meta.type === "series" ? "show" : "movie";
        // Some addons list the same title twice, which breaks React keys
        const key = `${type}-${meta.id}`;
        if (seen.has(key)) return [];
        seen.add(key);
        const media: Media = {
            title: meta.name,
            year: parseInt(meta.releaseInfo || "", 10) || undefined,
            ids: { imdb: meta.id, slug: meta.id },
            images: meta.poster ? { poster: [cdnUrl(meta.poster, { w: 300, h: 450 })] } : undefined,
            imdbRating: meta.imdbRating ? parseFloat(meta.imdbRating) : undefined,
            genres: meta.genres,
            overview: meta.description,
        };
        return type === "movie" ? { movie: media } : { show: media };
    });
}
