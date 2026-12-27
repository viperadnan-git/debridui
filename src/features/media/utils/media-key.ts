import type { MediaItem } from "@/lib/trakt";

/** Follows a title when its list changes order. Addons may send one without ids */
export const mediaKey = ({ movie, show }: MediaItem) => {
    const media = movie ?? show;
    return `${movie ? "movie" : "show"}-${media?.ids?.imdb || media?.ids?.slug || `${media?.title}-${media?.year}`}`;
};
