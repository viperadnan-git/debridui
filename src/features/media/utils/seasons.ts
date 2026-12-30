import type { TraktSeason } from "@/lib/trakt";

/** In order, without the specials */
export const getRegularSeasons = <T extends { number: number }>(seasons: T[]) =>
    seasons.filter(({ number }) => number > 0).sort((a, b) => a.number - b.number);

/** The season to open: the one in the URL, else the one they are watching, else the first */
export function pickSeason(seasons: TraktSeason[], param: string | null, watching = 1): TraktSeason | undefined {
    const regular = getRegularSeasons(seasons);
    if (param === "latest") {
        // Not one that is announced but has not started
        const aired = regular.filter(({ first_aired }) => first_aired && new Date(first_aired) <= new Date());
        return aired.at(-1) ?? regular.at(-1) ?? seasons[0];
    }
    const find = (wanted: number) => seasons.find(({ number }) => number === wanted);
    return (param ? find(Number(param)) : undefined) ?? find(watching) ?? regular[0] ?? seasons[0];
}
