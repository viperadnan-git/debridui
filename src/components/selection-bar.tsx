"use client";

import {
    ArrowCounterClockwiseIcon,
    CopyIcon,
    DownloadSimpleIcon,
    LockIcon,
    LockOpenIcon,
    PlaylistIcon,
    TrashIcon,
    XIcon,
} from "@phosphor-icons/react";
import { useHotkeys } from "@tanstack/react-hotkeys";
import type { ReactNode } from "react";
import { ShortcutKeys } from "@/components/shortcut-keys";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// The ghost hover is close to the bar's own colour
const ON_BAR =
    "hover:bg-fill-strong focus-visible:border-foreground/60 focus-visible:ring-foreground/30 dark:hover:bg-fill-strong";

interface SelectionAction {
    onClick: () => void;
    isPending: boolean;
    disabled?: boolean;
}

interface SelectionBarProps {
    /** Last part is emphasized; e.g. [{ count: 3, unit: "link" }, { count: 1, unit: "file" }] */
    summary: { count: number; unit: string }[];
    onClear: () => void;
    /** Mobile only; md+ selects all from the list header */
    onToggleAll?: () => void;
    isAllSelected?: boolean;
    /** Leave out what the selection cannot do */
    actions: {
        copy?: SelectionAction;
        download?: SelectionAction;
        playlist?: SelectionAction;
        retry?: SelectionAction;
        /** `unlock` when everything selected is in the Airlock already */
        airlock?: SelectionAction & { unlock: boolean };
        /** `text` is "Delete" unless the page uses another word */
        delete?: SelectionAction & { text?: string };
    };
}

/**
 * Multi-select actions, shown while `summary` has a non-zero count. Phones dock it over the tab bar;
 * md+ floats it above the content.
 */
export function SelectionBar({ summary, onClear, onToggleAll, isAllSelected, actions }: SelectionBarProps) {
    const parts = summary.filter((p) => p.count > 0);
    const visible = parts.length > 0;

    const bind = (hotkey: "C" | "D" | "P" | "R" | "A" | "Delete" | "Backspace", action?: SelectionAction) => ({
        hotkey,
        callback: () => action?.onClick(),
        options: { enabled: visible && !!action && !action.isPending && !action.disabled },
    });
    useHotkeys(
        [
            bind("C", actions.copy),
            bind("D", actions.download),
            bind("P", actions.playlist),
            bind("R", actions.retry),
            bind("A", actions.airlock),
            bind("Delete", actions.delete),
            // The Mac key named delete
            bind("Backspace", actions.delete),
            // In a field, Escape is for the field
            { hotkey: "Escape", callback: onClear, options: { enabled: visible, ignoreInputs: true } },
        ],
        { requireReset: true }
    );

    const summaryText = parts.map((p) => `${p.count} ${p.unit}${p.count === 1 ? "" : "s"}`);

    return (
        <>
            {/* Spacer keeps page content from sitting under the bar */}
            <div aria-hidden className={cn("transition-[height] duration-300 ease-in-out", visible ? "h-20" : "h-0")} />

            <TooltipProvider delay={250}>
                {/* biome-ignore lint/a11y/useSemanticElements: needs to remain a div for transform/positioning composition */}
                <div
                    role="region"
                    aria-label="Selection actions"
                    inert={!visible}
                    className={cn(
                        "fixed z-45 dark bg-card text-foreground transition-[opacity,translate] duration-300 ease-out",
                        "dark:bg-secondary dark:inset-shadow-[0_1px_rgb(255_255_255/0.14)]",
                        "max-md:inset-x-0 max-md:bottom-0 max-md:rounded-t-4xl max-md:pb-[env(safe-area-inset-bottom)]",
                        "md:bottom-6 md:left-1/2 md:flex md:h-11 md:items-center md:gap-0.5 md:rounded-full md:pr-1 md:pl-5",
                        // Centered in the page, which starts after the sidebar (w-18)
                        "md:translate-x-[calc(-50%+--spacing(9))]",
                        visible
                            ? "translate-y-0 opacity-100"
                            : "pointer-events-none translate-y-full opacity-0 md:translate-y-3"
                    )}>
                    <p className="sr-only" aria-live="polite">
                        {visible && `${summaryText.join(" and ")} selected`}
                    </p>

                    {/* Touch areas reach 44px on phones */}
                    <div className="flex h-12 items-center pr-14 pl-4 md:contents">
                        <p className="flex items-baseline gap-2 whitespace-nowrap tabular-nums">
                            <span className="text-base font-semibold md:text-sm">{summaryText.at(-1)}</span>
                            {summaryText.length > 1 && (
                                <span className="text-xs text-foreground/70">{summaryText[0]}</span>
                            )}
                        </p>
                        {onToggleAll && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={onToggleAll}
                                className={cn(
                                    "relative ml-auto bg-fill-strong after:absolute after:-inset-y-1.5 after:inset-x-0 md:hidden",
                                    ON_BAR
                                )}>
                                {isAllSelected ? "Deselect all" : "Select all"}
                            </Button>
                        )}
                    </div>

                    <Separator
                        orientation="vertical"
                        className="max-md:hidden data-vertical:h-5 data-vertical:self-center bg-foreground/20 mr-1.5 ml-4"
                    />

                    <div className="mx-3 mb-2 flex md:contents">
                        <SelectionBarActions {...actions} />
                    </div>

                    <Separator
                        orientation="vertical"
                        className="max-md:hidden data-vertical:h-5 data-vertical:self-center bg-foreground/20 mx-1.5"
                    />

                    {/* Last for the keyboard too; phones show it at the end of the top row */}
                    <Button
                        variant="ghost"
                        size="icon"
                        title="Clear selection"
                        aria-label="Clear selection"
                        onClick={onClear}
                        className={cn(
                            "text-foreground/70 max-md:absolute max-md:top-1.5 max-md:right-3 max-md:bg-fill-strong max-md:after:absolute max-md:after:-inset-1",
                            ON_BAR
                        )}>
                        <XIcon weight="bold" />
                    </Button>
                </div>
            </TooltipProvider>
        </>
    );
}

