"use client";

import { XIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// The ghost hover is the bar's own colour
const HOVER = "hover:bg-foreground/10 dark:hover:bg-foreground/10";

interface SelectionBarProps {
    /** Last part is emphasized; e.g. [{ count: 3, unit: "link" }, { count: 1, unit: "file" }] */
    summary: { count: number; unit: string }[];
    onClear: () => void;
    /** Mobile only; md+ selects all from the list header */
    onToggleAll?: () => void;
    isAllSelected?: boolean;
    /** Leading actions, after the summary */
    children?: ReactNode;
    /** Trailing actions */
    end?: ReactNode;
}

/**
 * Multi-select actions, shown while `summary` has a non-zero count. Phones dock it over the tab bar;
 * md+ floats it above the content.
 */
export function SelectionBar({ summary, onClear, onToggleAll, isAllSelected, children, end }: SelectionBarProps) {
    const parts = summary.filter((p) => p.count > 0);
    const visible = parts.length > 0;
    const summaryText = parts.map((p) => `${p.count} ${p.unit}${p.count === 1 ? "" : "s"}`);

    return (
        <>
            {/* Spacer keeps page content from sitting under the bar */}
            <div
                aria-hidden
                className={cn("transition-[height] duration-300 ease-in-out", visible ? "h-16 md:h-20" : "h-0")}
            />

            <TooltipProvider delay={250}>
                {/* biome-ignore lint/a11y/useSemanticElements: needs to remain a div for transform/positioning composition */}
                <div
                    role="region"
                    aria-label="Selection actions"
                    inert={!visible}
                    className={cn(
                        "fixed z-50 max-md:z-60 bg-secondary ring-1 ring-foreground/10 transition-[opacity,translate] duration-300 ease-out",
                        "max-md:inset-x-0 max-md:bottom-0 max-md:rounded-t-2xl max-md:pb-[env(safe-area-inset-bottom)] max-md:shadow-[0_-8px_24px_rgb(0_0_0/0.25)]",
                        "md:bottom-6 md:left-1/2 md:flex md:h-13 md:items-center md:gap-1 md:rounded-lg md:pr-2 md:pl-1.5 md:shadow-lg",
                        // Centered in the page, which starts after the sidebar (w-18)
                        "md:translate-x-[calc(-50%+--spacing(9))]",
                        visible
                            ? "translate-y-0 opacity-100"
                            : "pointer-events-none translate-y-full opacity-0 md:translate-y-3"
                    )}>
                    <p className="sr-only" aria-live="polite">
                        {visible && `${summaryText.join(" and ")} selected`}
                    </p>

                    {/* On phones both ends line up with the list rows above, and touch areas reach 44px */}
                    <div className="flex h-12 items-center gap-1 pl-0.5 md:contents">
                        <Button
                            variant="ghost"
                            size="icon"
                            title="Clear selection"
                            aria-label="Clear selection"
                            onClick={onClear}
                            className={cn(
                                "relative text-muted-foreground max-md:after:absolute max-md:after:-inset-1.5",
                                HOVER
                            )}>
                            <XIcon weight="bold" />
                        </Button>
                        <p className="flex items-baseline gap-2 whitespace-nowrap tabular-nums md:mr-3">
                            <span className="text-sm font-semibold text-brand-text">{summaryText.at(-1)}</span>
                            {summaryText.length > 1 && (
                                <span className="text-xs text-muted-foreground">{summaryText[0]}</span>
                            )}
                        </p>
                        {onToggleAll && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={onToggleAll}
                                className={cn("relative ml-auto after:absolute after:-inset-2 md:hidden", HOVER)}>
                                {isAllSelected ? "Deselect all" : "Select all"}
                            </Button>
                        )}
                    </div>

                    <div className="flex px-2 pb-2 md:contents">
                        {children}
                        {end}
                    </div>
                </div>
            </TooltipProvider>
        </>
    );
}

interface SelectionBarActionProps {
    /** Full description, shown as the tooltip */
    label: string;
    /** One word shown with the icon */
    text: string;
    icon: ReactNode;
    isPending?: boolean;
    disabled?: boolean;
    onClick: () => void;
    destructive?: boolean;
}

export function SelectionBarAction({
    label,
    text,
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
                            HOVER,
                            "max-md:h-14 max-md:min-w-0 max-md:flex-1 max-md:flex-col max-md:gap-1.5 max-md:px-0 max-md:text-xs max-md:has-[>svg]:px-0 max-md:[&_svg]:size-5",
                            destructive &&
                                "text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/10"
                        )}>
                        {isPending ? <Spinner /> : icon}
                        {text}
                    </Button>
                }
            />
            <TooltipContent side="top" className="text-xs">
                {label}
            </TooltipContent>
        </Tooltip>
    );
}
