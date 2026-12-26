"use client";

import {
    type AddonCatalogDef,
    catalogSlug,
    useAddonCatalog,
    useAddonCatalogDefs,
} from "@/features/addons/hooks/use-addons";
import { MediaSection } from "@/features/media/components/media-section";
import { useInView } from "@/hooks/use-in-view";
import { HomeRow } from "./home-row";

function AddonCatalogRow({ catalog }: { catalog: AddonCatalogDef }) {
    const { ref, inView } = useInView<HTMLDivElement>();
    const { data, error } = useAddonCatalog(catalog, inView);

    return (
        <HomeRow id={catalogSlug(catalog)} ref={ref}>
            <MediaSection
                title={catalog.name}
                note={catalog.addonName}
                noteType={catalog.type === "movie" ? "movie" : "show"}
                href={`/discover/addon/${catalogSlug(catalog)}`}
                items={data?.items}
                // Also while off screen: the placeholder's height keeps later rows from loading early
                isLoading={!data && !error}
                error={error}
            />
        </HomeRow>
    );
}

/** Every catalog, in the order of the addons and of each addon's own list */
export function AddonCatalogs() {
    const { catalogs, isLoading } = useAddonCatalogDefs();

    if (isLoading) {
        return Array.from({ length: 2 }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
            <MediaSection key={i} title="From your addons" isLoading />
        ));
    }

    return catalogs.map((catalog) => (
        <AddonCatalogRow key={`${catalog.addonId}-${catalog.type}-${catalog.id}`} catalog={catalog} />
    ));
}
