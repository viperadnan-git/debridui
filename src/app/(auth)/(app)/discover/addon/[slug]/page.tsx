"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { useParams, useRouter } from "next/navigation";
import { memo, useCallback } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/page-header";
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
    const router = useRouter();
    const { slug } = useParams<{ slug: string }>();
    const { addonId, type, id } = parseCatalogSlug(slug);
    const goBack = useCallback(() => router.back(), [router]);

    const { catalogDef, isLoading: isDefLoading } = useAddonCatalogDef(addonId, type, id);

    const { data, error } = useAddonCatalog(catalogDef ?? EMPTY_CATALOG, !!catalogDef);

    const isLoading = isDefLoading || (!data && !error && !!catalogDef);

    return (
        <div className="space-y-3 pb-12 md:space-y-4 lg:px-6">
            <PageHeader
                back={{ onClick: goBack }}
                title={isDefLoading ? <Skeleton className="h-10 w-48" /> : (catalogDef?.name ?? id)}
                info={catalogDef && `A ${type} catalog from the ${catalogDef.addonName} addon.`}
            />

            {/* Error */}
            {error && <EmptyState icon={<WarningCircleIcon />} title="Failed to load catalog" />}

            {(isLoading || (data && !error)) && <MediaGrid items={data?.items} />}

            {/* Not found */}
            {!isDefLoading && !catalogDef && !isLoading && (
                <EmptyState title="Catalog not found" description="The addon may no longer be installed." />
            )}
        </div>
    );
});

export default DiscoverAddonPage;
