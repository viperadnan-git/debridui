"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { forgetTraktUser, useLoadTraktWatched, useTraktAccount } from "@/features/media/hooks/use-trakt-user";

/** Fetches once what every poster reads, so that none of them has to */
export function TraktWatchedLoader() {
    const queryClient = useQueryClient();
    const { isKnown, isConnected } = useTraktAccount();
    useLoadTraktWatched("movie");
    useLoadTraktWatched("show");

    // They may have disconnected on another device
    useEffect(() => {
        if (isKnown && !isConnected) forgetTraktUser(queryClient);
    }, [isKnown, isConnected, queryClient]);

    return null;
}
