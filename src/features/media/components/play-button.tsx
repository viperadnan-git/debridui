"use client";

import { LightningIcon, PlayIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useAddonSources } from "@/features/addons/hooks/use-addons";
import { usePlaybackHistory } from "@/features/media/hooks/use-playback-history";
import { useTraktShowEpisodes } from "@/features/media/hooks/use-trakt";
import { selectBestSource } from "@/features/media/utils/source-selector";
import type { TraktMedia } from "@/lib/trakt";
import { useSettingsStore } from "@/stores/settings";
import { WatchButton } from "./watch-button";

interface PlayButtonProps {
    media: TraktMedia;
    mediaId: string;
    imdbId: string;
}

/** Fixed width: the second line arrives late and must not push its neighbours */
function PlayFace({ label, detail, ...props }: { label: string; detail: ReactNode; disabled?: boolean }) {
    return (
        <Button size="lg" className="h-16 min-w-0 justify-start gap-4 max-md:flex-1 md:w-80" {...props}>
            <PlayIcon className="size-7" aria-hidden />
            <span className="grid min-w-0 text-left leading-snug">
                <span>{label}</span>
                <span className="flex h-[1lh] items-center gap-1.5 text-sm font-normal text-primary-foreground/80">
                    {detail}
                </span>
            </span>
        </Button>
    );
}

/** Names the file that Play would pick */
export function MoviePlayButton({ media, imdbId }: Omit<PlayButtonProps, "mediaId">) {
    const { data: sources, isLoading } = useAddonSources({ imdbId, mediaType: "movie" });
    const streaming = useSettingsStore((s) => s.settings.streaming);
    const request = { imdbId, type: "movie", media, runtime: media.runtime } as const;
    const source = selectBestSource(sources, streaming, request);
    const file = source && [source.resolution, source.quality, source.size].filter(Boolean).join(" ");

    let detail = file || "Best available file";
    if (isLoading) detail = "Finding the best file";
    else if (!source) detail = "No files found";

    return (
        <WatchButton request={request}>
            <PlayFace
                label="Watch now"
                detail={
                    <>
                        {!isLoading && source?.isCached && (
                            <LightningIcon className="size-3.5 text-green-500" role="img" aria-label="Cached" />
                        )}
                        <span className="truncate">{detail}</span>
                    </>
                }
            />
        </WatchButton>
    );
}

/** Names the episode that Play would start */
export function ShowPlayButton({ media, mediaId, imdbId }: PlayButtonProps) {
    const { data: history, isPending } = usePlaybackHistory();
    const last = history?.find((entry) => entry.imdbId === imdbId);
    const resumes = !!(last?.season && last.episode);
    const season = (resumes && last?.season) || 1;
    const episode = (resumes && last?.episode) || 1;
    const { data: episodes } = useTraktShowEpisodes(mediaId, season);
    const details = episodes?.find((e) => e.number === episode);

    return (
        <WatchButton
            request={{ imdbId, type: "show", media, tvParams: { season, episode }, runtime: details?.runtime }}>
            <PlayFace
                disabled={isPending}
                label={`${resumes ? "Resume" : "Watch"} S${season} E${episode}`}
                detail={!isPending && <span className="truncate">{details?.title}</span>}
            />
        </WatchButton>
    );
}
