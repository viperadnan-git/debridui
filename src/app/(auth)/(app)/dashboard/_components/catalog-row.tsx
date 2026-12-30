import { type ReactNode, type RefCallback, useCallback } from "react";

/** Real row heights by row, so Back returns to the same spot instead of adding up estimates */
const heights = new Map<string, number>();

interface CatalogRowProps {
    id: string;
    ref: RefCallback<HTMLDivElement>;
    children: ReactNode;
}

/**
 * Skips drawing a row until it is near the screen; pair it with `useInView` so its data waits too.
 * The padding covers the row's bleed, which `content-visibility` would cut off.
 * An empty row takes no space but isn't `hidden`, which would stop `useInView` from ever refetching it.
 */
export function CatalogRow({ id, ref, children }: CatalogRowProps) {
    const measuredRef = useCallback(
        (el: HTMLDivElement | null) => {
            if (!el) return;
            const cleanup = ref(el);
            return () => {
                const { height } = el.getBoundingClientRect();
                if (height) heights.set(id, height);
                cleanup?.();
            };
        },
        [id, ref]
    );
    const height = heights.get(id);

    return (
        <div
            ref={measuredRef}
            style={height ? { containIntrinsicHeight: `auto ${height}px` } : undefined}
            className="-mx-4 px-4 empty:mb-0 empty:[content-visibility:visible] [contain-intrinsic-size:auto_15rem] [content-visibility:auto] sm:[contain-intrinsic-size:auto_16.75rem] lg:-mx-(--row-bleed) lg:px-(--row-bleed) lg:[contain-intrinsic-size:auto_18.25rem] 2xl:[contain-intrinsic-size:auto_21.25rem]">
            {children}
        </div>
    );
}
