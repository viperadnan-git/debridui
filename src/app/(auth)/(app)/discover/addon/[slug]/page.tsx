"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { useParams } from "next/navigation";
import { memo } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    type AddonCatalogDef,
    parseCatalogSlug,
    useAddonCatalog,
    useAddonCatalogDef,
} from "@/features/addons/hooks/use-addons";
import { MediaGrid } from "@/features/media/components/media-grid";

// rerender-memo-with-default-value: hoisted constant avoids new object per render
const EMPTY_CATALOG: AddonCatalogDef = { addonId: "", type: "", id: "", name: "", addonName: "", addonUrl: "" };

const DiscoverAddonPage = memo(function DiscoverAddonPage() {
    const { slug } = useParams<{ slug: string }>();
    const { addonId, type, id } = parseCatalogSlug(slug);

    const { catalogDef, isLoading: isDefLoading } = useAddonCatalogDef(addonId, type, id);

    const { data, error, refetch, isFetching } = useAddonCatalog(catalogDef ?? EMPTY_CATALOG, !!catalogDef);

    const isLoading = isDefLoading || (!data && !error && !!catalogDef);

    return (
        <div className="space-y-4 pb-12 md:space-y-6 lg:px-6">
            <PageHeader
                title={isDefLoading ? <Skeleton className="h-10 w-48" /> : (catalogDef?.name ?? id)}
                info={catalogDef && `${type === "movie" ? "Films" : "Series"} from the ${catalogDef.addonName} addon.`}
            />

            {/* Error */}
            {error && (
                <EmptyState
                    icon={<WarningCircleIcon />}
                    title="This catalog could not be loaded"
                    description="The addon did not answer. Check your connection, then try again.">
                    <Button onClick={() => refetch()} disabled={isFetching}>
                        Try again
                    </Button>
                </EmptyState>
            )}

            {data?.items.length === 0 && !error && (
                <EmptyState title="This catalog is empty" description="The addon has no titles in it right now." />
            )}

            {(isLoading || (!!data?.items.length && !error)) && <MediaGrid items={data?.items} />}

            {/* Not found */}
            {!isDefLoading && !catalogDef && !isLoading && (
                <EmptyState title="Catalog not found" description="The addon may no longer be installed." />
            )}
        </div>
    );
});

export default DiscoverAddonPage;
