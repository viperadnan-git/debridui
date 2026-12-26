"use client";

import { Suspense } from "react";
import { useTraktMedia, useTraktRelated } from "@/features/media/hooks/use-trakt";
import type { TraktIdType, TraktMedia } from "@/lib/trakt";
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
    idType?: TraktIdType;
}

// Shared detail page body for all media routes (/movies, /shows, /title).
export function MediaDetailView({ id, type, idType }: MediaDetailViewProps) {
    const { media, type: resolvedType, error } = useTraktMedia({ id, type, idType });

    if (error) {
        return (
            <div className="flex min-h-[50vh] flex-col items-center justify-center gap-2 text-center">
                <p className="text-xl font-medium">This title could not be loaded</p>
                <p className="text-sm text-muted-foreground">{error.message}</p>
            </div>
        );
    }

    // Type still resolving (external-id lookup): no layout to anchor yet.
    if (!resolvedType) return <MediaHeaderSkeleton />;

    return (
        <Suspense fallback={<MediaHeaderSkeleton type={resolvedType} />}>
            <MediaDetails media={media} mediaId={id} type={resolvedType} />
        </Suspense>
    );
}

interface MediaDetailsProps {
    media?: TraktMedia;
    mediaId: string;
    type: "movie" | "show";
}

function MediaDetails({ media, mediaId, type }: MediaDetailsProps) {
    const traktType = type === "movie" ? "movies" : "shows";
    const { data: related, isLoading: relatedLoading } = useTraktRelated(mediaId, traktType);

    return (
        <div className="space-y-10 sm:space-y-12">
            {media ? <MediaHeader media={media} mediaId={mediaId} type={type} /> : <MediaHeaderSkeleton type={type} />}

            <div className="mx-auto w-full max-w-7xl space-y-10 sm:space-y-12 lg:px-4">
                {type === "show" && <ShowEpisodes media={media} mediaId={mediaId} />}
                {type === "movie" && !media && <SourcesSkeleton />}
                {type === "movie" && media?.ids?.imdb && (
                    <section id="sources" className="scroll-mt-16">
                        <Sources title="Sources" request={{ imdbId: media.ids.imdb, type: "movie", media }} />
                    </section>
                )}
                <MediaVideos mediaId={mediaId} type={traktType} />
                <PeopleSection mediaId={mediaId} type={traktType} />
                <MediaSection
                    title="More like this"
                    items={related?.map((item) => ({ [type]: item }))}
                    isLoading={relatedLoading}
                />
                {media && <MediaAbout media={media} mediaId={mediaId} type={type} />}
                <MediaFooter className="pb-6" />
            </div>
        </div>
    );
}
