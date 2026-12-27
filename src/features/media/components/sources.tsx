"use client";

import { WarningIcon } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { SectionDivider } from "@/components/layout/section-divider";
import { SkeletonRepeat } from "@/components/skeletons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useAddonSources } from "@/features/addons/hooks/use-addons";
import type { StreamingRequest } from "@/features/media/stores/streaming";
import { getResolutionLabel, groupByResolution } from "@/features/media/utils/source-groups";
import { selectBestSource } from "@/features/media/utils/source-selector";
import { getQualityLimits } from "@/lib/media/quality";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings";
import { NothingToPlay } from "./nothing-to-play";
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
    const result = useAddonSources({ imdbId: request.imdbId, mediaType: request.type, tvParams: request.tvParams });
    const { data: sources, isLoading, failedAddons } = result;

    // Nothing to show but the failure, which is not the same as nothing found
    const hasFailed = !sources.length && failedAddons.length > 0;

    return (
        <div className={cn("space-y-2 sm:space-y-3", className)}>
            <div className="flex min-h-11 items-center justify-between gap-2 sm:min-h-9">
                <div className="flex items-center gap-2.5">
                    {nested ? (
                        <h3 className="text-base font-semibold sm:text-lg">Sources</h3>
                    ) : (
                        <SectionDivider label="Sources" />
                    )}
                    {isLoading && <Spinner className="size-3.5 text-muted-foreground" aria-label="Searching" />}
                </div>
                {(isLoading || sources.length > 0) && <QuickPlaySwitch />}
            </div>

            <SourcesBody request={request} result={result} hasFailed={hasFailed} />

            {!isLoading && !hasFailed && <FailedAddons names={failedAddons} />}
        </div>
    );
}

interface SourcesBodyProps {
    request: StreamingRequest;
    result: ReturnType<typeof useAddonSources>;
    hasFailed: boolean;
}

function SourcesBody({ request, result, hasFailed }: SourcesBodyProps) {
    const { data: sources, isLoading, failedAddons, hasAddons } = result;
    const limits = useSettingsStore((s) => getQualityLimits(s.settings));
    const quickPlay = useSettingsStore((s) => s.settings.quickPlay);

    if (!quickPlay && sources.length) {
        return <SourceList request={request} sources={sources} best={selectBestSource(sources, limits, request)} />;
    }

    const groups = groupByResolution(sources, limits, request);
    if (groups.length) {
        return (
            <div className={SMART_CHIPS}>
                {groups.map((files) => (
                    <SmartChip key={getResolutionLabel(files[0])} files={files} request={request} />
                ))}
            </div>
        );
    }
    if (isLoading) return <ViewSkeleton quickPlay={quickPlay} />;
    if (hasAddons && !hasFailed) {
        return (
            <NothingToPlay
                description={
                    sources.length
                        ? "Switch to the list above to see what your addons sent"
                        : "Your addons found no files for this title"
                }
            />
        );
    }

    return (
        <div className="flex min-h-27 items-center justify-between gap-3 rounded-2xl bg-secondary p-4 text-sm text-muted-foreground">
            {hasAddons ? (
                <FailedAddons names={failedAddons} className="flex-1" />
            ) : (
                <>
                    <p>Addons find the files to play</p>
                    <Button className="h-11 sm:h-9" render={<Link href="/settings/addons" />} nativeButton={false}>
                        Add an addon
                    </Button>
                </>
            )}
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
            <SkeletonRepeat count={3}>
                <Skeleton className={SMART_CHIP} />
            </SkeletonRepeat>
        </div>
    );
}

/** For a page still waiting for the title that its sources depend on */
export function SourcesSkeleton() {
    const quickPlay = useSettingsStore((s) => s.settings.quickPlay);
    return (
        <div className="space-y-2 sm:space-y-3">
            <div className="flex min-h-11 items-center sm:min-h-9">
                <SectionDivider label="Sources" />
            </div>
            <ViewSkeleton quickPlay={quickPlay} />
        </div>
    );
}
