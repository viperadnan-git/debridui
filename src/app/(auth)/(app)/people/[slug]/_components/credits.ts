import type { TraktMediaItem, TraktPersonMovieCredits, TraktPersonShowCredits } from "@/lib/trakt";

export interface Credit extends TraktMediaItem {
    roles: string[];
    episodes?: number;
}

/** In the order they show. The keys are Trakt's, but for `appearances` */
export const DEPARTMENTS: Record<string, string> = {
    acting: "Acting",
    directing: "Directing",
    writing: "Writing",
    production: "Production",
    sound: "Sound",
    camera: "Camera",
    editing: "Editing",
    art: "Art",
    "visual effects": "Visual effects",
    lighting: "Lighting",
    "costume & make-up": "Costume & make-up",
    crew: "Crew",
    appearances: "Appearances",
};

/** Talk shows, award nights and old footage, which would bury the real work. Hosting and narrating is work */
const isAppearance = (characters: string[] = []) =>
    characters.length > 0 &&
    characters.every(
        (name) =>
            /archive footage/i.test(name) ||
            (/^(self|himself|herself|themselves)\b/i.test(name) && !/\b(host|narrator|presenter)\b/i.test(name))
    );

const mediaOf = (credit: Credit) => credit.movie ?? credit.show;
// Movies and shows are numbered apart
const keyOf = (credit: Credit) => `${credit.movie ? "movie" : "show"}-${mediaOf(credit)?.ids?.trakt}`;

/** Everything someone worked on by department, their main one first. Newest first, each title once with all its roles */
export function groupCredits(
    movies: TraktPersonMovieCredits = {},
    shows: TraktPersonShowCredits = {},
    knownFor?: string
): [department: string, credits: Credit[]][] {
    const groups = new Map<string, Map<string, Credit>>(Object.keys(DEPARTMENTS).map((id) => [id, new Map()]));

    const add = (department: string, credit: Credit) => {
        const id = department === "created by" ? "production" : department;
        const group = groups.get(id) ?? groups.get("crew");
        const existing = group?.get(keyOf(credit));
        if (existing) existing.roles = [...new Set([...existing.roles, ...credit.roles])];
        else group?.set(keyOf(credit), credit);
    };

    for (const { movie, characters } of movies.cast ?? [])
        add(isAppearance(characters) ? "appearances" : "acting", { movie, roles: characters ?? [] });
    for (const { show, characters, episode_count } of shows.cast ?? [])
        add(isAppearance(characters) ? "appearances" : "acting", {
            show,
            roles: characters ?? [],
            episodes: episode_count,
        });
    for (const [department, credits] of Object.entries(movies.crew ?? {}))
        for (const { movie, jobs } of credits) add(department, { movie, roles: jobs ?? [] });
    for (const [department, credits] of Object.entries(shows.crew ?? {}))
        for (const { show, jobs, episode_count } of credits)
            add(department, { show, roles: jobs ?? [], episodes: episode_count });

    const year = (credit: Credit) => mediaOf(credit)?.year ?? 0;
    return [...groups]
        .filter(([, group]) => group.size > 0)
        .map(([id, group]): [string, Credit[]] => [id, [...group.values()].sort((a, b) => year(b) - year(a))])
        .sort(([a], [b]) => Number(b === knownFor) - Number(a === knownFor));
}

/** The titles most people know them from. Trakt has no such list, so this ranks by votes */
export function getKnownFor(groups: [department: string, credits: Credit[]][], knownFor?: string): Credit[] {
    const ranked = new Map<string, { credit: Credit; score: number }>();
    for (const [department, credits] of groups) {
        // "Crew" is mostly thanks
        if (department === "appearances" || department === "crew") continue;
        for (const credit of credits) {
            if (credit.roles.some((role) => /uncredited/i.test(role))) continue;
            // One episode of a hit is not what someone is known for
            const share = Math.min(1, (credit.episodes ?? 10) / 10);
            const score = (mediaOf(credit)?.votes ?? 0) * share * (department === knownFor ? 1 : 0.5);
            const key = keyOf(credit);
            if (score > (ranked.get(key)?.score ?? 0)) ranked.set(key, { credit, score });
        }
    }
    // A short filmography is its own highlight
    if (ranked.size <= 12) return [];
    return [...ranked.values()]
        .sort((a, b) => b.score - a.score)
        .slice(0, 12)
        .map(({ credit }) => credit);
}
