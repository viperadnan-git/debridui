"use client";

import { ArrowCounterClockwiseIcon, CalendarBlankIcon, ClockIcon } from "@phosphor-icons/react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

/** What can be marked, each just now or when it came out */
export interface WatchedChoice {
    label?: string;
    /** Left out when it is not known when it came out */
    releaseLabel?: string;
    releaseDate?: string | null;
    onMark: (onRelease: boolean) => void;
}

interface WatchedMenuProps extends Omit<ComponentProps<typeof Button>, "onClick"> {
    /** Empty when all is watched: the button then only takes it back */
    choices: WatchedChoice[];
    isWatched: boolean;
    onUnmark: () => void;
    /** For the menu, such as `dark` over artwork */
    menuClassName?: string;
}

export function WatchedMenu({ choices, isWatched, onUnmark, menuClassName, ...props }: WatchedMenuProps) {
    const button = { variant: "ghost", "aria-pressed": isWatched, ...props } as const;
    if (!choices.length) return <Button {...button} onClick={onUnmark} />;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger render={<Button {...button} />} />
            <DropdownMenuContent className={cn("w-auto min-w-60", menuClassName)}>
                {choices.map(({ label, releaseLabel, releaseDate, onMark }) => (
                    <DropdownMenuGroup key={label ?? ""}>
                        {label && <DropdownMenuLabel className="pb-1">{label}</DropdownMenuLabel>}
                        <DropdownMenuItem onClick={() => onMark(false)}>
                            <ClockIcon aria-hidden />
                            Just now
                        </DropdownMenuItem>
                        {releaseLabel && (
                            <DropdownMenuItem onClick={() => onMark(true)}>
                                <CalendarBlankIcon aria-hidden />
                                {releaseLabel}
                                {releaseDate && (
                                    <span className="ml-auto pl-4 font-normal text-muted-foreground tabular-nums">
                                        {releaseDate}
                                    </span>
                                )}
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuGroup>
                ))}
                {isWatched && (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={onUnmark}>
                            <ArrowCounterClockwiseIcon weight="bold" aria-hidden />
                            Mark unwatched
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
