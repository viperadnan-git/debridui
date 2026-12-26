"use client";

import { Children, memo, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import {
    type AddonCatalogDef,
    catalogSlug,
    useAddonCatalog,
    useAddonCatalogDefs,
} from "@/features/addons/hooks/use-addons";
import { MediaSection } from "@/features/media/components/media-section";

// Individual catalog row — receives visibility from parent observer
const AddonCatalogRow = memo(function AddonCatalogRow({
    catalog,
    isVisible,
}: {
    catalog: AddonCatalogDef;
    isVisible: boolean;
}) {
    const { data, error } = useAddonCatalog(catalog, isVisible);

    return (
        <MediaSection
            title={catalog.name}
            note={`${catalog.type === "movie" ? "Films" : "Series"} from ${catalog.addonName}`}
            href={`/discover/addon/${catalogSlug(catalog)}`}
            items={data?.items}
            // Also while off screen: the placeholder's height keeps later rows from loading early
            isLoading={!data && !error}
            error={error}
        />
    );
});

const CATALOGS_PER_ROW = 2;

/** Addon catalogs first, with one of the `children` rows after every two of them */
export function AddonCatalogs({ children }: { children: ReactNode }) {
    const { catalogs, isLoading } = useAddonCatalogDefs();
    const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
    const observerRef = useRef<IntersectionObserver>(undefined);
    const pendingRef = useRef<Element[]>([]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const newKeys: string[] = [];
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        const key = (entry.target as HTMLElement).dataset.catalogKey;
                        if (key) newKeys.push(key);
                        observer.unobserve(entry.target);
                    }
                }
                if (newKeys.length > 0) {
                    setVisibleKeys((prev) => {
                        const next = new Set(prev);
                        for (const k of newKeys) next.add(k);
                        return next;
                    });
                }
            },
            { rootMargin: "100% 0px" }
        );
        observerRef.current = observer;
        // Observe elements that mounted before the observer was ready
        for (const el of pendingRef.current) observer.observe(el);
        pendingRef.current = [];
        return () => observer.disconnect();
    }, []);

    const observeRef = useCallback((el: HTMLDivElement | null) => {
        if (!el) return;
        if (observerRef.current) {
            observerRef.current.observe(el);
        } else {
            pendingRef.current.push(el);
        }
    }, []);

    // Placeholders fill the first slots, so the first child row stays put when the catalogs arrive
    const catalogRows = isLoading
        ? Array.from({ length: CATALOGS_PER_ROW }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
              <MediaSection key={`loading-${i}`} title="From your addons" isLoading />
          ))
        : catalogs.map((catalog) => {
              const key = `${catalog.addonId}-${catalog.type}-${catalog.id}`;
              return (
                  <div key={key} ref={observeRef} data-catalog-key={key}>
                      <AddonCatalogRow catalog={catalog} isVisible={visibleKeys.has(key)} />
                  </div>
              );
          });

    const rows = Children.toArray(children).flatMap((row, i) => [
        ...catalogRows.slice(i * CATALOGS_PER_ROW, (i + 1) * CATALOGS_PER_ROW),
        row,
    ]);

    return [...rows, ...catalogRows.slice(Children.count(children) * CATALOGS_PER_ROW)];
}
