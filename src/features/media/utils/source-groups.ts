import { getResolutionIndex, getSize, isFullDisc } from "@/lib/addons/parser";
import type { AddonSource } from "@/lib/addons/types";
import { QUALITY_PRESETS } from "@/lib/media/quality";
import type { QualityLimits } from "@/lib/schemas";
import { getResolutionSteps, rankSources, selectBestSource, type Title } from "./source-selector";

const RESOLUTION_LABELS: Record<string, string> = { "4320p": "8K", "2160p": "4K" };

export const getResolutionLabel = ({ resolution }: Pick<AddonSource, "resolution">) =>
    resolution ? (RESOLUTION_LABELS[resolution] ?? resolution) : "Other";

export const byResolution = (a: AddonSource, b: AddonSource) =>
    getResolutionIndex(a.resolution) - getResolutionIndex(b.resolution);

/** Addons also send notes and errors as sources, with nothing to play or add */
export const isFile = ({ url, magnet }: AddonSource) => !!(url || magnet);

/** Files that agree on this are the same choice, whichever addon served them */
const variantKey = (source: AddonSource) => {
    const { title, description, resolution, quality, isCached } = source;
    const size = getSize(source);
    return size ? [resolution, quality, size, !!isCached].join() : `${title} ${description}`;
};

export const fileKey = ({ addonId, url, magnet, externalUrl, title, description }: AddonSource) =>
    [addonId, url ?? magnet ?? externalUrl, title, description].join();

/** The first source of each key */
function uniqueBy(sources: AddonSource[], getKey: (source: AddonSource) => string): AddonSource[] {
    const seen = new Set<string>();
    return sources.filter((source) => {
        const key = getKey(source);
        return !seen.has(key) && seen.add(key);
    });
}

/** Every entry once, in the order of the addons and of what each one sent */
export const listSources = (sources: AddonSource[]) => uniqueBy(sources, fileKey);

/** Someone who taps 4K wants good 4K, also when the setting asks for a smaller resolution and its size */
function getChipLimits(source: AddonSource, limits: QualityLimits): QualityLimits {
    if (!limits.gbPerHour || !getResolutionSteps(source, limits)) return limits;
    const preset = Object.values(QUALITY_PRESETS).find((p) => p.limits.resolution.max === source.resolution);
    return { ...(preset?.limits ?? limits), release: limits.release };
}

/**
 * The playable files of each resolution, best first. The one Play starts leads, then the resolutions the limits ask
 * for, then the closest others. Full discs only when there is nothing else.
 */
export function groupByResolution(sources: AddonSource[], limits: QualityLimits, title: Title): AddonSource[][] {
    const playable = sources.filter(({ url }) => url);
    const videoFiles = playable.filter((source) => !isFullDisc(source));
    const groups = new Map<string, AddonSource[]>();
    for (const source of videoFiles.length ? videoFiles : playable) {
        const label = getResolutionLabel(source);
        groups.set(label, [...(groups.get(label) ?? []), source]);
    }

    const best = selectBestSource(sources, limits, title);
    const isPlayed = (file: AddonSource) => Number(!!best && getResolutionLabel(file) === getResolutionLabel(best));
    const steps = (file: AddonSource) => getResolutionSteps(file, limits);

    return [...groups.values()]
        .sort(([a], [b]) => isPlayed(b) - isPlayed(a) || steps(a) - steps(b) || byResolution(a, b))
        .map((files) => uniqueBy(rankSources(files, getChipLimits(files[0], limits), title), variantKey));
}
