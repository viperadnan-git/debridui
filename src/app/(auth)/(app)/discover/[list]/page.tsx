"use client";

import { notFound, useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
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
    const router = useRouter();
    const { title, caption } = getTraktList(list);
    const { data, isError, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } = useTraktListPages(list);

    return (
        <div className="space-y-3 pb-12 md:space-y-4 lg:px-6">
            <PageHeader back={{ onClick: () => router.back() }} title={title} />
            {(data || !isError) && <MediaGrid items={data} caption={caption} hideRating={!!caption} />}
            {isError ? (
                <div className="flex flex-col items-center gap-3 py-12 text-sm text-muted-foreground">
                    Couldn't load this list.
                    <Button variant="secondary" size="sm" onClick={() => (data ? fetchNextPage() : refetch())}>
                        Try again
                    </Button>
                </div>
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
