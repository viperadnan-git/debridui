"use client";

import { useState } from "react";
import { resolveImageUrl } from "@/lib/media/images";
import type { TraktMedia } from "@/lib/trakt";

/** Title logo artwork, or the title as text when there is none */
export function MediaTitle({ media, as: Heading = "h2" }: { media: TraktMedia; as?: "h1" | "h2" }) {
    const [failed, setFailed] = useState(false);
    const logo = media.images?.logo?.[0];

    return (
        <Heading className="text-2xl sm:text-4xl lg:text-5xl font-bold leading-tight text-balance line-clamp-3">
            {logo && !failed ? (
                <img
                    src={resolveImageUrl(logo)}
                    alt={media.title}
                    className="block h-16 sm:h-24 lg:h-32 w-auto max-w-full landscape:max-w-[75%] object-contain object-left-bottom"
                    decoding="async"
                    onError={() => setFailed(true)}
                />
            ) : (
                media.title
            )}
        </Heading>
    );
}
