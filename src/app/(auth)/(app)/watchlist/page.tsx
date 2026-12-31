"use client";

import { BookmarkSimpleIcon, WarningCircleIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { MediaGrid } from "@/features/media/components/media-grid";
import { useTraktAccount, useTraktWatchlist } from "@/features/media/hooks/use-trakt-user";
import { isTraktSignedOut } from "@/lib/trakt";

function WatchlistContent() {
    const account = useTraktAccount();
    const { data, error, isError, isFetching, refetch } = useTraktWatchlist();

    const needsReconnect = !data && isTraktSignedOut(error);

    if (needsReconnect || (account.isKnown && !account.isConnected)) {
        return (
            <EmptyState
                icon={<BookmarkSimpleIcon />}
                title={needsReconnect ? "Reconnect Trakt" : "Connect Trakt"}
                description="Your watchlist is kept on Trakt.">
                <Link href="/settings/connections" className={buttonVariants()}>
                    Open Connections
                </Link>
            </EmptyState>
        );
    }
    if ((isError || (account.error && !account.isKnown)) && !data) {
        return (
            <EmptyState
                icon={<WarningCircleIcon />}
                title="Your watchlist could not be loaded"
                description="Trakt did not answer. Check your connection, then try again.">
                <Button onClick={() => (isError ? refetch() : account.refetch())} disabled={isFetching}>
                    Try again
                </Button>
            </EmptyState>
        );
    }
    if (data?.length === 0) {
        return (
            <EmptyState
                icon={<BookmarkSimpleIcon />}
                title="Nothing on your watchlist yet"
                description="Open a film or series and choose Watchlist to keep it here.">
                <Link href="/search" className={buttonVariants()}>
                    Find something to watch
                </Link>
            </EmptyState>
        );
    }
    return <MediaGrid items={data} keepWatched />;
}

export default function WatchlistPage() {
    return (
        <div className="space-y-4 pb-16 md:space-y-6 lg:px-6">
            <PageHeader title="Your watchlist" />
            <WatchlistContent />
        </div>
    );
}
