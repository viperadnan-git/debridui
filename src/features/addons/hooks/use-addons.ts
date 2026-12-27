import { type UseQueryResult, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { addAddon, getUserAddons, removeAddon, toggleAddon, updateAddonOrders } from "@/features/addons/actions/addons";
import { useToastMutation } from "@/hooks/use-toast-mutation";
import { AddonClient } from "@/lib/addons/client";
import { catalogMetasToMediaItems, parseStreams } from "@/lib/addons/parser";
import {
    type Addon,
    type AddonManifest,
    type AddonSource,
    hasCatalogs,
    hasStreams,
    type TvSearchParams,
} from "@/lib/addons/types";
import type { CreateAddon } from "@/types";

export const USER_ADDONS_KEY = ["user-addons"];

/**
 * Fetch all user addons from database
 */
export const userAddonsQueryOptions = {
    queryKey: USER_ADDONS_KEY,
    queryFn: () => getUserAddons(),
    staleTime: 1 * 60 * 60 * 1000, // 1 hour
};

export function useUserAddons(enabled = true) {
    return useQuery({ ...userAddonsQueryOptions, enabled });
}

/**
 * Add a new addon
 */
export function useAddAddon() {
    const queryClient = useQueryClient();

    return useToastMutation(
        (addon: CreateAddon) => addAddon(addon),
        { error: "Failed to add addon" },
        {
            onSuccess: (newAddon) => {
                queryClient.setQueryData<Addon[]>(USER_ADDONS_KEY, (old = []) => [...old, newAddon]);
            },
        }
    );
}

/**
 * Remove an addon with optimistic update
 */
export function useRemoveAddon() {
    const queryClient = useQueryClient();

    return useToastMutation<{ success: boolean }, string, { previousAddons: Addon[] | undefined }>(
        (addonId) => removeAddon(addonId),
        { error: "Failed to remove addon" },
        {
            onMutate: async (addonId) => {
                await queryClient.cancelQueries({ queryKey: USER_ADDONS_KEY });

                const previousAddons = queryClient.getQueryData<Addon[]>(USER_ADDONS_KEY);

                queryClient.setQueryData<Addon[]>(USER_ADDONS_KEY, (old = []) =>
                    old.filter((addon) => addon.id !== addonId)
                );

                return { previousAddons };
            },
            onError: (_error, _variables, context) => {
                if (context?.previousAddons) {
                    queryClient.setQueryData(USER_ADDONS_KEY, context.previousAddons);
                }
            },
            onSettled: (_, __, addonId) => {
                queryClient.invalidateQueries({ queryKey: ["addon", addonId] });
                queryClient.invalidateQueries({ queryKey: USER_ADDONS_KEY });
            },
        }
    );
}

/**
 * Toggle addon enabled status
 */
export function useToggleAddon() {
    const queryClient = useQueryClient();

    return useToastMutation<
        { success: boolean },
        { addonId: string; enabled: boolean },
        { previousAddons: Addon[] | undefined }
    >(
        ({ addonId, enabled }) => toggleAddon(addonId, enabled),
        { error: "Failed to toggle addon" },
        {
            onMutate: async ({ addonId, enabled }) => {
                await queryClient.cancelQueries({ queryKey: USER_ADDONS_KEY });

                const previousAddons = queryClient.getQueryData<Addon[]>(USER_ADDONS_KEY);

                queryClient.setQueryData<Addon[]>(USER_ADDONS_KEY, (old = []) => {
                    return old.map((addon) => (addon.id === addonId ? { ...addon, enabled } : addon));
                });

                return { previousAddons };
            },
            onError: (_error, _variables, context) => {
                if (context?.previousAddons) {
                    queryClient.setQueryData(USER_ADDONS_KEY, context.previousAddons);
                }
            },
            onSettled: () => queryClient.invalidateQueries({ queryKey: USER_ADDONS_KEY }),
        }
    );
}

/**
 * Update addon orders (for reordering)
 */
export function useUpdateAddonOrders() {
    const queryClient = useQueryClient();

    return useToastMutation<
        { success: boolean },
        Array<{ id: string; order: number }>,
        { previousAddons: Addon[] | undefined }
    >(
        updateAddonOrders,
        { error: "Failed to reorder addons" },
        {
            onMutate: async (updates) => {
                await queryClient.cancelQueries({ queryKey: USER_ADDONS_KEY });

                const previousAddons = queryClient.getQueryData<Addon[]>(USER_ADDONS_KEY);

                queryClient.setQueryData<Addon[]>(USER_ADDONS_KEY, (old = []) => {
                    const orders = new Map(updates.map(({ id, order }) => [id, order]));
                    // Copies: changing the cached addons would also change what a failed save restores
                    return old
                        .map((addon) => ({ ...addon, order: orders.get(addon.id) ?? addon.order }))
                        .sort((a, b) => a.order - b.order);
                });

                return { previousAddons };
            },
            onError: (_error, _variables, context) => {
                if (context?.previousAddons) {
                    queryClient.setQueryData(USER_ADDONS_KEY, context.previousAddons);
                }
            },
            onSettled: () => queryClient.invalidateQueries({ queryKey: USER_ADDONS_KEY }),
        }
    );
}

/**
 * Shared manifest query config. Used by useAddon, useAddonCatalogDefs,
 * useStreamAddons, and imperatively via queryClient.ensureQueryData in streaming store.
 */
export function manifestQueryOptions(addon: { id: string; url: string }) {
    return {
        queryKey: ["addon", addon.id, "manifest"] as const,
        queryFn: () => new AddonClient({ url: addon.url }).fetchManifest(),
        staleTime: 24 * 60 * 60 * 1000, // 24 hours
    };
}

interface UseAddonOptions {
    addonId: string;
    url: string;
    enabled?: boolean;
}

/**
 * Hook to fetch and cache addon manifest
 */
export function useAddon({ addonId, url, enabled = true }: UseAddonOptions) {
    return useQuery({
        ...manifestQueryOptions({ id: addonId, url }),
        enabled,
    });
}

/**
 * Returns enabled addons that support streams, filtered via manifest capability check.
 * Manifests are fetched in parallel and share cache with all other manifest consumers.
 */
export function useStreamAddons() {
    const { data: addons = [], isPending: isAddonsLoading } = useUserAddons();

    const enabledAddons = useMemo(() => addons.filter((a) => a.enabled).sort((a, b) => a.order - b.order), [addons]);

    // Combine inside useQueries — a useMemo over its results array recomputes every render
    const combine = useCallback(
        (results: UseQueryResult<AddonManifest>[]) => ({
            addons: enabledAddons.filter((_, i) => {
                const manifest = results[i]?.data;
                return !!manifest && hasStreams(manifest);
            }),
            unreachable: enabledAddons.filter((_, i) => results[i]?.isLoadingError).map((addon) => addon.name),
            isLoading: results.some((result) => result.isPending),
        }),
        [enabledAddons]
    );

    const {
        addons: streamAddons,
        unreachable,
        isLoading,
    } = useQueries({
        queries: enabledAddons.map((addon) => manifestQueryOptions(addon)),
        combine,
    });

    return {
        addons: streamAddons,
        unreachable,
        isLoading: isAddonsLoading || isLoading,
    };
}

/**
 * Imperative manifest filter for non-hook contexts (e.g. streaming store).
 * Uses queryClient.ensureQueryData for cache-first fetching in parallel.
 * Skips addons that cannot be reached; throws only when that leaves none.
 */
export async function getStreamCapableAddons(
    addons: Addon[],
    qc: {
        ensureQueryData: <T>(opts: {
            queryKey: readonly unknown[];
            queryFn: () => Promise<T>;
            staleTime: number;
        }) => Promise<T>;
    }
): Promise<Addon[]> {
    const manifests = await Promise.allSettled(addons.map((a) => qc.ensureQueryData(manifestQueryOptions(a))));
    const capable = addons.filter((_, i) => {
        const manifest = manifests[i];
        return manifest.status === "fulfilled" && hasStreams(manifest.value);
    });
    const unreachable = addons.filter((_, i) => manifests[i].status === "rejected");
    if (!capable.length && unreachable.length) {
        throw new Error(`Could not reach ${unreachable.map((a) => a.name).join(", ")}`);
    }
    return capable;
}

interface UseAddonSourcesOptions {
    imdbId: string;
    mediaType: "movie" | "show";
    tvParams?: TvSearchParams;
}

/**
 * Fetch sources from a single addon
 */
async function fetchAddonSources(
    addon: { id: string; name: string; url: string },
    imdbId: string,
    mediaType: "movie" | "show",
    tvParams?: TvSearchParams
): Promise<AddonSource[]> {
    const client = new AddonClient({ url: addon.url });
    const response = await client.fetchStreams(imdbId, mediaType, tvParams);
    return parseStreams(response.streams, addon.id, addon.name);
}

/** Leaves out the title of an episode, as not everyone who asks knows it */
export const sourcesQueryKey = (
    addonId: string,
    imdbId: string,
    mediaType: "movie" | "show",
    tvParams?: TvSearchParams
) => ["addon", addonId, "sources", imdbId, mediaType, tvParams?.season, tvParams?.episode] as const;

/** What the addons sent, up to the first one still searching */
export function upToFirstLoading<T>(results: Pick<UseQueryResult<T[]>, "data" | "isLoading">[]): T[] {
    const loading = results.findIndex((result) => result.isLoading);
    return results.slice(0, loading < 0 ? undefined : loading).flatMap((result) => result.data ?? []);
}

/**
 * Hook to fetch sources from stream-capable addons only.
 * Filters via manifest capability check before issuing stream requests.
 *
 * - async-parallel: Each addon has its own query, results show as they arrive
 * - client-swr-dedup: Individual addon queries are cached separately
 */
export function useAddonSources({ imdbId, mediaType, tvParams }: UseAddonSourcesOptions) {
    const { addons: enabledAddons, unreachable, isLoading: isAddonsLoading } = useStreamAddons();

    // Combine inside useQueries — a useMemo over its results array recomputes every render
    const combine = useCallback(
        (results: UseQueryResult<AddonSource[]>[]) => ({
            data: results.flatMap((result) => result.data ?? []),
            inOrder: upToFirstLoading(results),
            isLoading: results.some((result) => result.isLoading),
            failedAddons: results
                .map((result, index) => (result.isError ? enabledAddons[index]?.name : undefined))
                .filter((name): name is string => !!name),
        }),
        [enabledAddons]
    );

    // Individual query per addon for progressive loading
    const { data, inOrder, isLoading, failedAddons } = useQueries({
        queries: enabledAddons.map((addon) => ({
            queryKey: sourcesQueryKey(addon.id, imdbId, mediaType, tvParams),
            queryFn: () => fetchAddonSources(addon, imdbId, mediaType, tvParams),
            staleTime: 5 * 60 * 1000, // 5 minutes
            gcTime: 24 * 60 * 60 * 1000, // 24 hours
            retry: 1,
            retryDelay: 1000,
            refetchOnWindowFocus: false,
            refetchOnReconnect: false,
        })),
        combine,
    });

    return {
        data,
        /** `data` that no late addon can still land above. An addon may be missing until all manifests are in. */
        inOrder: isAddonsLoading ? [] : inOrder,
        isLoading: isAddonsLoading || isLoading,
        failedAddons: [...unreachable, ...failedAddons],
        hasAddons: enabledAddons.length > 0 || unreachable.length > 0,
    };
}

export interface AddonCatalogDef {
    type: string;
    id: string;
    name: string;
    addonId: string;
    addonName: string;
    addonUrl: string;
}

/**
 * Returns browsable catalog definitions from enabled addon manifests (lightweight)
 *
 * - async-parallel: All manifests fetched independently via useQueries
 * - client-swr-dedup: Manifest queries share cache with addon cards (same key)
 */
export function useAddonCatalogDefs() {
    const { data: addons = [], isPending: isAddonsLoading } = useUserAddons();

    const enabledAddons = useMemo(() => addons.filter((a) => a.enabled).sort((a, b) => a.order - b.order), [addons]);

    // Fetch manifests in parallel (shares cache with useAddon hook)
    const manifests = useQueries({
        queries: enabledAddons.map((addon) => manifestQueryOptions(addon)),
    });

    // Browsable catalogs from addons with catalog capability
    const catalogs: AddonCatalogDef[] = manifests.flatMap((q, i) => {
        if (!q.data || !hasCatalogs(q.data)) return [];
        return (q.data.catalogs ?? [])
            .filter((c) => !c.extra?.some((e) => e.name === "search" && e.isRequired))
            .map((c) => ({
                ...c,
                name: c.name || c.id,
                addonId: enabledAddons[i].id,
                addonName: enabledAddons[i].name,
                addonUrl: enabledAddons[i].url,
            }));
    });

    return {
        catalogs,
        isLoading: isAddonsLoading || manifests.some((q) => q.isPending),
    };
}

/**
 * Fetches a single catalog's content. Use `enabled` to defer until visible.
 */
export function useAddonCatalog(catalog: AddonCatalogDef, enabled = true) {
    return useQuery({
        queryKey: ["addon", catalog.addonId, "catalog", catalog.type, catalog.id],
        queryFn: async () => {
            const client = new AddonClient({ url: catalog.addonUrl });
            const response = await client.fetchCatalog(catalog.type, catalog.id);
            return {
                items: catalogMetasToMediaItems(response.metas),
            };
        },
        enabled,
        staleTime: 30 * 60 * 1000,
        retry: 1,
        refetchOnWindowFocus: false,
    });
}

/**
 * Resolve a single catalog definition by fetching only the relevant addon's manifest.
 * Shares cache with useAddon/useAddonCatalogDefs via the same query key.
 */
export function useAddonCatalogDef(addonId: string, type: string, catalogId: string) {
    const { data: addons = [], isPending: isAddonsLoading } = useUserAddons();

    const addon = useMemo(() => addons.find((a) => a.id === addonId && a.enabled), [addons, addonId]);

    const { data: manifest, isPending: isManifestLoading } = useAddon({
        addonId,
        url: addon?.url ?? "",
        enabled: !!addon,
    });

    const catalogDef = useMemo<AddonCatalogDef | undefined>(() => {
        if (!addon || !manifest || !hasCatalogs(manifest)) return undefined;
        const cat = (manifest.catalogs ?? []).find((c) => c.type === type && c.id === catalogId);
        if (!cat) return undefined;
        return {
            ...cat,
            name: cat.name || cat.id,
            addonId: addon.id,
            addonName: addon.name,
            addonUrl: addon.url,
        };
    }, [manifest, type, catalogId, addon]);

    return {
        catalogDef,
        isLoading: isAddonsLoading || (!!addon && isManifestLoading),
    };
}

export function catalogSlug(catalog: AddonCatalogDef): string {
    return `${catalog.addonId}~${catalog.type}~${catalog.id}`;
}

export function parseCatalogSlug(slug: string) {
    const parts = decodeURIComponent(slug).split("~");
    if (parts.length !== 3 || parts.some((p) => !p)) {
        return { addonId: "", type: "", id: "" };
    }
    return { addonId: parts[0], type: parts[1], id: parts[2] };
}
