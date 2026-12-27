import { ArrowSquareOutIcon, LightningIcon } from "@phosphor-icons/react";
import { type ReactNode, useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { type StreamingRequest, useStreamingStore } from "@/features/media/stores/streaming";
import { byResolution, fileKey, getResolutionLabel, isFile, listSources } from "@/features/media/utils/source-groups";
import { getFormats, isFullDisc } from "@/lib/addons/parser";
import type { AddonSource } from "@/lib/addons/types";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { AddSourceButton } from "./add-source-button";
import { PillPicker, PillPickerSkeleton } from "./pill-picker";

const ALL = "All";
const ALL_ADDONS = "all";
/** Shows most lists whole. Only very long ones are cut, as the rest of the page is below */
const FIRST_ROWS = 40;

const ROW = "relative border-t border-border/60";
/** The name, then the rest under it, or beside it where there is room */
const ROW_TEXT = "grid grid-cols-1 gap-x-8 gap-y-1.5 lg:grid-cols-[2fr_3fr]";

interface SourceListProps {
    request: StreamingRequest;
    sources: AddonSource[];
    /** The one Play picks */
    best?: AddonSource;
    isLoading: boolean;
}

/** Everything the addons sent, in their order and their words */
export function SourceList({ request, sources, best, isLoading }: SourceListProps) {
    const [selected, setSelected] = useState(ALL);
    const [addonId, setAddonId] = useState(ALL_ADDONS);
    const [showsAll, setShowsAll] = useState(false);

    const addons = new Map(sources.map((source) => [source.addonId, source.addonName]));
    const addonItems = [
        { value: ALL_ADDONS, label: "All addons" },
        ...Array.from(addons, ([value, label]) => ({ value, label })),
    ];
    const fromAddon = addonId === ALL_ADDONS ? sources : sources.filter((source) => source.addonId === addonId);

    const files = listSources(fromAddon);
    const resolutions = [...new Set(files.toSorted(byResolution).map(getResolutionLabel))];
    const resolution = resolutions.includes(selected) ? selected : ALL;
    const inResolution = (name: string) =>
        name === ALL ? files : files.filter((source) => getResolutionLabel(source) === name);

    const rows = inResolution(resolution);
    const visible = showsAll ? rows : rows.slice(0, FIRST_ROWS);
    // What an addon says when it found nothing is the only clue there is
    const notes = resolution === ALL ? fromAddon.filter((source) => !isFile(source)) : [];

    return (
        <div className="space-y-2">
            <div className="flex min-h-11 items-center gap-2 empty:hidden">
                {resolutions.length > 1 && (
                    <PillPicker
                        label="Resolution"
                        // Fades out before the menu beside it
                        className={cn(addons.size > 1 && "mr-0 max-lg:mask-r-from-[calc(100%-1rem)]")}
                        items={[ALL, ...resolutions].map((name) => ({
                            value: name,
                            label: (
                                <>
                                    {name}
                                    <span className="text-xs font-normal tabular-nums opacity-70">
                                        {inResolution(name).length}
                                    </span>
                                </>
                            ),
                        }))}
                        value={resolution}
                        onValueChange={setSelected}
                    />
                )}
                {addons.size > 1 && (
                    <Select
                        items={addonItems}
                        value={addonId}
                        onValueChange={(value) => {
                            haptic("tick");
                            setAddonId(value ?? ALL_ADDONS);
                        }}>
                        <SelectTrigger
                            aria-label="Addon"
                            // As tall as the pills, touch area included
                            className="relative ml-auto max-w-32 shrink-0 bg-secondary font-medium before:absolute before:inset-x-0 before:-inset-y-1 sm:max-w-80 *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent
                            alignItemWithTrigger={false}
                            align="end"
                            className="w-auto max-w-[min(20rem,var(--available-width))] min-w-(--anchor-width)">
                            <SelectGroup>
                                {addonItems.map(({ value, label }) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                )}
            </div>

            {visible.length > 0 && (
                <ByAddon sources={visible}>
                    {(source) => (
                        <SourceRow key={fileKey(source)} source={source} isBest={source === best} request={request} />
                    )}
                </ByAddon>
            )}
            {visible.length < rows.length && (
                <Button variant="secondary" className="h-11 w-full sm:h-9" onClick={() => setShowsAll(true)}>
                    Show {rows.length - visible.length} more
                </Button>
            )}

            {notes.length > 0 && (
                <section className="space-y-3 pt-4">
                    <h3 className="text-sm font-medium">
                        {files.length || isLoading ? "Notes from your addons" : "Nothing to play yet. Your addons say:"}
                    </h3>
                    <ByAddon sources={notes}>
                        {(note, index) => (
                            <li key={index}>
                                {note.externalUrl ? (
                                    <a
                                        href={note.externalUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block px-4 py-3 transition-colors focus-ring focus-visible:-outline-offset-2 active:bg-foreground/8 pointer-fine:hover:bg-foreground/5">
                                        <SourceText
                                            source={note}
                                            icon={
                                                <ArrowSquareOutIcon
                                                    weight="bold"
                                                    className="mr-1.5 inline size-3.5 align-text-bottom text-muted-foreground"
                                                    aria-hidden
                                                />
                                            }
                                        />
                                    </a>
                                ) : (
                                    <div className="px-4 py-3">
                                        <SourceText source={note} />
                                    </div>
                                )}
                            </li>
                        )}
                    </ByAddon>
                </section>
            )}
        </div>
    );
}

interface ByAddonProps {
    sources: AddonSource[];
    children: (source: AddonSource, index: number) => ReactNode;
}

/** The addons come one after another, so each is named once, where its part starts */
function ByAddon({ sources, children }: ByAddonProps) {
    return (
        <div className="-mx-4">
            {Array.from(new Set(sources.map(({ addonId }) => addonId)), (addonId) => {
                const own = sources.filter((source) => source.addonId === addonId);
                return (
                    <section key={addonId} className="border-t border-border/60">
                        <h3 className="px-4 pt-3 text-xs font-semibold wrap-anywhere text-muted-foreground">
                            {own[0].addonName}
                        </h3>
                        <ul>{own.map(children)}</ul>
                    </section>
                );
            })}
        </div>
    );
}

interface SourceRowProps {
    source: AddonSource;
    isBest: boolean;
    request: StreamingRequest;
}

function SourceRow({ source, isBest, request }: SourceRowProps) {
    const textId = useId();
    const { url, resolution, quality, size, addonName, isCached } = source;
    const label = [resolution ? getResolutionLabel(source) : addonName, quality, size].filter(Boolean).join(" ");

    return (
        <li
            className={cn(
                ROW,
                "[contain-intrinsic-size:auto_9rem] [content-visibility:auto] first:border-t-0 lg:[contain-intrinsic-size:auto_5.5rem]"
            )}>
            <button
                type="button"
                disabled={!url}
                onClick={() => useStreamingStore.getState().playSource(source, request)}
                aria-label={`Play ${label}${isCached ? ", cached" : ""}`}
                aria-describedby={textId}
                className="w-full px-4 py-3 text-left transition-colors focus-ring focus-visible:-outline-offset-2 enabled:active:bg-foreground/8 enabled:pointer-fine:hover:bg-foreground/5">
                <SourceText id={textId} source={source} badges={<SourceBadges source={source} isBest={isBest} />} />
            </button>
            <div className="absolute top-1.5 right-4">
                <AddSourceButton source={source} label={label} />
            </div>
        </li>
    );
}

const BADGE = "rounded-md bg-foreground/7 px-1.5 text-[11px] text-muted-foreground";

/** What we read from the entry. All that is ours in a row, so it stays quiet */
function SourceBadges({ source, isBest }: { source: AddonSource; isBest: boolean }) {
    const { url, resolution, quality, size, isCached } = source;
    const badge = (text?: string | false) =>
        text && (
            <Badge key={text} className={BADGE}>
                {text}
            </Badge>
        );

    return (
        // One line on phones, swiped sideways and out to the edge of the screen. Browsers make what scrolls a Tab stop
        <span
            tabIndex={-1}
            className="flex gap-1 max-sm:-mx-4 max-sm:overflow-x-auto max-sm:px-4 sm:flex-wrap scrollbar-none">
            {isBest && <Badge className={cn(BADGE, "text-foreground")}>Best match</Badge>}
            {isCached && (
                <Badge className={cn(BADGE, "text-green-800 dark:text-green-500")}>
                    <LightningIcon aria-hidden />
                    Cached
                </Badge>
            )}
            {badge(size)}
            {badge(resolution && getResolutionLabel(source))}
            {badge(!url && "Add it first to play")}
            {badge(isFullDisc(source) && "Full disc, may not play")}
            {badge(quality)}
            {getFormats(source).map(badge)}
        </span>
    );
}

interface SourceTextProps {
    id?: string;
    source: AddonSource;
    icon?: ReactNode;
    badges?: ReactNode;
}

/** Everything the addon says, as it wrote it */
function SourceText({ id, source: { title, description }, icon, badges }: SourceTextProps) {
    return (
        <span id={id} className={cn(ROW_TEXT, "text-xs leading-relaxed wrap-anywhere text-muted-foreground lg:pr-14")}>
            <span className="space-y-2">
                <span className="block text-sm leading-snug font-medium text-foreground max-lg:pr-10">
                    {icon}
                    {title}
                </span>
                {badges}
            </span>
            {description && <span className="whitespace-pre-wrap">{description}</span>}
        </span>
    );
}

/** Long enough to fill the screen, so the sections below do not show and then jump */
export function SourceListSkeleton() {
    return (
        <div className="space-y-2">
            <PillPickerSkeleton />
            <div className="-mx-4">
                {Array.from({ length: 10 }, (_, index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: placeholders never move
                    <div key={index} className={cn(ROW, ROW_TEXT, "px-4 py-3")}>
                        <div className="space-y-2">
                            <Skeleton className="h-5 w-3/5 lg:w-4/5" />
                            <Skeleton className="h-5 w-4/5 lg:w-3/5" />
                        </div>
                        <div className="space-y-1">
                            <Skeleton className="h-4 w-full lg:w-3/5" />
                            <Skeleton className="h-4 w-3/4 lg:w-2/5" />
                            <Skeleton className="h-4 w-1/3 lg:w-1/5" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