function SelectionBarActions({
    copy,
    download,
    playlist,
    retry,
    airlock,
    delete: remove,
}: SelectionBarProps["actions"]) {
    return (
        <>
            {copy && <SelectionBarAction text="Copy" label="Copy links" shortcut="C" icon={<CopyIcon />} {...copy} />}
            {download && (
                <SelectionBarAction
                    text="Download"
                    label="Download"
                    shortcut="D"
                    icon={<DownloadSimpleIcon weight="bold" />}
                    {...download}
                />
            )}
            {playlist && (
                <SelectionBarAction
                    text="Playlist"
                    label="Download M3U playlist"
                    shortcut="P"
                    icon={<PlaylistIcon />}
                    {...playlist}
                />
            )}
            {retry && (
                <SelectionBarAction
                    text="Retry"
                    label="Retry failed"
                    shortcut="R"
                    icon={<ArrowCounterClockwiseIcon weight="bold" />}
                    {...retry}
                />
            )}
            {airlock && (
                <SelectionBarAction
                    text={airlock.unlock ? "Unlock" : "Airlock"}
                    label={airlock.unlock ? "Remove from Airlock" : "Add to Airlock"}
                    shortcut="A"
                    icon={airlock.unlock ? <LockOpenIcon /> : <LockIcon />}
                    onClick={airlock.onClick}
                    isPending={airlock.isPending}
                    disabled={airlock.disabled}
                />
            )}
            {remove && (
                <SelectionBarAction
                    text={remove.text ?? "Delete"}
                    label={remove.text ?? "Delete"}
                    shortcut="Del"
                    icon={<TrashIcon />}
                    destructive
                    onClick={remove.onClick}
                    isPending={remove.isPending}
                    disabled={remove.disabled}
                />
            )}
        </>
    );
}

interface SelectionBarActionProps extends SelectionAction {
    /** Full description, shown as the tooltip */
    label: string;
    /** One word shown with the icon */
    text: string;
    shortcut: string;
    icon: ReactNode;
    destructive?: boolean;
}

function SelectionBarAction({
    label,
    text,
    shortcut,
    icon,
    isPending,
    disabled,
    onClick,
    destructive,
}: SelectionBarActionProps) {
    return (
        <Tooltip>
            <TooltipTrigger
                render={
                    <Button
                        variant="ghost"
                        aria-label={label}
                        disabled={isPending || disabled}
                        onClick={onClick}
                        className={cn(
                            ON_BAR,
                            "max-md:h-12 max-md:rounded-2xl max-md:min-w-0 max-md:flex-1 max-md:flex-col max-md:gap-1 max-md:px-0 max-md:text-xs max-md:has-[>svg]:px-0 max-md:[&_svg]:size-5",
                            destructive && "[&_svg]:text-destructive"
                        )}>
                        {isPending ? <Spinner /> : icon}
                        {text}
                    </Button>
                }
            />
            <TooltipContent side="top" className="text-xs">
                {label}
                <ShortcutKeys keys={[shortcut]} />
            </TooltipContent>
        </Tooltip>
    );
}
