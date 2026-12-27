import type { MediaItem, TraktMediaItem } from "@/lib/trakt";

/** Follows a title when its list changes order. Addons may send one without ids */
export const mediaKey = ({ movie, show }: MediaItem) => {
    const media = movie ?? show;
    return `${movie ? "movie" : "show"}-${media?.ids?.imdb || media?.ids?.slug || `${media?.title}-${media?.year}`}`;
};

/** By Trakt id, for what Trakt sends. A film and a series can share one */
export const titleKey = ({ movie, show }: Pick<TraktMediaItem, "movie" | "show">) =>
    movie ? `movie-${movie.ids?.trakt}` : `show-${show?.ids?.trakt}`;
