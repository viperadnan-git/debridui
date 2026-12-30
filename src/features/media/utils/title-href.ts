import type { Media } from "@/lib/trakt";

export function getTitleHref({ movie, show }: { movie?: Media; show?: Media }) {
    const ids = (movie ?? show)?.ids;
    const slug = ids?.slug || ids?.imdb;
    return slug ? `/${movie ? "movie" : "show"}s/${slug}` : "#";
}
