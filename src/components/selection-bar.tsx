"use client";

import { Loader2, type LucideIcon, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface SelectionBarProps {
    /** First part is emphasized; e.g. [{ count: 3, unit: "link" }, { count: 1, unit: "file" }] */
    summary: { count: number; unit: string }[];
    onClear: () => void;
    /** Mobile only; md+ selects all from the list header */
    onToggleAll?: () => void;
    isAllSelected?: boolean;
    /** Leading actions, after the summary */
    children?: ReactNode;
    /** Trailing actions, pushed to the end before Clear */
    end?: ReactNode;
}

/** Floating multi-select action bar, shown while `summary` has a non-zero count. */
export function SelectionBar({ summary, onClear, onToggleAll, isAllSelected, children, end }: SelectionBarProps) {
    const parts = summary.filter((p) => p.count > 0);
    const visible = parts.length > 0;
    const summaryAria = `${parts.map((p) => `${p.count} ${p.unit}${p.count === 1 ? "" : "s"}`).join(" and ")} selected`;

    return (
        <>
            {/* Spacer keeps page content from sitting under the floating bar */}
            <div
                aria-hidden
                className={cn("transition-[height] duration-300 ease-in-out", visible ? "h-30 md:h-20" : "h-0")}
            />

            <TooltipProvider delayDuration={250}>
                {/* biome-ignore lint/a11y/useSemanticElements: needs to remain a div for transform/positioning composition */}
                <div
                    role="region"
                    aria-label="Selection actions"
                    inert={!visible}
                    className={cn(
                        "fixed left-1/2 z-40",
                        // Float above the mobile tab bar; small inset on desktop
                        "bottom-[calc(56px+env(safe-area-inset-bottom)+0.75rem)] md:bottom-6",
                        // Width: full-bleed minus padding on mobile, hug content with a min width on desktop
                        "w-[calc(100vw-1.5rem)] md:w-auto md:min-w-[24rem]",
                        "transition-[opacity,transform] duration-300 ease-out",
                        // Center against the SidebarInset on desktop by offsetting by half the sidebar width
                        "-translate-x-1/2",
                        "md:translate-x-[calc(-50%+var(--sidebar-width)/2)]",
                        "md:group-has-data-[state=collapsed]/sidebar-wrapper:translate-x-[calc(-50%+var(--sidebar-width-icon)/2)]",
                        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0 pointer-events-none"
                    )}>
                    <div
                        className={cn(
                            "flex flex-col md:flex-row md:items-center md:h-12 md:gap-1 md:px-1.5",
                            "bg-background/95 backdrop-blur-md backdrop-saturate-150",
                            "border border-border/60 rounded-sm shadow-lg",
                            "supports-backdrop-filter:bg-background/80"
                        )}>
                        <p className="sr-only" aria-live="polite">
                            {summaryAria}
                        </p>
                        {/* Mobile: thin row above the actions. md+: dissolves into the single row */}
                        <div className="flex items-center h-8 px-1.5 border-b border-border/50 md:contents">
                            <ClearButton onClick={onClear} className="md:hidden" />
                            <div
                                title={summaryAria}
                                className="flex items-center gap-2 pl-1 md:pl-2.5 pr-3 min-w-0 whitespace-nowrap">
                                {parts.map((part, i) => (
                                    <span key={part.unit} className="flex items-center gap-1.5">
                                        {i > 0 && (
                                            <span className="text-border" aria-hidden>
                                                ·
                                            </span>
                                        )}
                                        <span className="tabular-nums text-sm font-medium text-foreground">
                                            {part.count}
                                        </span>
                                        <span className="text-[11px] tracking-widest uppercase text-muted-foreground font-light">
                                            {part.unit}
                                            {part.count === 1 ? "" : "s"}
                                        </span>
                                    </span>
                                ))}
                            </div>
                            {onToggleAll && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={onToggleAll}
                                    className="md:hidden ml-auto text-xs">
                                    {isAllSelected ? "Deselect all" : "Select all"}
                                </Button>
                            )}
                        </div>

                        <div className="hidden md:block h-5 w-px bg-border/60 shrink-0" />

                        <div className="flex md:flex-1 items-center gap-1 h-14 md:h-12 px-1.5 md:px-0 min-w-0">
                            {children && (
                                <div className="flex items-center gap-0.5 min-w-0 overflow-x-auto scrollbar-none">
                                    {children}
                                </div>
                            )}

                            <div className="flex items-center gap-0.5 ml-auto shrink-0">
                                {children && end && <div className="h-5 w-px bg-border/40 mx-1 shrink-0" />}
                                {end}
                                <div className="max-md:hidden pl-1 border-l border-border/60">
                                    <ClearButton onClick={onClear} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </TooltipProvider>
        </>
    );
}

function ClearButton({ onClick, className }: { onClick: () => void; className?: string }) {
    return (
        <Button
            variant="ghost"
            size="icon-sm"
            title="Clear selection"
            aria-label="Clear selection"
            onClick={onClick}
            className={cn("shrink-0 text-muted-foreground hover:text-foreground", className)}>
            <X className="size-4" />
        </Button>
    );
}

interface SelectionBarActionProps {
    /** Full description, shown as the tooltip */
    label: string;
    /** One word shown under the icon */
    text: string;
    icon: LucideIcon;
    isPending?: boolean;
    disabled?: boolean;
    onClick: () => void;
    destructive?: boolean;
}

export function SelectionBarAction({
    label,
    text,
    icon: Icon,
    isPending,
    disabled,
    onClick,
    destructive,
}: SelectionBarActionProps) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    variant="ghost"
                    aria-label={label}
                    disabled={isPending || disabled}
                    onClick={onClick}
                    className={cn(
                        "h-11 md:h-10 w-13 shrink-0 flex-col gap-1 px-0 has-[>svg]:px-0 text-[10px] leading-none font-normal",
                        destructive && "text-destructive hover:bg-destructive/10 hover:text-destructive"
                    )}>
                    {isPending ? <Loader2 className="size-4 animate-spin" /> : <Icon className="size-4" />}
                    {text}
                </Button>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
                {label}
            </TooltipContent>
        </Tooltip>
    );
}
