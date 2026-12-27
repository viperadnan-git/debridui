const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/**
 * At most five slots, with `null` for a gap. Previous and Next reach the neighbours, so they get no slot.
 * Without a `lastPage` the list goes on for at least one more page and ends in a gap.
 */
export function pageSlots(page: number, lastPage?: number): (number | null)[] {
    if (lastPage === undefined) return page <= 3 ? [...range(1, page + 1), null] : [1, null, page, page + 1, null];
    if (lastPage <= 5) return range(1, lastPage);
    if (page <= 3) return [1, 2, 3, null, lastPage];
    if (page >= lastPage - 2) return [1, null, ...range(lastPage - 2, lastPage)];
    return [1, null, page, null, lastPage];
}
