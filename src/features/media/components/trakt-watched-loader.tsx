"use client";

import { useLoadTraktWatched } from "@/features/media/hooks/use-trakt-user";

/** Fetches once what every poster reads, so that none of them has to */
export function TraktWatchedLoader() {
    useLoadTraktWatched("movie");
    useLoadTraktWatched("show");
    return null;
}
