"use client";

import { WarningCircleIcon } from "@phosphor-icons/react";
import { notFound, useParams } from "next/navigation";
import { useEffect } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { MediaGrid } from "@/features/media/components/media-grid";
import { useTraktListPages } from "@/features/media/hooks/use-trakt";
import { getTraktList, isTraktListId, type TraktListId } from "@/features/media/utils/lists";
import { useInView } from "@/hooks/use-in-view";

export default function DiscoverListPage() {
    const { list } = useParams<{ list: string }>();
    if (!isTraktListId(list)) notFound();
    return <TraktListPage key={list} list={list} />;
}

function TraktListPage({ list }: { list: TraktListId }) {
    const { title, caption } = getTraktList(list);
    const { data, isError, isFetching, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } =
        useTraktListPages(list);

    return (
        <div className="space-y-4 pb-16 md:space-y-6 lg:px-6">
            <title>{`${title} | DebridUI`}</title>
            <PageHeader title={title} />
            {(data || !isError) && <MediaGrid items={data} caption={caption} hideRating={!!caption} keepWatched />}
            {isError ? (
                <EmptyState
                    icon={<WarningCircleIcon />}
                    title={data ? "More titles could not be loaded" : "This list could not be loaded"}
                    description="Trakt did not answer. Check your connection, then try again.">
                    <Button onClick={() => (data ? fetchNextPage() : refetch())} disabled={isFetching}>
                        Try again
                    </Button>
                </EmptyState>
            ) : (
                <div className="flex h-9 items-center justify-center">
                    {isFetchingNextPage ? (
                        <Spinner />
                    ) : (
                        hasNextPage && <LoadMore key={data?.length} onReach={fetchNextPage} />
                    )}
                </div>
            )}
        </div>
    );
}

/** Asks for the next page once, a screen before it is reached */
function LoadMore({ onReach }: { onReach: () => void }) {
    const { ref, inView } = useInView<HTMLDivElement>();
    useEffect(() => {
        if (inView) onReach();
    }, [inView, onReach]);
    return <div ref={ref} className="size-px" />;
}
