import { getResolutionIndex, isFullDisc } from "@/lib/addons/parser";
import type { AddonSource } from "@/lib/addons/types";
import type { StreamingSettings } from "@/stores/settings";
import { stepsFromWanted } from "./source-selector";

const RESOLUTION_LABELS: Record<string, string> = { "4320p": "8K", "2160p": "4K" };

export const getResolutionLabel = ({ resolution }: AddonSource) =>
    resolution ? (RESOLUTION_LABELS[resolution] ?? resolution) : "Other";

export const byResolution = (a: AddonSource, b: AddonSource) =>
    getResolutionIndex(a.resolution) - getResolutionIndex(b.resolution);

/** Addons also send notes and errors as sources, with nothing to play or add */
export const isFile = ({ url, magnet }: AddonSource) => !!(url || magnet);

/** Files that agree on this are the same choice, whichever addon served them */
const variantKey = ({ title, description, resolution, quality, size, isCached }: AddonSource) =>
    size ? [resolution, quality, size, !!isCached].join() : `${title} ${description}`;

export const fileKey = ({ addonId, url, magnet, externalUrl, title, description }: AddonSource) =>
    [addonId, url ?? magnet ?? externalUrl, title, description].join();

/** Every entry once, in the order of the addons and of what each one sent */
export function listSources(sources: AddonSource[]): AddonSource[] {
    const seen = new Set<string>();
    return sources.filter((source) => {
        const key = fileKey(source);
        return !seen.has(key) && seen.add(key);
    });
}

/**
 * The playable files of each resolution, best first. The one Play starts leads, then the resolutions the quality
 * setting asks for, then the closest others. Full discs only when there is nothing else.
 */
export function groupByResolution(ranked: AddonSource[], settings: StreamingSettings): AddonSource[][] {
    const playable = ranked.filter(({ url }) => url);
    const videoFiles = playable.filter((source) => !isFullDisc(source));
    const seen = new Set<string>();
    const groups = new Map<string, AddonSource[]>();

    for (const source of videoFiles.length ? videoFiles : playable) {
        const key = variantKey(source);
        if (seen.has(key)) continue;
        seen.add(key);
        const label = getResolutionLabel(source);
        groups.set(label, [...(groups.get(label) ?? []), source]);
    }

    const [first, ...others] = groups.values();
    if (!first) return [];
    const steps = ([source]: AddonSource[]) => stepsFromWanted(source, settings);
    return [first, ...others.sort((a, b) => steps(a) - steps(b) || byResolution(a[0], b[0]))];
}
