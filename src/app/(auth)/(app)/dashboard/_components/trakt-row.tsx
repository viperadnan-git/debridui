import { MediaSection } from "@/features/media/components/media-section";
import { useTraktList } from "@/features/media/hooks/use-trakt";
import { getReleaseDate, getTraktList, releaseDate, type TraktListId } from "@/features/media/utils/lists";
import { useInView } from "@/hooks/use-in-view";
import type { TraktMediaItem } from "@/lib/trakt";
import { CatalogRow } from "./catalog-row";
import { TopTen } from "./top-ten";

const soonestFirst = (items?: TraktMediaItem[]) =>
    items?.toSorted((a, b) => (getReleaseDate(a) ?? "9999").localeCompare(getReleaseDate(b) ?? "9999"));

interface TraktRowProps {
    list: TraktListId;
    title: string;
    ranked?: boolean;
}

export function TraktRow({ list, title, ranked }: TraktRowProps) {
    const { ref, inView } = useInView<HTMLDivElement>();
    const { data, error } = useTraktList(list, inView);
    const { caption } = getTraktList(list);
    const upcoming = caption === releaseDate;
    // Also while off screen: the placeholder's height keeps later rows from loading early
    const row = { title, href: `/discover/${list}`, isLoading: !data && !error, error };

    return (
        <CatalogRow id={list} ref={ref}>
            {ranked ? (
                <TopTen items={data} {...row} />
            ) : (
                <MediaSection
                    items={upcoming ? soonestFirst(data) : data}
                    caption={caption}
                    hideRating={upcoming}
                    keepWatched
                    {...row}
                />
            )}
        </CatalogRow>
    );
}
