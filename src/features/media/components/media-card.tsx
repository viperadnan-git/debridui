"use client";

import Image from "next/image";
import Link from "next/link";
import { memo, useState } from "react";
import { ArtPlaceholder } from "@/components/art-placeholder";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { getTitleHref } from "@/features/media/utils/title-href";
import { getPosterUrl } from "@/lib/media/images";
import type { Media } from "@/lib/trakt";
import { cn } from "@/lib/utils";
import { Rating } from "./rating";

interface MediaCardProps {
    media: Media;
    type: "movie" | "show";
    hideRating?: boolean;
    className?: string;
    onClick?: () => void;
}

export const MediaCard = memo(function MediaCard({ media, type, hideRating, className, onClick }: MediaCardProps) {
    const [imgError, setImgError] = useState(false);
    const posterUrl = getPosterUrl(media.images);

    return (
        <Link
            href={getTitleHref({ [type]: media })}
            onClick={onClick}
            className="group block rounded-lg outline-none focus-ring">
            <AspectRatio
                ratio={2 / 3}
                className={cn(
                    "overflow-hidden rounded-lg bg-muted/30 transition-transform duration-300 ease-out hover:scale-hover active:scale-[0.97] [content-visibility:auto]",
                    className
                )}>
                {posterUrl && !imgError ? (
                    <Image
                        src={posterUrl}
                        // The title below already names the link
                        alt=""
                        fill
                        sizes="(max-width: 640px) 120px, (max-width: 768px) 150px, 180px"
                        className="object-cover transition-opacity duration-300"
                        loading="lazy"
                        unoptimized
                        onError={() => setImgError(true)}
                    />
                ) : (
                    <ArtPlaceholder text={media.title} />
                )}

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300" />

                {/* Content on hover */}
                <div className="absolute inset-x-0 bottom-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-focus-visible:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-[opacity,translate] duration-300">
                    <h3 className="font-medium text-sm text-white leading-tight line-clamp-2 mb-1.5">{media.title}</h3>

                    <p className="flex items-center gap-2 text-xs text-white/70 tabular-nums">
                        {media.year}
                        {!hideRating && (
                            <Rating
                                imdb={media.imdbRating}
                                fallback={media.rating}
                                className="font-medium text-white"
                            />
                        )}
                    </p>
                </div>
            </AspectRatio>
        </Link>
    );
});
