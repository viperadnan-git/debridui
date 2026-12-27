"use client";

import { WarningIcon } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { SectionDivider } from "@/components/layout/section-divider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useAddonSources } from "@/features/addons/hooks/use-addons";
import type { StreamingRequest } from "@/features/media/stores/streaming";
import { getResolutionLabel, groupByResolution } from "@/features/media/utils/source-groups";
import { rankSources } from "@/features/media/utils/source-selector";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings";
import { QuickPlaySwitch } from "./quick-play-switch";
import { SMART_CHIP, SMART_CHIPS, SmartChip } from "./smart-chip";
import { SourceList, SourceListSkeleton } from "./source-list";

interface SourcesProps {
    request: StreamingRequest;
    /** Inside a row that already has a name, such as an episode */
    nested?: boolean;
    className?: string;
}

/** Quick play has one smart chip per resolution. Normal mode has everything the addons sent */
export function Sources({ request, nested, className }: SourcesProps) {
    const {
        data: sources,
        inOrder,
        isLoading,
        failedAddons,
        hasAddons,
    } = useAddonSources({ imdbId: request.imdbId, mediaType: request.type, tvParams: request.tvParams });
    const streaming = useSettingsStore((s) => s.settings.streaming);
    const quickPlay = useSettingsStore((s) => s.settings.quickPlay);

    const ranked = rankSources(sources, streaming, request);
    const groups = groupByResolution(ranked, streaming);

    // A late addon could move the chips under a thumb, so they wait for all of them. Asking one again keeps them.
    const [hasSettled, setHasSettled] = useState(!isLoading);
    if (!isLoading && !hasSettled) setHasSettled(true);

    // Without a file to play, the list is all there is: files to add first, and what the addons say
    const canChoose = isLoading || groups.length > 0;
    const showsList = !quickPlay || !canChoose;
    // The list follows the order of the addons, so a later one waits for those before it
    const listed = hasSettled ? sources : inOrder;

    // Nothing to show but the failure, which is not the same as nothing found
    const hasFailed = !sources.length && failedAddons.length > 0;

    return (
        <div className={cn("space-y-2", className)}>
            <div className="flex min-h-11 items-center justify-between gap-2 sm:min-h-9">
                <div className="flex items-center gap-2.5">
                    {nested ? (
                        <h3 className="text-base font-semibold sm:text-lg">Sources</h3>
                    ) : (
                        <SectionDivider label="Sources" />
                    )}
                    {isLoading && <Spinner className="size-3.5 text-muted-foreground" aria-label="Searching" />}
                </div>
                {hasAddons && canChoose && <QuickPlaySwitch />}
            </div>

            {showsList && listed.length ? (
                <SourceList
                    request={request}
                    sources={listed}
                    best={ranked.find(({ url }) => url)}
                    isLoading={isLoading}
                />
            ) : isLoading && (!quickPlay || !hasSettled || !groups.length) ? (
                <ViewSkeleton quickPlay={quickPlay} />
            ) : groups.length ? (
                <div className={SMART_CHIPS}>
                    {groups.map((files) => (
                        <SmartChip key={getResolutionLabel(files[0])} files={files} request={request} />
                    ))}
                </div>
            ) : (
                <div className="flex min-h-27 items-center justify-between gap-3 rounded-2xl bg-secondary p-4 text-sm text-muted-foreground">
                    {!hasAddons ? (
                        <>
                            <p>Addons find the files to play</p>
                            <Button
                                className="h-11 sm:h-9"
                                render={<Link href="/settings/addons" />}
                                nativeButton={false}>
                                Add an addon
                            </Button>
                        </>
                    ) : hasFailed ? (
                        <FailedAddons names={failedAddons} className="flex-1" />
                    ) : (
                        <p>Your addons have nothing to play yet</p>
                    )}
                </div>
            )}

            {!isLoading && !hasFailed && <FailedAddons names={failedAddons} />}
        </div>
    );
}

function FailedAddons({ names, className }: { names: string[]; className?: string }) {
    const queryClient = useQueryClient();
    if (!names.length) return null;

    const retry = () =>
        queryClient.refetchQueries({
            queryKey: ["addon"],
            type: "active",
            predicate: ({ state }) => state.status === "error",
        });

    return (
        <div role="status" className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)}>
            <WarningIcon className="size-4 shrink-0 text-destructive" aria-hidden />
            <p className="min-w-0 flex-1 wrap-anywhere">Could not reach {names.join(", ")}</p>
            <Button variant="outline" className="h-11 sm:h-9" onClick={retry}>
                Try again
            </Button>
        </div>
    );
}

function ViewSkeleton({ quickPlay }: { quickPlay: boolean }) {
    if (!quickPlay) return <SourceListSkeleton />;
    return (
        <div className={SMART_CHIPS}>
            {Array.from({ length: 3 }, (_, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: placeholders never move
                <Skeleton key={index} className={SMART_CHIP} />
            ))}
        </div>
    );
}

/** For a page still waiting for the title that its sources depend on */
export function SourcesSkeleton() {
    const quickPlay = useSettingsStore((s) => s.settings.quickPlay);
    return (
        <div className="space-y-2">
            <div className="flex min-h-11 items-center sm:min-h-9">
                <SectionDivider label="Sources" />
            </div>
            <ViewSkeleton quickPlay={quickPlay} />
        </div>
    );
}
