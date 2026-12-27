"use client";

import { RestrictToVerticalAxis } from "@dnd-kit/abstract/modifiers";
import { RestrictToWindow } from "@dnd-kit/dom/modifiers";
import { DragDropProvider, type DragEndEvent } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { PuzzlePieceIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { SkeletonRepeat } from "@/components/skeletons";
import { useUpdateAddonOrders, useUserAddons } from "@/features/addons/hooks/use-addons";
import type { Addon } from "@/lib/addons/types";
import { haptic } from "@/lib/haptics";
import { SettingsHeading } from "../../_components/settings-list";
import { AddonCard, AddonCardSkeleton } from "./addon-card";

// Not RestrictToElement: it measures the list 25ms late, so the card stutters while the page auto-scrolls
const MODIFIERS = [RestrictToVerticalAxis, RestrictToWindow];

export function AddonListSection() {
    const { data = [], isLoading, error } = useUserAddons();
    const { mutate: updateOrders } = useUpdateAddonOrders();
    // Orders by addon id. The cache updates a moment after the drop; without these the card would jump back first
    const [dropped, setDropped] = useState<Map<string, number>>();

    if (dropped && data.every(({ id, order }) => (dropped.get(id) ?? order) === order)) setDropped(undefined);

    const orderOf = ({ id, order }: Addon) => dropped?.get(id) ?? order;
    const addons = [...data].sort((a, b) => orderOf(a) - orderOf(b));

    const handleDragEnd = ({ operation, canceled }: DragEndEvent) => {
        const { source } = operation;
        if (canceled || !isSortable(source) || source.index === source.initialIndex) return;

        const moved = addons.toSpliced(source.initialIndex, 1).toSpliced(source.index, 0, addons[source.initialIndex]);
        const updates = moved.map(({ id }, index) => ({ id, order: orderOf(addons[index]) }));
        setDropped(new Map(updates.map(({ id, order }) => [id, order])));
        updateOrders(updates);
    };

    return (
        <section className="space-y-3">
            <SettingsHeading
                title="Your addons"
                description="Sources and catalogs follow this order. Drag to change it."
            />
            {isLoading && (
                <SkeletonRepeat count={3}>
                    <AddonCardSkeleton />
                </SkeletonRepeat>
            )}
            {error && <EmptyState title="Could not load your addons" description={error.message} />}
            {!isLoading && !error && addons.length === 0 && (
                <EmptyState
                    icon={<PuzzlePieceIcon />}
                    title="No addons yet"
                    description="Without one, Play has no sources to choose from. Paste a link above, or start with a suggestion."
                />
            )}
            {addons.length > 0 && (
                <>
                    <DragDropProvider
                        modifiers={MODIFIERS}
                        onDragStart={() => haptic("hold")}
                        onDragEnd={handleDragEnd}>
                        <div className="flex flex-col gap-3">
                            {addons.map((addon, index) => (
                                <AddonCard key={addon.id} addon={addon} index={index} canReorder={addons.length > 1} />
                            ))}
                        </div>
                    </DragDropProvider>
                    <p className="text-xs leading-relaxed text-pretty text-muted-foreground">
                        Cached sources are ready to play from your debrid service. DebridUI spots them by
                        &quot;instant&quot;, &quot;+&quot;, ✅ or ⚡️ in what the addon sends.
                    </p>
                </>
            )}
        </section>
    );
}
