import { CaretUpDownIcon, LightningIcon, PlayIcon } from "@phosphor-icons/react";
import { useState } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type StreamingRequest, useStreamingStore } from "@/features/media/stores/streaming";
import { getResolutionLabel } from "@/features/media/utils/source-groups";
import { getFormats, isFullDisc } from "@/lib/addons/parser";
import type { AddonSource } from "@/lib/addons/types";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

/** Three fill a phone. More of them scroll sideways there, so the next one shows at the edge */
export const SOURCE_CHIPS = "-mx-4 flex gap-2 overflow-x-auto px-4 scrollbar-none sm:gap-3 pointer-fine:flex-wrap";
export const SOURCE_CHIP = "h-27 min-w-26 flex-1 rounded-2xl max-[22rem]:min-w-22.5 sm:min-w-28 sm:max-w-48";
const SLOT = "m-1 flex h-9 items-center gap-1 rounded-xl px-2 text-xs font-medium sm:px-3 sm:text-sm";

interface SourceChipProps {
    /** All of one resolution, best first */
    files: AddonSource[];
    request: StreamingRequest;
}

/** The top plays a file; the slot below names that file and swaps it for another of the same resolution */
export function SourceChip({ files, request }: SourceChipProps) {
    const [chosenUrl, setChosenUrl] = useState<string>();
    const file = files.find(({ url }) => url === chosenUrl) ?? files[0];
    const resolution = getResolutionLabel(file);
    // A remux is always from a Blu-ray, and the slot is narrow
    const release = <span className="min-w-0 flex-1 truncate">{file.quality?.replace("BluRay ", "") ?? "Other"}</span>;

    const play = (source: AddonSource) => useStreamingStore.getState().playSource(source, request);

    return (
        <div className={cn(SOURCE_CHIP, "flex flex-col overflow-hidden bg-secondary")}>
            <button
                type="button"
                onClick={() => play(file)}
                className="group/play flex min-h-0 flex-1 flex-col justify-between rounded-t-2xl px-3 pt-3 pb-1 text-left transition-colors focus-ring focus-visible:-outline-offset-2 active:bg-foreground/8 pointer-fine:hover:bg-foreground/5 max-[22rem]:px-2.5 sm:px-4">
                <span className="flex items-center justify-between">
                    <span className="font-heading text-xl leading-none font-semibold tabular-nums max-[22rem]:text-lg max-[22rem]:leading-none">
                        <span className="sr-only">Play </span>
                        {resolution}
                    </span>
                    <PlayIcon
                        className="size-4 text-muted-foreground transition-colors pointer-fine:group-hover/play:text-foreground"
                        aria-hidden
                    />
                </span>
                <span className="flex h-[1lh] items-center gap-1 text-xs text-muted-foreground tabular-nums sm:text-sm">
                    {file.isCached && (
                        <LightningIcon
                            className="size-[1em] text-green-800 dark:text-green-500"
                            role="img"
                            aria-label="Cached"
                        />
                    )}
                    {file.size}
                </span>
            </button>

            {files.length === 1 ? (
                <p className={cn(SLOT, "text-muted-foreground")}>{release}</p>
            ) : (
                <DropdownMenu>
                    <DropdownMenuTrigger
                        className={cn(
                            SLOT,
                            // The touch area reaches the edges of the chip
                            "relative bg-background text-left transition-colors before:absolute before:-inset-1 focus-ring focus-visible:-outline-offset-2 data-popup-open:bg-foreground/10 dark:bg-foreground/8 dark:data-popup-open:bg-foreground/16 dark:pointer-fine:hover:bg-foreground/12"
                        )}>
                        {release}
                        <span className="sr-only">, choose another {resolution} file</span>
                        <CaretUpDownIcon
                            weight="bold"
                            className="size-3.5 shrink-0 text-muted-foreground"
                            aria-hidden
                        />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        alignOffset={-4}
                        sideOffset={8}
                        className="max-h-[min(24rem,var(--available-height))] w-76">
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>Play another {resolution} file</DropdownMenuLabel>
                            <DropdownMenuRadioGroup value={file.url}>
                                {files.map((source) => (
                                    <DropdownMenuRadioItem
                                        key={source.url}
                                        value={source.url}
                                        closeOnClick
                                        className="min-h-13"
                                        onClick={() => {
                                            haptic("tick");
                                            setChosenUrl(source.url);
                                            play(source);
                                        }}>
                                        <span className="min-w-0 flex-1 space-y-0.5">
                                            <span className="flex justify-between gap-3">
                                                {source.quality ?? "Other"}
                                                <span className="tabular-nums">{source.size}</span>
                                            </span>
                                            <span className="flex flex-wrap gap-x-2 text-xs font-normal text-muted-foreground empty:hidden">
                                                {source.isCached && (
                                                    <span className="inline-flex items-center gap-1 text-green-800 dark:text-green-500">
                                                        <LightningIcon className="size-3" aria-hidden />
                                                        Cached
                                                    </span>
                                                )}
                                                {isFullDisc(source) && <span>Full disc, may not play</span>}
                                                {getFormats(source).map((format) => (
                                                    <span key={format}>{format}</span>
                                                ))}
                                            </span>
                                        </span>
                                    </DropdownMenuRadioItem>
                                ))}
                            </DropdownMenuRadioGroup>
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </div>
    );
}
