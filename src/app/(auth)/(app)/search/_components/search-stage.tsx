"use client";

import { type ReactNode, useState } from "react";
import { PAGE_COLUMN } from "@/components/layout/page-column";
import { getBackdropUrl, getPosterUrl } from "@/lib/media/images";
import type { MediaImages } from "@/lib/trakt";
import { cn } from "@/lib/utils";

/**
 * The top of the page: artwork that runs behind the app header and the search field.
 * Always dark, as title logos are mostly white artwork.
 */
export function SearchStage({ images, children }: { images?: MediaImages; children: ReactNode }) {
    // Not the portrait poster, even on phones: its printed title would sit behind the logo
    const image = getBackdropUrl(images) ?? getPosterUrl(images);

    return (
        <div className="dark relative -mx-4 -mt-[calc(var(--page-top)+var(--header-h)+var(--field-h))] bg-background px-4 pt-[calc(var(--page-top)+var(--header-h)+var(--field-h))] pb-1 text-foreground">
            {image && <StageArt key={image} image={image} />}
            <div className={cn("relative", PAGE_COLUMN)}>{children}</div>
        </div>
    );
}

function StageArt({ image }: { image: string }) {
    const [loaded, setLoaded] = useState(false);
    const [failed, setFailed] = useState(false);
    if (failed) return null;

    return (
        <div className="absolute inset-0 overflow-hidden">
            {/* One height whatever the stage holds, so the crop never changes */}
            <div className="absolute inset-x-0 top-0 h-112">
                <img
                    src={image}
                    alt=""
                    className={cn(
                        "size-full object-cover object-[50%_20%] transition-opacity duration-700",
                        loaded ? "opacity-40" : "opacity-0"
                    )}
                    decoding="async"
                    fetchPriority="low"
                    onLoad={() => setLoaded(true)}
                    onError={() => setFailed(true)}
                />
                <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 via-45% to-background/20" />
                <div className="absolute inset-0 bg-linear-to-r from-background/80 via-background/30 via-45% to-transparent to-70% portrait:hidden" />
                {/* Keeps the app header readable over a bright sky */}
                <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-background/75 to-transparent" />
            </div>
            <div className="absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-background to-transparent" />
        </div>
    );
}
