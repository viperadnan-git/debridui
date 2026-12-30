"use client";

import { Suspense } from "react";
import { useTraktMedia, useTraktRelated } from "@/features/media/hooks/use-trakt";
import type { TraktMedia } from "@/lib/trakt";
import { LoadError } from "./load-error";
import { MediaAbout } from "./media-about";
import { MediaFooter } from "./media-footer";
import { MediaHeader, MediaHeaderSkeleton } from "./media-header";
import { MediaSection } from "./media-section";
import { MediaVideos } from "./media-videos";
import { PeopleSection } from "./people-section";
import { ShowEpisodes } from "./show-episodes";
import { Sources, SourcesSkeleton } from "./sources";

interface MediaDetailViewProps {
    id: string;
    type?: "movie" | "show";
}

export function MediaDetailView({ id, type }: MediaDetailViewProps) {
    const { media, type: resolvedType, error, refetch } = useTraktMedia({ id, type });

    return (
        <>
            <title>{`${media?.title ?? (resolvedType === "show" ? "TV Show" : "Movie")} | DebridUI`}</title>
            {error && !media ? (
                <LoadError subject="title" error={error} onRetry={refetch} />
            ) : resolvedType ? (
                <Suspense fallback={<MediaHeaderSkeleton type={resolvedType} />}>
                    <MediaDetails media={media} mediaId={id} type={resolvedType} />
                </Suspense>
            ) : (
                // Type still resolving (external-id lookup): no layout to anchor yet.
                <MediaHeaderSkeleton />
            )}
        </>
    );
}

interface MediaDetailsProps {
    media?: TraktMedia;
    mediaId: string;
    type: "movie" | "show";
}

function MediaDetails({ media, mediaId, type }: MediaDetailsProps) {
    const { data: related, isLoading: relatedLoading } = useTraktRelated(mediaId, type);

    return (
        <div className="space-y-10 sm:space-y-12">
            {media ? <MediaHeader media={media} mediaId={mediaId} type={type} /> : <MediaHeaderSkeleton type={type} />}

            <div className="mx-auto w-full max-w-7xl space-y-10 sm:space-y-12 lg:px-6">
                {type === "show" && <ShowEpisodes media={media} mediaId={mediaId} />}
                {type === "movie" && !media && <SourcesSkeleton />}
                {type === "movie" && media?.ids?.imdb && (
                    <section id="sources">
                        <Sources request={{ imdbId: media.ids.imdb, type: "movie", media, runtime: media.runtime }} />
                    </section>
                )}
                <MediaVideos mediaId={mediaId} type={type} />
                <PeopleSection mediaId={mediaId} type={type} />
                <MediaSection
                    title="More like this"
                    items={related?.map((item) => ({ [type]: item }))}
                    isLoading={relatedLoading}
                />
                {media && <MediaAbout media={media} mediaId={mediaId} type={type} />}
                <MediaFooter />
            </div>
        </div>
    );
}
