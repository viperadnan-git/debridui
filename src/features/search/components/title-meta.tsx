import { FilmSlateIcon, TelevisionSimpleIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Rating } from "@/features/media/components/rating";
import type { Media } from "@/lib/trakt";
import { cn, formatRuntime } from "@/lib/utils";

/** Facts on one line, divided by dots as in the file rows */
export function Facts({ children }: { children: ReactNode }) {
    return (
        <div className="overflow-x-clip">
            {/* Pulled left by one divider, so the first of every line is cut off */}
            <p className="-ml-4 flex flex-wrap items-center gap-y-1.5 text-xs leading-none font-medium text-foreground tabular-nums *:relative *:pl-4 *:before:absolute *:before:left-0 *:before:w-4 *:before:text-center *:before:font-normal *:before:text-muted-foreground/60 *:before:content-['·'_/_''] sm:text-sm sm:leading-none">
                {children}
            </p>
        </div>
    );
}

export function TitleMeta({ media, type }: { media: Media & { runtime?: number }; type: "movie" | "show" }) {
    const TypeIcon = type === "movie" ? FilmSlateIcon : TelevisionSimpleIcon;
    const genres = media.genres?.slice(0, 2).join(", ").replaceAll("-", " ");

    return (
        <Facts>
            <span>
                <TypeIcon
                    className={cn(
                        "size-4",
                        type === "movie" ? "text-blue-700 dark:text-blue-400" : "text-violet-700 dark:text-violet-400"
                    )}
                    role="img"
                    aria-label={type === "movie" ? "Film" : "Series"}
                />
            </span>
            {media.year && <span>{media.year}</span>}
            <Rating imdb={media.imdbRating} fallback={media.rating} />
            {!!media.runtime && <span>{formatRuntime(media.runtime)}</span>}
            {genres && <span className="font-normal text-foreground/70 capitalize">{genres}</span>}
        </Facts>
    );
}
