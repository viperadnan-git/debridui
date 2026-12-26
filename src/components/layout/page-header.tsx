import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface PageHeaderProps {
    /** Phones have their own (`mobile-chrome.tsx`) */
    back?: { label?: string; onClick: () => void };
    /** A string, or a `Skeleton` 40px high while it loads */
    title: ReactNode;
    description?: ReactNode;
    /** Buttons of size `lg` or `icon-lg`, level with the first line of the title */
    actions?: ReactNode;
}

export function PageHeader({ back, title, description, actions }: PageHeaderProps) {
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
                <div className="min-w-0 space-y-1 sm:space-y-2">
                    {/* Clears the phone back button, set in the app layout */}
                    <div className="pl-(--title-inset)">
                        {typeof title === "string" ? (
                            // Padding makes the first line 40px at every size, the height of the actions
                            <h1 className="py-1 text-2xl font-semibold tracking-tight text-balance wrap-anywhere sm:py-0.5 sm:text-3xl lg:py-0 lg:text-4xl">
                                {title}
                            </h1>
                        ) : (
                            title
                        )}
                    </div>
                    {description && (
                        <div className="max-w-prose text-sm text-pretty text-muted-foreground">{description}</div>
                    )}
                </div>
                {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
            </div>
        </header>
    );
}
