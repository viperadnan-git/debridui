import { FilmSlateIcon, TelevisionSimpleIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Rating } from "@/features/media/components/rating";
import type { Media } from "@/lib/trakt";
import { formatRuntime } from "@/lib/utils";

/** Facts on one line, divided as in the Home hero */
export function Facts({ children }: { children: ReactNode }) {
    return (
        <div className="overflow-x-clip">
            {/* Pulled left by one divider, so the first of every line is cut off */}
            <p className="-ml-[calc(0.625rem+1px)] flex flex-wrap items-center gap-y-1.5 text-xs leading-none font-medium text-foreground tabular-nums *:border-l *:border-foreground/30 *:px-2.5 sm:text-sm sm:leading-none">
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
            <span className="flex items-center gap-1.5">
                <TypeIcon className="size-4 text-brand-text" aria-hidden />
                {type === "movie" ? "Film" : "Series"}
            </span>
            {media.year && <span>{media.year}</span>}
            <Rating imdb={media.imdbRating} fallback={media.rating} />
            {!!media.runtime && <span>{formatRuntime(media.runtime)}</span>}
            {genres && <span className="font-normal text-foreground/70 capitalize">{genres}</span>}
        </Facts>
    );
}
