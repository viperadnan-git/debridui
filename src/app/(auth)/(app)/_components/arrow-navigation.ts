type Rect = Pick<DOMRect, "left" | "top" | "bottom" | "width">;

/** Tops this close together are one line */
const LINE_TOLERANCE_PX = 8;

/** Index of the rect on the next line up (-1) or down (1) that is closest sideways; -1 without one */
export function nearestOnNextLine(from: Rect, rects: Rect[], direction: 1 | -1) {
    const gapTo = (rect: Rect) => (direction === 1 ? rect.top - from.bottom : from.top - rect.bottom);
    const gaps = rects.map(gapTo);
    // Rings and hover scaling may overlap a little
    const isPast = (gap: number) => gap > -LINE_TOLERANCE_PX;
    const nextLine = Math.min(...gaps.filter(isPast));

    let nearest = -1;
    let shortest = Number.POSITIVE_INFINITY;
    rects.forEach((rect, index) => {
        if (!isPast(gaps[index]) || gaps[index] > nextLine + LINE_TOLERANCE_PX) return;
        const distance = Math.abs(rect.left + rect.width / 2 - (from.left + from.width / 2));
        if (distance < shortest) {
            shortest = distance;
            nearest = index;
        }
    });
    return nearest;
}
