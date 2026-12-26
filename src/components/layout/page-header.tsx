import { ArrowLeftIcon, InfoIcon } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverDescription, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
    /** Phones have their own (`mobile-chrome.tsx`) */
    back?: { label?: string; onClick: () => void };
    /** A string, or a `Skeleton` 40px high while it loads */
    title: ReactNode;
    /** What the page is for, in a sentence or two, behind an info button beside the title */
    info?: string;
    /** Buttons of size `lg` or `icon-lg`, level with the first line of the title */
    actions?: ReactNode;
}

export function PageHeader({ back, title, info, actions }: PageHeaderProps) {
    return (
        <header>
            {back && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={back.onClick}
                    className="mb-2 -ml-3 text-muted-foreground max-md:hidden">
                    <ArrowLeftIcon weight="bold" />
                    {back.label ?? "Back"}
                </Button>
            )}

            <div className="flex items-start justify-between gap-4">
                {/* Clears the phone back button, set in the app layout */}
                <div className="flex min-w-0 items-start gap-1 pl-(--title-inset)">
                    {typeof title === "string" ? (
                        // Padding makes the first line 40px at every size, the height of the actions
                        <h1 className="py-1 text-2xl font-semibold tracking-tight text-balance wrap-anywhere sm:py-0.5 sm:text-3xl lg:py-0 lg:text-4xl">
                            {title}
                        </h1>
                    ) : (
                        title
                    )}
                    {info && (
                        <Popover>
                            <PopoverTrigger
                                openOnHover
                                aria-label="About this page"
                                className={cn(
                                    buttonVariants({ variant: "ghost", size: "icon-sm" }),
                                    "relative my-1 text-muted-foreground after:absolute after:-inset-1.5"
                                )}>
                                <InfoIcon weight="fill" className="size-5" />
                            </PopoverTrigger>
                            <PopoverContent align="start" aria-label="About this page">
                                <PopoverDescription className="text-pretty">{info}</PopoverDescription>
                            </PopoverContent>
                        </Popover>
                    )}
                </div>
                {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
            </div>
        </header>
    );
}
