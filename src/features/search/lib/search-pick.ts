import type { SearchHistory } from "@/lib/db/schema";
import { getPosterUrl } from "@/lib/media/images";
import type { Media, TraktSearchResult } from "@/lib/trakt";

/** Tells results apart: a film and a series can share an id */
export const titleKey = ({ movie, show }: TraktSearchResult) =>
    movie ? `movie-${movie.ids?.trakt}` : `show-${show?.ids?.trakt}`;

export function getTitleHref({ movie, show }: TraktSearchResult) {
    const ids = (movie ?? show)?.ids;
    return `/${movie ? "movie" : "show"}s/${ids?.slug || ids?.imdb}`;
}

/** Opens Files at one file */
export const getFileHref = (id: string) => `/files?q=${encodeURIComponent(`id:${id}`)}`;

/** What the search history keeps of an opened title */
export function toSearchPick(result: TraktSearchResult) {
    const media = result.movie ?? result.show;
    if (!media?.ids?.trakt) return null;

    return {
        provider: "trakt" as const,
        providerId: String(media.ids.trakt),
        title: media.title,
        metadata: {
            kind: "trakt" as const,
            type: result.movie ? ("movie" as const) : ("show" as const),
            slug: media.ids.slug,
            imdbId: media.ids.imdb,
            year: media.year,
            rating: media.rating,
            subtitle: media.overview ?? undefined,
            posterUrl: getPosterUrl(media.images) ?? undefined,
        },
    };
}

/** An entry as `MediaCard` takes it */
export function toHistoryMedia(entry: SearchHistory): Media {
    const { slug, imdbId, year, rating, subtitle } = entry.metadata;
    const poster = getHistoryPoster(entry);
    return {
        title: entry.title,
        year,
        rating,
        overview: subtitle,
        ids: { slug: slug ?? imdbId ?? entry.providerId, imdb: imdbId },
        images: poster ? { poster: [poster] } : undefined,
    };
}

/** The route lives here, not in the stored entry, so it can change without a backfill */
export function getHistoryHref({ metadata, providerId }: SearchHistory) {
    return `/${metadata.type}s/${metadata.slug ?? metadata.imdbId ?? providerId}`;
}

export function getHistoryPoster({ metadata }: SearchHistory) {
    // Older entries stored an outside placeholder image
    return metadata.posterUrl?.startsWith("https://placehold.co/") ? undefined : metadata.posterUrl;
}
