const isSame = (a: string | undefined, b: string) => a?.localeCompare(b, undefined, { sensitivity: "base" }) === 0;

/** Trakt scores every hit the same, so only an exact name tells that a person was meant */
export function isPersonFirst(query: string, person?: { name: string }, title?: { title: string }) {
    const text = query.trim();
    return isSame(person?.name, text) && !isSame(title?.title, text);
}
