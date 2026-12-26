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
        <div className="lg:px-6 pb-12 space-y-4 sm:space-y-6 lg:space-y-8">
            <PageHeader
                back={{ onClick: goBack }}
                title={isDefLoading ? <Skeleton className="h-10 w-48" /> : (catalogDef?.name ?? id)}
                description={
                    isDefLoading ? (
                        <Skeleton className="h-5 w-32" />
                    ) : (
                        catalogDef && (
                            <>
                                {catalogDef.addonName} <span className="text-muted-foreground/60">·</span>{" "}
                                <span className="capitalize">{type}</span>
                            </>
                        )
                    )
                }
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
