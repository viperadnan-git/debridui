import { MediaSection } from "@/features/media/components/media-section";
import { useTraktAccount, useTraktRecommendations, useTraktWatchlist } from "@/features/media/hooks/use-trakt-user";
import { useInView } from "@/hooks/use-in-view";
import type { MediaType } from "@/lib/trakt";
import { CatalogRow } from "./catalog-row";

export function WatchlistRow() {
    const { ref, inView } = useInView<HTMLDivElement>();
    const { isConnected } = useTraktAccount();
    const { data, error } = useTraktWatchlist(inView);

    return (
        <CatalogRow id="watchlist" ref={ref}>
            {isConnected && (
                <MediaSection
                    title="Your watchlist"
                    href="/watchlist"
                    keepWatched
                    items={data?.slice(0, 20)}
                    isLoading={!data && !error}
                    error={error}
                />
            )}
        </CatalogRow>
    );
}

export function RecommendedRow({ type, title }: { type: MediaType; title: string }) {
    const { ref, inView } = useInView<HTMLDivElement>();
    const { isConnected } = useTraktAccount();
    const { data, error } = useTraktRecommendations(type, inView);

    return (
        <CatalogRow id={`recommended-${type}`} ref={ref}>
            {isConnected && <MediaSection title={title} items={data} isLoading={!data && !error} error={error} />}
        </CatalogRow>
    );
}
