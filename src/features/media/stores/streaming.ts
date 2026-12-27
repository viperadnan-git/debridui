import { toast } from "sonner";
import { create } from "zustand";
import {
    getStreamCapableAddons,
    sourcesQueryOptions,
    userAddonsQueryOptions,
} from "@/features/addons/hooks/use-addons";
import { recordPlayback } from "@/features/media/actions/playback-history";
import { PLAYBACK_HISTORY_KEY } from "@/features/media/hooks/use-playback-history";
import { selectBestSource } from "@/features/media/utils/source-selector";
import { usePreviewStore } from "@/features/preview/stores/preview";
import { getSize } from "@/lib/addons/parser";
import type { AddonSource, TvSearchParams } from "@/lib/addons/types";
import { openInPlayer } from "@/lib/media/player";
import { getQualityLimits } from "@/lib/media/quality";
import { queryClient } from "@/lib/query-client";
import { MediaPlayer } from "@/lib/schemas";
import type { Media } from "@/lib/trakt";
import { useSettingsStore } from "@/stores/settings";
import { FileType } from "@/types";

export interface StreamingRequest {
    imdbId: string;
    type: "movie" | "show";
    media: Media;
    tvParams?: TvSearchParams;
    /** Minutes, to tell how good a file of some size can be */
    runtime?: number;
}

export const isRequestMatch = (
    active: StreamingRequest | null,
    request: Pick<StreamingRequest, "imdbId" | "type" | "tvParams">
) =>
    active?.imdbId === request.imdbId &&
    active.type === request.type &&
    active.tvParams?.season === request.tvParams?.season &&
    active.tvParams?.episode === request.tvParams?.episode;

interface StreamingState {
    activeRequest: StreamingRequest | null;
    selectedSource: AddonSource | null;

    play: (request: StreamingRequest) => Promise<void>;
    playSource: (source: AddonSource, request: StreamingRequest) => void;
    cancel: () => void;
}

// Module-level state for request cancellation and toast timing
let toastId: string | number | null = null;
let toastCreatedAt = 0;
let requestId = 0;

// Minimum time toast must be visible before dismissing (allows mount animation)
const MIN_TOAST_DURATION = 300;
const TOAST_POSITION = "bottom-center" as const;

function formatTitle(request: StreamingRequest): string {
    const baseTitle = request.media.title || "Untitled";

    if (request.type === "show" && request.tvParams) {
        const seasonStr = String(request.tvParams.season).padStart(2, "0");
        const episodeStr = String(request.tvParams.episode).padStart(2, "0");
        let title = `${baseTitle} S${seasonStr}E${episodeStr}`;

        if (request.tvParams.title) {
            title = `${title} - ${request.tvParams.title}`;
        }

        return title;
    }

    return baseTitle;
}

function dismissToast() {
    if (!toastId) return;

    const elapsed = Date.now() - toastCreatedAt;
    const id = toastId;
    toastId = null;

    if (elapsed < MIN_TOAST_DURATION) {
        setTimeout(() => toast.dismiss(id), MIN_TOAST_DURATION - elapsed);
    } else {
        toast.dismiss(id);
    }
}

interface ShowSourceToastParams {
    source: AddonSource;
    title: string;
    isCached: boolean;
    autoPlay: boolean;
    allowUncached: boolean;
    onPlay: () => void;
}

function showSourceToast({ source, title, isCached, autoPlay, allowUncached, onPlay }: ShowSourceToastParams) {
    if (autoPlay && (isCached || allowUncached)) {
        dismissToast();
        onPlay();
        return;
    }

    const meta = [source.resolution, source.quality, getSize(source)].filter(Boolean).join(" · ");
    const cacheStatus = isCached ? "Cached" : "Not cached";
    const description = `${meta} · ${cacheStatus}`.replace(/^ · /, "");

    if (isCached || allowUncached) {
        toast.success(title, {
            id: toastId ?? undefined,
            position: TOAST_POSITION,
            description,
            cancel: undefined, // left over from the loading toast
            action: { label: "Play", onClick: onPlay },
            duration: Infinity,
        });
    } else {
        toast.warning(title, {
            id: toastId ?? undefined,
            position: TOAST_POSITION,
            description,
            cancel: undefined, // left over from the loading toast
            action: { label: "Play anyway", onClick: onPlay },
            duration: Infinity,
        });
    }
}

