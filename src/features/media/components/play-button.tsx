"use client";

import { LightningIcon, PlayIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useAddonSources } from "@/features/addons/hooks/use-addons";
import { usePlaybackHistory } from "@/features/media/hooks/use-playback-history";
import { useTraktSeasonEpisodes } from "@/features/media/hooks/use-trakt";
import type { StreamingRequest } from "@/features/media/stores/streaming";
import { getResolutionLabel } from "@/features/media/utils/source-groups";
import { selectBestSource } from "@/features/media/utils/source-selector";
import { getSize } from "@/lib/addons/parser";
import { getQualityLimits } from "@/lib/media/quality";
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
        <Button
            size="lg"
            className="h-16 min-w-0 justify-start gap-4 max-sm:flex-1 max-[22rem]:gap-2 max-[22rem]:px-3 sm:w-80"
            {...props}>
            <PlayIcon className="size-7" aria-hidden />
            <span className="grid min-w-0 grid-cols-1 text-left leading-snug">
                <span className="truncate">{label}</span>
                <span className="flex h-[1lh] items-center gap-1.5 text-sm font-normal text-primary-foreground/80">
                    {detail}
                </span>
            </span>
        </Button>
    );
}

/** Names the file that Play would pick */
function FileDetail({ request }: { request: StreamingRequest }) {
    const { imdbId, type, tvParams } = request;
    const { data: sources, isLoading } = useAddonSources({ imdbId, mediaType: type, tvParams });
    const limits = useSettingsStore((s) => getQualityLimits(s.settings));
    const source = selectBestSource(sources, limits, request);
    const file =
        source &&
        [source.resolution && getResolutionLabel(source), getSize(source), source.quality].filter(Boolean).join(" ");

    let detail = file || "Best available file";
    if (isLoading) detail = "Finding the best file";
    else if (!source) detail = "No files found";

    return (
        <>
            {!isLoading && source?.isCached && (
                <LightningIcon className="size-3.5 text-green-500" role="img" aria-label="Cached" />
            )}
            <span className="truncate">{detail}</span>
        </>
    );
}

export function MoviePlayButton({ media, imdbId }: Omit<PlayButtonProps, "mediaId">) {
    const request = { imdbId, type: "movie", media, runtime: media.runtime } as const;

    return (
        <WatchButton request={request}>
            <PlayFace label="Watch now" detail={<FileDetail request={request} />} />
        </WatchButton>
    );
}

/** Starts the episode they were watching, or the first */
export function ShowPlayButton({ media, mediaId, imdbId }: PlayButtonProps) {
    const { data: history, isPending } = usePlaybackHistory();
    const last = history?.find((entry) => entry.imdbId === imdbId);
    const resumes = !!(last?.season && last.episode);
    const season = (resumes && last?.season) || 1;
    const episode = (resumes && last?.episode) || 1;
    const { data: episodes } = useTraktSeasonEpisodes(mediaId, season);
    const runtime = episodes?.find((e) => e.number === episode)?.runtime;
    const request = { imdbId, type: "show", media, tvParams: { season, episode }, runtime } as const;

    return (
        <WatchButton request={request}>
            <PlayFace
                disabled={isPending}
                label={`${resumes ? "Resume" : "Watch"} S${season} E${episode}`}
                detail={!isPending && <FileDetail request={request} />}
            />
        </WatchButton>
    );
}