export const useStreamingStore = create<StreamingState>()((set, get) => ({
    activeRequest: null,
    selectedSource: null,

    playSource: (source, request) => {
        if (!source.url) return;

        const { imdbId, type, media, tvParams } = request;
        recordPlayback({ imdbId, type, media, tvParams })
            .then(() => queryClient.invalidateQueries({ queryKey: PLAYBACK_HISTORY_KEY }))
            .catch((error) => console.error("Failed to record playback:", error));

        const mediaPlayer = useSettingsStore.getState().get("mediaPlayer");

        const title = formatTitle(request);

        // Build descriptive filename with source metadata
        const metaLabel = [source.resolution, source.quality, getSize(source)].filter(Boolean).join(" ");
        const fileName = metaLabel ? `${title} [${metaLabel}]` : title;

        if (mediaPlayer === MediaPlayer.BROWSER) {
            usePreviewStore.getState().openSinglePreview({
                url: source.url,
                title: fileName,
                fileType: FileType.VIDEO,
            });
        } else {
            openInPlayer({ url: source.url, fileName, player: mediaPlayer });
        }
    },

    play: async (request) => {
        const { imdbId, type, tvParams, media } = request;
        const title = formatTitle(request);

        // Cancel previous request: dismiss old toast and increment request ID
        dismissToast();
        const currentRequestId = ++requestId;

        set({ activeRequest: request, selectedSource: null });
        toastId = toast.loading("Finding best source…", {
            description: title,
            position: TOAST_POSITION,
            cancel: { label: "Cancel", onClick: () => get().cancel() },
        });
        toastCreatedAt = Date.now();

        try {
            const addons = await queryClient.ensureQueryData(userAddonsQueryOptions);
            // Filter to enabled addons, then to stream-capable via manifest check (cache-first)
            const enabled = addons.filter((a) => a.enabled);
            const enabledAddons = await getStreamCapableAddons(enabled, queryClient);
            if (currentRequestId !== requestId) return;

            if (enabledAddons.length === 0) {
                set({ activeRequest: null });
                toast.error("No addons enabled", {
                    id: toastId ?? undefined,
                    cancel: undefined, // left over from the loading toast
                    position: TOAST_POSITION,
                    description: "Configure addons with stream support in settings",
                });
                return;
            }

            const sourcePromises = enabledAddons.map(async (addon) => {
                const options = sourcesQueryOptions(addon, imdbId, type, tvParams);
                try {
                    return await queryClient.fetchQuery(options);
                } catch {
                    // An old list beats none while the addon is down
                    return queryClient.getQueryData<AddonSource[]>(options.queryKey) ?? [];
                }
            });

            const results = await Promise.all(sourcePromises);

            // Ignore results if a newer request was started
            if (currentRequestId !== requestId) return;

            const allSources = results.flat();

            const { settings } = useSettingsStore.getState();
            const source = selectBestSource(allSources, getQualityLimits(settings), request);

            if (!source) {
                set({ activeRequest: null });
                toast.error("No sources found", {
                    id: toastId ?? undefined,
                    cancel: undefined, // left over from the loading toast
                    position: TOAST_POSITION,
                    description: "Your addons have nothing to play yet",
                });
                return;
            }

            const { playSource } = get();
            set({ activeRequest: null, selectedSource: source });

            showSourceToast({
                source,
                title,
                isCached: !!source.isCached,
                autoPlay: settings.streaming.autoPlay,
                allowUncached: settings.streaming.allowUncached,
                onPlay: () => playSource(source, { imdbId, type, tvParams, media }),
            });
        } catch (error) {
            // Only show error if this is still the current request
            if (currentRequestId === requestId) {
                toast.error("Failed to fetch sources", {
                    id: toastId ?? undefined,
                    cancel: undefined, // left over from the loading toast
                    position: TOAST_POSITION,
                    description: error instanceof Error ? error.message : "Unknown error",
                });
                set({ activeRequest: null });
            }
        }
    },

    cancel: () => {
        requestId++; // Increment to ignore pending request results
        set({ selectedSource: null, activeRequest: null });
        dismissToast();
    },
}));
